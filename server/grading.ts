import { GoogleGenAI, Type } from '@google/genai';
import {
  CriterionScore,
  EssayQuestion,
  QuestionEvaluation,
} from '../src/types/cbt.js';

function getPredicate(totalScore: number): string {
  if (totalScore >= 86) return 'Sangat Baik (A)';
  if (totalScore >= 76) return 'Baik (B+ / A-)';
  if (totalScore >= 66) return 'Cukup (B- / B)';
  if (totalScore >= 56) return 'Kurang (C)';
  return 'Sangat Kurang (D / E)';
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Counts approximate Indonesian/Latin syllables ("suku kata") by counting
 * vowel clusters per word token (minimum 1 syllable per alphanumeric token).
 */
export function countSyllables(text: string): number {
  const norm = normalizeText(text);
  if (!norm) return 0;
  const tokens = norm.split(' ').filter(Boolean);
  let total = 0;
  for (const token of tokens) {
    const vowelGroups = token.match(/[aiueo]+/g);
    total += vowelGroups && vowelGroups.length > 0 ? vowelGroups.length : 1;
  }
  return total;
}

const MIN_SYLLABLES_FOR_EFFORT = 20;
const MIN_EFFORT_SCORE = 5;

function applyMinimumEffortFloor(
  kriteria: CriterionScore[],
  syllables: number
): { kriteria: CriterionScore[]; floorApplied: boolean } {
  if (syllables < MIN_SYLLABLES_FOR_EFFORT) {
    return { kriteria, floorApplied: false };
  }

  const currentTotal = kriteria.reduce((acc, c) => acc + c.skor, 0);
  if (currentTotal >= MIN_EFFORT_SCORE) {
    return { kriteria, floorApplied: false };
  }

  const adjusted = kriteria.map((c) => ({ ...c }));
  let deficit = MIN_EFFORT_SCORE - currentTotal;
  let guard = 0;

  // Distribute deficit across criteria up to each criterion's maximum weight
  while (deficit > 0 && guard < 50) {
    let progressed = false;
    for (const c of adjusted) {
      if (deficit <= 0) break;
      if (c.skor < c.skorMaksimal) {
        c.skor += 1;
        deficit -= 1;
        progressed = true;
        if (
          !c.catatan ||
          c.catatan.includes('Belum ada jawaban') ||
          c.catatan.includes('tidak relevan')
        ) {
          c.catatan =
            'Penghargaan usaha menjawab (≥ 20 suku kata): skor dasar diberikan meskipun substansi belum tepat.';
        }
      }
    }
    if (!progressed) break;
    guard += 1;
  }

  return { kriteria: adjusted, floorApplied: true };
}

/**
 * Deterministic rubric scoring engine grounded strictly in each question's
 * predetermined 5-criteria rubric and key concepts.
 */
export function evaluateWithDeterministicRubric(
  questions: EssayQuestion[],
  answers: Record<string, string>
): {
  evaluations: QuestionEvaluation[];
  totalScore: number;
  maxScore: number;
  predikat: string;
  gradingSummary: string;
} {
  const evaluations: QuestionEvaluation[] = [];

  for (const q of questions) {
    const rawAnswer = (answers[q.id] ?? '').trim();
    const normAnswer = normalizeText(rawAnswer);
    const words = countWords(rawAnswer);
    const syllables = countSyllables(rawAnswer);

    if (!rawAnswer || (words < 3 && syllables < MIN_SYLLABLES_FOR_EFFORT)) {
      const zeroCriteria: CriterionScore[] = q.rubrik.map((r) => ({
        criterionId: r.id,
        aspek: r.aspek,
        skor: 0,
        skorMaksimal: r.bobotMaksimal,
        catatan: 'Belum ada jawaban memadai yang diberikan peserta ujian.',
      }));
      const qMax = q.rubrik.reduce((acc, r) => acc + r.bobotMaksimal, 0) || 25;
      evaluations.push({
        questionId: q.id,
        tema: q.tema,
        pertanyaan: q.pertanyaan,
        jawabanMahasiswa: rawAnswer,
        kunciJawaban: q.kunciJawaban,
        analisisSoal: q.analisisSoal,
        skorDiperoleh: 0,
        skorMaksimal: qMax,
        kriteria: zeroCriteria,
        kekuatanJawaban: 'Tidak ada jawaban yang dapat dianalisis.',
        konsepTerlewat: q.analisisSoal.konsepKunci,
        umpanBalik:
          'Jawaban kosong atau terlalu singkat (< 20 suku kata) untuk memenuhi indikator rubrik penilaian.',
      });
      continue;
    }

    const perCriterionMatches = q.rubrik.map((r) => {
      const matchedKeywords = r.kataKunci.filter((kw) =>
        normAnswer.includes(normalizeText(kw))
      );
      return { criterion: r, matchedKeywords };
    });

    const totalMatchedKeywords = perCriterionMatches.reduce(
      (acc, item) => acc + item.matchedKeywords.length,
      0
    );

    const rawKriteriaScores: CriterionScore[] = perCriterionMatches.map(
      ({ criterion: r, matchedKeywords }) => {
        const coverage =
          r.kataKunci.length > 0
            ? matchedKeywords.length / r.kataKunci.length
            : 0;

        // Reward depth only when the answer demonstrates substantive relevance;
        // completely wrong answers (>= 20 syllables) receive the 5-point effort floor below.
        const depthFactor =
          totalMatchedKeywords > 0 ? Math.min(1, words / 65) : 0;
        const rawRatio =
          totalMatchedKeywords > 0
            ? coverage * 0.72 + depthFactor * 0.28
            : 0;

        let skor = Math.round(rawRatio * r.bobotMaksimal);
        if (totalMatchedKeywords > 0 && words >= 15 && skor < 1) skor = 1;
        if (skor > r.bobotMaksimal) skor = r.bobotMaksimal;

        let catatan = r.deskripsiKurang;
        const scoreRatio = r.bobotMaksimal > 0 ? skor / r.bobotMaksimal : 0;
        if (scoreRatio >= 0.85) catatan = r.deskripsiSangatBaik;
        else if (scoreRatio >= 0.65) catatan = r.deskripsiBaik;
        else if (scoreRatio >= 0.4) catatan = r.deskripsiCukup;

        return {
          criterionId: r.id,
          aspek: r.aspek,
          skor,
          skorMaksimal: r.bobotMaksimal,
          catatan,
        };
      }
    );

    const { kriteria: kriteriaScores, floorApplied } = applyMinimumEffortFloor(
      rawKriteriaScores,
      syllables
    );

    const skorDiperoleh = kriteriaScores.reduce((acc, c) => acc + c.skor, 0);
    const skorMaksimal = kriteriaScores.reduce(
      (acc, c) => acc + c.skorMaksimal,
      0
    );

    const missingConcepts = q.analisisSoal.konsepKunci.filter((konsep) => {
      const parts = normalizeText(konsep).split(' ');
      return !parts.some((p) => p.length > 3 && normAnswer.includes(p));
    });

    const matchedConcepts = q.analisisSoal.konsepKunci.filter(
      (k) => !missingConcepts.includes(k)
    );

    evaluations.push({
      questionId: q.id,
      tema: q.tema,
      pertanyaan: q.pertanyaan,
      jawabanMahasiswa: rawAnswer,
      kunciJawaban: q.kunciJawaban,
      analisisSoal: q.analisisSoal,
      skorDiperoleh,
      skorMaksimal,
      kriteria: kriteriaScores,
      kekuatanJawaban: floorApplied
        ? `Peserta berupaya menuliskan jawaban sepanjang ${syllables} suku kata (${words} kata) sehingga memperoleh penghargaan skor minimal ${MIN_EFFORT_SCORE}/${skorMaksimal} meskipun substansi jawaban belum tepat.`
        : matchedConcepts.length > 0
          ? `Jawaban mencakup konsep inti: ${matchedConcepts.join(', ')} dengan panjang uraian ${words} kata (${syllables} suku kata).`
          : `Peserta berupaya menjawab dalam ${words} kata (${syllables} suku kata), namun terminologi inti belum muncul secara eksplisit.`,
      konsepTerlewat: missingConcepts,
      umpanBalik: floorApplied
        ? `Substansi jawaban belum sesuai dengan kunci konsep, namun diberikan skor penghargaan minimal 5 poin karena telah menjawab ≥ 20 suku kata. Pelajari kembali konsep: ${missingConcepts.join(', ')}.`
        : missingConcepts.length === 0
          ? 'Analisis sudah komprehensif dan selaras dengan seluruh indikator kunci jawaban serta konteks PGMI.'
          : `Pertajam analisis dengan mengelaborasi konsep: ${missingConcepts.join(', ')}.`,
    });
  }

  const totalScore = evaluations.reduce((acc, e) => acc + e.skorDiperoleh, 0);
  const maxScore = evaluations.reduce((acc, e) => acc + e.skorMaksimal, 0);
  const predikat = getPredicate(totalScore);

  return {
    evaluations,
    totalScore,
    maxScore,
    predikat,
    gradingSummary: `Penilaian otomatis berbasis rubrik analitik HOTS 5 aspek (Penguasaan Konsep 20%, Argumentasi Ilmiah 25%, Analisis Kritis 25%, Sintesis & Inovasi 20%, Relevansi & Sistematika 10%; ${questions.length} soal, total ${maxScore} poin, dengan penghargaan minimal 5 poin/soal untuk jawaban ≥ 20 suku kata). Skor akhir: ${totalScore}/${maxScore} (${predikat}).`,
  };
}

/**
 * Evaluates essays using Gemini API (`gemini-4-hydrogen`) strictly against
 * each question's predetermined rubric and model answer.
 */
export async function evaluateWithGeminiRubric(
  questions: EssayQuestion[],
  answers: Record<string, string>
): Promise<{
  evaluations: QuestionEvaluation[];
  totalScore: number;
  maxScore: number;
  predikat: string;
  gradingSummary: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const payloadForModel = questions.map((q) => {
    const rawAnswer = (answers[q.id] ?? '').trim();
    return {
      questionId: q.id,
      tema: q.tema,
      pertanyaan: q.pertanyaan,
      kunciJawaban: q.kunciJawaban,
      konsepKunci: q.analisisSoal.konsepKunci,
      rubrik: q.rubrik.map((r) => ({
        id: r.id,
        aspek: r.aspek,
        bobotMaksimal: r.bobotMaksimal,
        sangatBaik5: r.deskripsiSangatBaik,
        baik4: r.deskripsiBaik,
        cukup2_3: r.deskripsiCukup,
        kurang0_1: r.deskripsiKurang,
      })),
      jumlahSukuKata: countSyllables(rawAnswer),
      jawabanMahasiswa: rawAnswer,
    };
  });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Anda adalah dosen pengampu mata kuliah Ilmu Pendidikan Islam Prodi S1 PGMI Fakultas Tarbiyah dan Keguruan UIN Sunan Ampel Surabaya.
Nilailah ${questions.length} jawaban esai HOTS (C4–C6) mahasiswa berikut secara objektif, adil, dan ketat berdasarkan RUBRIK PENILAIAN 5 ASPEK dan PEDOMAN JAWABAN yang telah ditetapkan.
Catatan penting:
1. Karena soal berada pada level HOTS (C4–C6), jawaban tidak harus sama persis kata per kata dengan pedoman; mahasiswa dapat mengembangkan argumentasi dan model berbeda sepanjang didukung teori, dalil Al-Qur'an/Hadis, pemikiran ulama, serta analisis yang logis.
2. Apabila mahasiswa mengerjakan salah atau tidak tepat secara substansi, tetapi tetap menuliskan jawaban minimal 20 suku kata (jumlahSukuKata >= 20), wajib diberikan skor minimal 5 poin pada soal tersebut sebagai penghargaan sudah berusaha menjawab.
3. Jika jawaban kosong atau kurang dari 20 suku kata dan tidak relevan, berikan skor 0 pada kriterianya.
Data soal, rubrik, pedoman jawaban, dan jawaban mahasiswa:
${JSON.stringify(payloadForModel)}`,
    config: {
      systemInstruction:
        'Berikan keluaran JSON valid sesuai schema. Setiap kriteria memiliki skor bilangan bulat antara 0 sampai bobotMaksimal masing-masing kriteria (R1=5, R2=6, R3=6, R4=5, R5=3; total maksimal 25 per soal). Jika jumlahSukuKata >= 20 meskipun jawaban salah, total skor soal minimal 5 poin. Analisis harus dalam Bahasa Indonesia akademik yang konstruktif.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          evaluations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                questionId: { type: Type.STRING },
                kriteria: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      criterionId: { type: Type.STRING },
                      skor: { type: Type.INTEGER },
                      catatan: { type: Type.STRING },
                    },
                    required: ['criterionId', 'skor', 'catatan'],
                  },
                },
                kekuatanJawaban: { type: Type.STRING },
                konsepTerlewat: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                umpanBalik: { type: Type.STRING },
              },
              required: [
                'questionId',
                'kriteria',
                'kekuatanJawaban',
                'konsepTerlewat',
                'umpanBalik',
              ],
            },
          },
          ringkasanKeseluruhan: { type: Type.STRING },
        },
        required: ['evaluations', 'ringkasanKeseluruhan'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    evaluations?: Array<{
      questionId: string;
      kriteria: Array<{ criterionId: string; skor: number; catatan: string }>;
      kekuatanJawaban: string;
      konsepTerlewat: string[];
      umpanBalik: string;
    }>;
    ringkasanKeseluruhan?: string;
  };

  if (!parsed.evaluations || !Array.isArray(parsed.evaluations)) {
    throw new Error('Respons penilaian AI tidak valid.');
  }

  const evaluations: QuestionEvaluation[] = questions.map((q) => {
    const rawAnswer = (answers[q.id] ?? '').trim();
    const syllables = countSyllables(rawAnswer);
    const aiEval = parsed.evaluations?.find((e) => e.questionId === q.id);

    const rawKriteria: CriterionScore[] = q.rubrik.map((r) => {
      const matched = aiEval?.kriteria?.find((k) => k.criterionId === r.id);
      const bounded = !rawAnswer
        ? 0
        : Math.max(0, Math.min(r.bobotMaksimal, Math.round(matched?.skor ?? 0)));
      return {
        criterionId: r.id,
        aspek: r.aspek,
        skor: bounded,
        skorMaksimal: r.bobotMaksimal,
        catatan: matched?.catatan || r.deskripsiCukup,
      };
    });

    const { kriteria, floorApplied } = applyMinimumEffortFloor(
      rawKriteria,
      syllables
    );

    const skorDiperoleh = kriteria.reduce((acc, c) => acc + c.skor, 0);
    const skorMaksimal = kriteria.reduce((acc, c) => acc + c.skorMaksimal, 0);

    const baseFeedback =
      aiEval?.umpanBalik ||
      'Evaluasi otomatis telah diselesaikan berdasarkan rubrik mata kuliah.';

    return {
      questionId: q.id,
      tema: q.tema,
      pertanyaan: q.pertanyaan,
      jawabanMahasiswa: rawAnswer,
      kunciJawaban: q.kunciJawaban,
      analisisSoal: q.analisisSoal,
      skorDiperoleh,
      skorMaksimal,
      kriteria,
      kekuatanJawaban: floorApplied
        ? `${aiEval?.kekuatanJawaban || 'Peserta berupaya menjawab.'} (Penghargaan usaha menjawab ≥ 20 suku kata: skor minimal ${MIN_EFFORT_SCORE}/${skorMaksimal}).`
        : aiEval?.kekuatanJawaban || 'Jawaban telah dievaluasi sesuai rubrik.',
      konsepTerlewat: aiEval?.konsepTerlewat ?? [],
      umpanBalik: floorApplied
        ? `${baseFeedback} Diberikan skor penghargaan minimal 5 poin karena telah menuliskan jawaban minimal 20 suku kata.`
        : baseFeedback,
    };
  });

  const totalScore = evaluations.reduce((acc, e) => acc + e.skorDiperoleh, 0);
  const maxScore = evaluations.reduce((acc, e) => acc + e.skorMaksimal, 0);
  const predikat = getPredicate(totalScore);

  return {
    evaluations,
    totalScore,
    maxScore,
    predikat,
    gradingSummary:
      parsed.ringkasanKeseluruhan ||
      `Evaluasi esai berbasis AI dan rubrik selesai. Skor akhir: ${totalScore}/${maxScore} (${predikat}).`,
  };
}
