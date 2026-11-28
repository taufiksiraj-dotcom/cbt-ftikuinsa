import React, { useState } from 'react';
import {
  Award,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { StudentSubmission } from '../types/cbt';
import { RichEssayPrompt } from './RichEssayPrompt';

interface StudentResultViewProps {
  submission: StudentSubmission;
  aiNotice?: string | null;
  onExit: () => void;
  onRetakeTestAccount?: () => Promise<void>;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins} menit ${secs} detik`;
}

export const StudentResultView: React.FC<StudentResultViewProps> = ({
  submission,
  aiNotice,
  onExit,
  onRetakeTestAccount,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    submission.evaluations[0]?.questionId ?? null
  );

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-6">
      {/* Header & Score Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-emerald-800">
              Hasil Evaluasi Otomatis · Ilmu Pendidikan Islam (S1 PGMI)
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
              {submission.nama}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              NIM <span className="font-mono font-semibold">{submission.nim}</span>
              {submission.kelas && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>
                    Kelas <span className="font-semibold">{submission.kelas}</span>
                  </span>
                </>
              )}
              <span aria-hidden="true"> · </span>
              <span>
                Dikumpulkan{' '}
                {new Date(submission.submittedAt).toLocaleString('id-ID')}
              </span>
            </p>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-6 py-4 text-left md:text-right shrink-0">
            <p className="text-xs font-medium text-emerald-900">
              Skor Akhir Rubrik
            </p>
            <p className="font-mono text-3xl sm:text-4xl font-bold text-emerald-900 tabular-nums mt-0.5">
              {submission.totalScore}
              <span className="text-lg font-medium text-emerald-700">
                /{submission.maxScore}
              </span>
            </p>
            <p className="text-xs font-semibold text-emerald-800 mt-1">
              Predikat: {submission.predikat}
            </p>
          </div>
        </div>

        {/* Metadata Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">Durasi Pengerjaan</p>
              <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                {formatDuration(submission.durationUsedSeconds)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Award className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-slate-500">Metode Analisis Rubrik</p>
              <p className="text-sm font-semibold text-slate-900">
                {submission.gradingMethod === 'ai_rubric'
                  ? 'Analisis Semantik AI + Rubrik'
                  : 'Analisis Rubrik Kata Kunci'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldAlert
              className={`w-4 h-4 mt-0.5 shrink-0 ${
                submission.violations.length > 0
                  ? 'text-amber-600'
                  : 'text-emerald-700'
              }`}
            />
            <div>
              <p className="text-xs text-slate-500">Catatan Integritas</p>
              <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                {submission.violations.length} Pelanggaran Terdeteksi
              </p>
            </div>
          </div>
        </div>

        {submission.autoSubmittedReason && (
          <div className="mt-5 p-3.5 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg">
            <strong>Catatan Pengumpulan Otomatis:</strong>{' '}
            {submission.autoSubmittedReason}
          </div>
        )}

        {aiNotice && (
          <div className="mt-4 p-3.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg">
            {aiNotice}
          </div>
        )}

        <p className="mt-5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-4 leading-relaxed">
          {submission.gradingSummary}
        </p>
      </section>

      {/* Per-Question Evaluation Breakdown */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-editorial text-xl font-semibold text-white">
            Rincian Analisis Jawaban & Rubrik ({submission.evaluations.length} Soal)
          </h2>
          <div className="flex items-center gap-2.5">
            {submission.nim === '1234567890' && onRetakeTestAccount && (
              <button
                type="button"
                onClick={onRetakeTestAccount}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Uji Ulang (Akun Tes)
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2 text-xs font-semibold text-emerald-950 bg-white hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Selesai & Keluar
            </button>
          </div>
        </div>

        {submission.evaluations.map((ev, idx) => {
          const isOpen = expandedId === ev.questionId;
          return (
            <article
              key={ev.questionId}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedId(isOpen ? null : ev.questionId)
                }
                className="w-full px-6 py-5 text-left flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 mb-1">
                    <span className="font-mono font-semibold text-emerald-800">
                      Soal {idx + 1} ({ev.questionId})
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{ev.tema}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug line-clamp-2">
                    {ev.pertanyaan.split('\n')[0].replace(/\*\*/g, '')}
                  </h3>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-base font-bold text-emerald-800 tabular-nums">
                    {ev.skorDiperoleh}/{ev.skorMaksimal}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-5">
                  {/* Full Question Prompt */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 mb-1.5">
                      Butir Soal Esai HOTS
                    </h4>
                    <div className="p-4 bg-white border border-slate-200 rounded-lg">
                      <RichEssayPrompt text={ev.pertanyaan} />
                    </div>
                  </div>

                  {/* Student Answer */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 mb-1.5">
                      Jawaban Anda
                    </h4>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                      {ev.jawabanMahasiswa || '(Tidak ada jawaban yang diisikan)'}
                    </div>
                  </div>

                  {/* Rubric Table */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 mb-2">
                      Skor Per Kriteria Rubrik
                    </h4>
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <th className="py-2.5 px-3.5 font-semibold">Aspek Penilaian</th>
                            <th className="py-2.5 px-3.5 font-semibold text-right">Skor</th>
                            <th className="py-2.5 px-3.5 font-semibold">Catatan Rubrik</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {ev.kriteria.map((k) => (
                            <tr key={k.criterionId}>
                              <td className="py-2.5 px-3.5 font-medium text-slate-900">
                                {k.aspek}
                              </td>
                              <td className="py-2.5 px-3.5 text-right font-mono font-semibold text-emerald-800 tabular-nums whitespace-nowrap">
                                {k.skor}/{k.skorMaksimal}
                              </td>
                              <td className="py-2.5 px-3.5 text-slate-600">
                                {k.catatan}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Feedback & Analysis */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-4 space-y-1.5">
                      <p className="font-semibold text-emerald-900">
                        Kekuatan & Umpan Balik
                      </p>
                      <p className="text-slate-700 leading-relaxed">
                        {ev.kekuatanJawaban}
                      </p>
                      <p className="text-emerald-900 leading-relaxed pt-1">
                        {ev.umpanBalik}
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                      <p className="font-semibold text-slate-900">
                        Analisis Butir Soal
                      </p>
                      <p className="text-slate-600">
                        Taksonomi: <strong>{ev.analisisSoal.taksonomiBloom}</strong>{' '}
                        · Level: <strong>{ev.analisisSoal.tingkatKesukaran}</strong>
                      </p>
                      <p className="text-slate-600">{ev.analisisSoal.cpmk}</p>
                      {ev.analisisSoal.analisisKritis && (
                        <p className="text-slate-700 pt-1">
                          <strong>Analisis kritis yang diharapkan:</strong>{' '}
                          {ev.analisisSoal.analisisKritis}
                        </p>
                      )}
                      {ev.analisisSoal.indikatorUnggul && (
                        <p className="text-emerald-900 pt-1">
                          <strong>Indikator jawaban unggul:</strong>{' '}
                          {ev.analisisSoal.indikatorUnggul}
                        </p>
                      )}
                      {ev.konsepTerlewat.length > 0 && (
                        <p className="text-amber-800 pt-1">
                          Konsep yang perlu diperkuat:{' '}
                          {ev.konsepTerlewat.join(', ')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Ideal Reference Answer */}
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                      <BookOpenCheck className="w-4 h-4 text-emerald-700" />
                      <span>Pedoman Jawaban & Rambu-Rambu Ideal</span>
                    </div>
                    <div className="p-4 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {ev.kunciJawaban}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );
};
