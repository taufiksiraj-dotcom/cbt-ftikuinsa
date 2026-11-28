import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Clock,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { ClassRoom, CourseInfo } from '../types/cbt';

interface CourseSelectionViewProps {
  student: {
    nama: string;
    nim: string;
    kelas: ClassRoom;
    isTrialAccount?: boolean;
  };
  course: CourseInfo;
  examStatus: 'not_started' | 'in_progress' | 'submitted';
  onStartExam: () => Promise<void>;
  starting: boolean;
  error: string | null;
}

export const CourseSelectionView: React.FC<CourseSelectionViewProps> = ({
  student,
  course,
  examStatus,
  onStartExam,
  starting,
  error,
}) => {
  const [selectedCourseCode, setSelectedCourseCode] = useState<string>(
    course.kode
  );
  const [pledgeChecked, setPledgeChecked] = useState(false);

  const isTrialAccount = Boolean(student.isTrialAccount);
  const canStart =
    !isTrialAccount &&
    selectedCourseCode === course.kode &&
    pledgeChecked &&
    !starting;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="mb-6">
        <p className="text-xs font-medium text-emerald-200">
          {course.fakultas} · {course.universitas}
        </p>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1">
          Pilih Mata Kuliah Ujian Akhir Semester
        </h1>
        <p className="text-sm text-emerald-100/90 mt-1.5">
          Peserta: <span className="font-semibold text-white">{student.nama}</span>{' '}
          · NIM <span className="font-mono font-semibold text-white">{student.nim}</span>{' '}
          · Kelas <span className="font-semibold text-white">{student.kelas}</span>
        </p>
      </div>

      {/* Selectable course panel */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="text-xs text-slate-500 mb-1.5">
              <span>{course.kode}</span>
              <span aria-hidden="true"> · </span>
              <span>{course.sks} SKS</span>
              <span aria-hidden="true"> · </span>
              <span>{course.prodi}</span>
            </div>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-slate-900">
              {course.nama}
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
              {course.deskripsi}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedCourseCode(course.kode)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCourseCode === course.kode
                ? 'bg-emerald-50 text-emerald-900 border-emerald-700'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {selectedCourseCode === course.kode
              ? 'Mata Kuliah Dipilih'
              : 'Pilih Mata Kuliah'}
          </button>
        </div>

        {/* Exam specifications */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-6 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Paket Soal Acak</p>
              <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                {course.jumlahSoal} Soal Esai Terstruktur
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Durasi Pengerjaan</p>
              <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                {course.durasiMenit} Menit
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-slate-500">Batas Toleransi Pelanggaran</p>
              <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                Maks. {course.maksPelanggaran} Kali Peringatan
              </p>
            </div>
          </div>
        </div>

        {/* Anti-cheat protocol notice */}
        <div className="py-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm mb-3">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Tata Tertib & Sistem Kunci Layar Otomatis</span>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
            <li className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              Peramban akan masuk ke mode <strong>Layar Penuh (Fullscreen)</strong>{' '}
              secara otomatis dan waktu hitung mundur langsung berjalan.
            </li>
            <li className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              Dilarang berpindah tab, membuka menu/jendela lain, atau keluar dari
              aplikasi selama ujian berlangsung.
            </li>
            <li className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <strong>Kamera Pengawas AI</strong> aktif mendeteksi penggunaan{' '}
              <strong>HP/pemotretan layar</strong>, peserta yang{' '}
              <strong>meninggalkan kamera</strong>, atau{' '}
              <strong>lebih dari 1 orang</strong> di layar, serta menonaktifkan{' '}
              <em>Copy/Paste</em>.
            </li>
            <li className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              Jika pelanggaran terdeteksi hingga{' '}
              <strong>{course.maksPelanggaran} kali</strong>, sistem akan
              mengumpulkan lembar jawaban Anda secara paksa.
            </li>
          </ul>
        </div>

        {/* Integrity pledge + Start CTA */}
        <div className="pt-6 space-y-5">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={pledgeChecked}
              onChange={(e) => setPledgeChecked(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700 cursor-pointer"
            />
            <span className="text-sm text-slate-700 leading-relaxed">
              Saya menyatakan siap mengerjakan Ujian Akhir Semester mata kuliah{' '}
              <strong>{course.nama}</strong> secara jujur, mandiri, tanpa
              membuka referensi eksternal, dan mematuhi penguncian layar
              otomatis.
            </span>
          </label>

          {isTrialAccount && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 text-sm text-amber-900 bg-amber-50 border border-amber-300 rounded-lg"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                <strong>Mode Akun Uji Coba ({student.nama}):</strong> Akun ini
                hanya diperuntukkan untuk uji coba masuk portal mahasiswa dan
                pilihan mata kuliah. Tombol <strong>Mulai Ujian</strong>{' '}
                dinonaktifkan dan tidak dapat mengakses Panel Dosen.
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs text-slate-500">
              {isTrialAccount
                ? 'Akun uji coba berhenti pada tahap Pilihan Kuliah dan tidak dapat melanjutkan ke Mulai Ujian.'
                : examStatus === 'in_progress'
                  ? 'Sesi ujian Anda masih berlangsung. Klik tombol untuk melanjutkan paket soal Anda.'
                  : 'Setiap NIM menerima paket soal (4 soal esai, Paket A–D) secara sistematis.'}
            </p>
            <button
              type="button"
              disabled={!canStart}
              onClick={onStartExam}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {isTrialAccount
                  ? 'Mulai Ujian (Khusus Uji Coba Ditutup)'
                  : starting
                    ? 'Menyiapkan Paket Soal...'
                    : examStatus === 'in_progress'
                      ? 'Lanjutkan Ujian'
                      : 'Mulai Ujian'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
