import React from 'react';
import {
  BookOpenCheck,
  Camera,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  Timer,
} from 'lucide-react';

interface ExamProvisionsViewProps {
  onGoToStudent: () => void;
}

const PACKAGE_DISTRIBUTION = [
  {
    paket: 'Paket A',
    tema: 'Tema 1, 4, 7, 10',
    rincian:
      'Konsep Dasar IPI · Kedudukan Guru & Murid · Penanggung Jawab Pendidikan · Pendekatan, Metode & Strategi',
  },
  {
    paket: 'Paket B',
    tema: 'Tema 2, 5, 8, 11',
    rincian:
      'Fitrah Manusia · Sikap, Pengetahuan & Keterampilan · Kurikulum IPI · Media & Evaluasi Pembelajaran',
  },
  {
    paket: 'Paket C',
    tema: 'Tema 3, 6, 9, 12',
    rincian:
      'Tujuan Pendidikan Islam · Pendidikan Sepanjang Hayat · Lingkungan & Lembaga · Komparasi Dunia Islam',
  },
  {
    paket: 'Paket D',
    tema: 'Tema 1, 5, 8, 11',
    rincian:
      'Konsep Dasar IPI · Sikap, Pengetahuan & Keterampilan · Kurikulum IPI · Media & Evaluasi Pembelajaran',
  },
];

export const ExamProvisionsView: React.FC<ExamProvisionsViewProps> = ({
  onGoToStudent,
}) => {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-emerald-800/70">
        <div>
          <p className="text-xs font-medium text-emerald-200">
            Ilmu Pendidikan Islam · S1 PGMI FTK UIN Sunan Ampel Surabaya
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1">
            Ketentuan Pelaksanaan Ujian Akhir Semester
          </h1>
        </div>
        <button
          type="button"
          onClick={onGoToStudent}
          className="px-4 py-2 text-xs font-semibold text-emerald-950 bg-white hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ke Portal Ujian Mahasiswa
        </button>
      </div>

      {/* 4 Core Exam Overview Cards */}
      <section
        aria-label="Ringkasan Ketentuan Ujian"
        className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        <article className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-medium">Bentuk & Jumlah Soal</span>
            <BookOpenCheck className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
            4 Soal Esai HOTS
          </p>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            Paket A–D terdistribusi sistematis dari 12 tema kajian (C4–C6).
          </p>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-medium">Alokasi Waktu</span>
            <Timer className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
            90 Menit
          </p>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            Waktu hitung mundur berjalan otomatis tepat saat klik Mulai Ujian.
          </p>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-medium">Proteksi Anti-Curang</span>
            <LockKeyhole className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
            Kunci Layar
          </p>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            Deteksi pindah tab, blur jendela, salin-tempel, deteksi HP,
            meninggalkan kamera & lebih dari 1 orang di layar.
          </p>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-medium">Evaluasi Skor</span>
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
            0 – 100 Poin
          </p>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            Analisis otomatis rubrik analitik 5 aspek HOTS (25 poin per soal).
          </p>
        </article>
      </section>

      {/* Detailed Rules & Package Distribution */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="font-editorial text-xl font-semibold text-slate-900">
            Distribusi Paket Soal (Paket A – D)
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            Setiap peserta memperoleh paket soal secara sistematis berdasarkan
            NIM untuk meminimalkan kerja sama antarpeserta ujian.
          </p>

          <div className="mt-5 space-y-3">
            {PACKAGE_DISTRIBUTION.map((item) => (
              <div
                key={item.paket}
                className="p-4 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-emerald-900">
                    {item.paket}
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-800">
                    {item.tema}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {item.rincian}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Tata Tertib & Pengawasan
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  Login menggunakan <strong>Nama Lengkap</strong>,{' '}
                  <strong>NIM</strong> (dengan atau tanpa angka 0 di depan), dan
                  pilihan <strong>Kelas A – D</strong> sesuai daftar peserta
                  resmi.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  Setiap akun mahasiswa hanya diizinkan login{' '}
                  <strong>1 kali</strong> untuk menjaga integritas pelaksanaan
                  ujian.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Camera className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  Peramban mengaktifkan mode layar penuh dan kamera pengawas AI
                  yang mendeteksi pemotretan layar dengan HP, peserta yang
                  meninggalkan jangkauan kamera, atau keberadaan lebih dari 1
                  orang di layar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  Batas toleransi pelanggaran adalah <strong>5 kali</strong>;
                  pelanggaran ke-5 akan mengumpulkan ujian secara otomatis.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  Jawaban yang kurang tepat namun tetap menguraikan minimal{' '}
                  <strong>20 suku kata</strong> tetap mendapat penghargaan{' '}
                  <strong>skor minimal 5 poin per soal</strong>.
                </span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={onGoToStudent}
            className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
          >
            Kembali ke Portal Ujian
          </button>
        </section>
      </div>
    </main>
  );
};
