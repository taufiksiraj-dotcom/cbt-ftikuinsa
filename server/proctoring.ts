import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export interface ProctorAnalysisResult {
  phoneDetected: boolean;
  pointingAtScreen: boolean;
  personCount: number;
  studentAbsent: boolean;
  multiplePeopleDetected: boolean;
  cameraCovered: boolean;
  confidence: 'low' | 'medium' | 'high';
  reason: string;
}

export async function analyzeWebcamFrameForProctoring(
  base64Jpeg: string
): Promise<ProctorAnalysisResult> {
  const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();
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

  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Jpeg,
    },
  };

  const textPart = {
    text: `Anda adalah pengawas ujian CBT berbasis visi komputer.
Periksa frame webcam peserta ujian di depan laptop ini untuk mendeteksi 4 kondisi pelanggaran berikut:

1. PEMOTRETAN / PENGGUNAAN HP (phoneDetected & pointingAtScreen):
   - Perhatikan tangan peserta, area bawah bingkai, depan dada/wajah, dan area meja yang tampak.
   - Tetapkan phoneDetected = true jika terlihat Handphone/smartphone/kamera/tablet di tangan peserta atau di depan kamera (termasuk jika hanya terlihat punggung HP, modul kamera HP, sisi tepi persegi panjang perangkat, atau layar HP yang menyala).
   - Tetapkan pointingAtScreen = true jika HP/kamera tersebut diangkat, dipegang tegak/miring ke arah layar laptop/webcam, atau tampak seperti sedang memotret/merekam layar.
   - Jangan salah mengira kacamata, pulpen, buku catatan, atau botol minum sebagai HP.

2. MENINGGALKAN LAYAR KAMERA (personCount & studentAbsent):
   - Hitung personCount = jumlah orang nyata yang terlihat di dalam frame kamera (jangan hitung poster/foto di dinding).
   - Tetapkan studentAbsent = true jika personCount = 0, kursi di depan laptop kosong, peserta meninggalkan tempat duduk/keluar dari jangkauan kamera, atau tidak ada wajah/tubuh peserta yang terlihat.
   - Jika 1 peserta terlihat duduk mengerjakan ujian di depan laptop (meskipun menunduk melihat keyboard/kertas), tetap personCount = 1 dan studentAbsent = false.

3. LEBIH DARI 1 ORANG DI LAYAR (multiplePeopleDetected):
   - Tetapkan multiplePeopleDetected = true jika personCount >= 2 (terlihat 2 orang atau lebih di depan laptop, di samping, atau di belakang peserta dalam jangkauan kamera).

4. KAMERA TERTUTUP / TERHALANG (cameraCovered):
   - Tetapkan cameraCovered = true jika gambar kamera hitam pekat, tertutup jari/benda, atau sengaja diburamkan sehingga kondisi peserta tidak dapat dipantau.

Tuliskan ringkasan alasan singkat dan jelas dalam Bahasa Indonesia (maksimal 1 kalimat).`,
  };

  let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
  let lastError: unknown = null;
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts: [imagePart, textPart] },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'Anda adalah validator pengawas ujian. Keluarkan JSON valid sesuai schema dengan jumlah orang (personCount) dan deteksi objektif terhadap HP, ketidakhadiran peserta di kamera, keberadaan lebih dari 1 orang, atau kamera tertutup.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              phoneDetected: { type: Type.BOOLEAN },
              pointingAtScreen: { type: Type.BOOLEAN },
              personCount: { type: Type.INTEGER },
              studentAbsent: { type: Type.BOOLEAN },
              multiplePeopleDetected: { type: Type.BOOLEAN },
              cameraCovered: { type: Type.BOOLEAN },
              confidence: {
                type: Type.STRING,
                description: 'Salah satu dari: low, medium, high',
              },
              reason: { type: Type.STRING },
            },
            required: [
              'phoneDetected',
              'pointingAtScreen',
              'personCount',
              'studentAbsent',
              'multiplePeopleDetected',
              'cameraCovered',
              'confidence',
              'reason',
            ],
          },
        },
      });
      break;
    } catch (err) {
      lastError = err;
      const errStr = err instanceof Error ? err.message : String(err);
      const isTransient =
        errStr.includes('503') ||
        errStr.includes('429') ||
        errStr.includes('UNAVAILABLE') ||
        errStr.includes('high demand');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, attempt * 750));
    }
  }

  if (!response) {
    throw lastError instanceof Error
      ? lastError
      : new Error('Gagal memeriksa frame kamera.');
  }

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Partial<{
    phoneDetected: boolean;
    pointingAtScreen: boolean;
    personCount: number;
    studentAbsent: boolean;
    multiplePeopleDetected: boolean;
    cameraCovered: boolean;
    confidence: string;
    reason: string;
  }>;

  const rawConf = (parsed.confidence ?? 'medium').toLowerCase();
  const confidence: 'low' | 'medium' | 'high' =
    rawConf === 'high' || rawConf === 'medium' ? rawConf : 'low';

  const personCount =
    typeof parsed.personCount === 'number' && Number.isFinite(parsed.personCount)
      ? Math.max(0, Math.round(parsed.personCount))
      : parsed.studentAbsent
        ? 0
        : parsed.multiplePeopleDetected
          ? 2
          : 1;

  const cameraCovered = Boolean(parsed.cameraCovered);
  const studentAbsent =
    !cameraCovered && (Boolean(parsed.studentAbsent) || personCount === 0);
  const multiplePeopleDetected =
    Boolean(parsed.multiplePeopleDetected) || personCount >= 2;
  const phoneDetected = Boolean(parsed.phoneDetected);
  const pointingAtScreen = Boolean(parsed.pointingAtScreen);

  let defaultReason = 'Kondisi pengawasan kamera aman (1 peserta terlihat).';
  if (phoneDetected || pointingAtScreen) {
    defaultReason = 'Terdeteksi perangkat HP diarahkan ke layar/kamera.';
  } else if (cameraCovered) {
    defaultReason = 'Kamera pengawas tertutup atau terhalang.';
  } else if (multiplePeopleDetected) {
    defaultReason = `Terdeteksi ${personCount} orang berada di layar kamera ujian.`;
  } else if (studentAbsent) {
    defaultReason = 'Peserta tidak terlihat atau meninggalkan layar kamera ujian.';
  }

  return {
    phoneDetected,
    pointingAtScreen,
    personCount,
    studentAbsent,
    multiplePeopleDetected,
    cameraCovered,
    confidence,
    reason:
      typeof parsed.reason === 'string' && parsed.reason.trim()
        ? parsed.reason.trim().slice(0, 180)
        : defaultReason,
  };
}
