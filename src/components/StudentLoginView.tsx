import React, { useState } from 'react';
import { BookOpenCheck } from 'lucide-react';
import { ClassRoom } from '../types/cbt';

const CLASS_OPTIONS: readonly ClassRoom[] = ['A', 'B', 'C', 'D'];

interface StudentLoginViewProps {
  onLoginSuccess: (payload: {
    token: string;
    student: {
      nama: string;
      nim: string;
      kelas: ClassRoom;
      isTrialAccount?: boolean;
    };
    examStatus: 'not_started' | 'in_progress' | 'submitted';
    submission: unknown;
  }) => void;
}

export const StudentLoginView: React.FC<StudentLoginViewProps> = ({
  onLoginSuccess,
}) => {
  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [kelas, setKelas] = useState<ClassRoom | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!kelas) {
      setError('Silakan pilih kelas terlebih dahulu (Kelas A – D).');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/student/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, nim, kelas }),
      });
      const rawText = await res.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        const serverError =
          typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : null;
        if (serverError) {
          setError(serverError);
        } else if (res.status === 400 || res.status === 401 || res.status === 403) {
          setError('Maaf, NAMA dan NIM yang diinput tidak terdaftar');
        } else {
          setError('Gagal masuk ke portal ujian.');
        }
        return;
      }
      if (!data) {
        setError('Respons server ujian tidak valid. Coba beberapa saat lagi.');
        return;
      }
      onLoginSuccess(data as Parameters<typeof onLoginSuccess>[0]);
    } catch {
      setError('Tidak dapat terhubung ke server ujian. Coba beberapa saat lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-6 flex flex-col justify-center">
      {/* Precision single-screen 2-column institutional hero & login */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left: Academic visual & institutional context */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="relative flex-1 min-h-[240px] sm:min-h-[300px] lg:min-h-0 bg-emerald-950 overflow-hidden">
            {!imgError ? (
              <img
                src="/src/assets/images/uinsa_twin_towers_hd_1795738167320.jpg"
                alt="Gedung Twin Towers UIN Sunan Ampel Surabaya"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-900 flex items-center justify-center p-8">
                <BookOpenCheck className="w-16 h-16 text-emerald-300/70" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-white">
              <p className="text-xs font-medium text-emerald-200 mb-1.5">
                Fakultas Tarbiyah dan Keguruan · UIN Sunan Ampel Surabaya
              </p>
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight text-balance">
                Ujian Akhir Semester Ilmu Pendidikan Islam
              </h1>
              <p className="mt-1.5 text-sm text-slate-200 max-w-2xl leading-relaxed">
                Program Studi S1 Pendidikan Guru Madrasah Ibtidaiyah (PGMI).
              </p>
            </div>
          </div>
        </section>

        {/* Right: Student Login Card */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="pb-3.5 border-b border-slate-100">
              <p className="text-xs font-medium text-emerald-800">
                Identitas Peserta Ujian
              </p>
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-slate-900 mt-0.5">
                Masuk Portal Mahasiswa
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Masukkan nama lengkap, NIM, dan pilih kelas (A – D) sesuai data
                peserta mata kuliah Ilmu Pendidikan Islam Prodi S1 PGMI.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="student-nama"
                  className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                >
                  Nama Lengkap Mahasiswa
                </label>
                <input
                  id="student-nama"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: ALFI ROHMATUL ADHIM"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="student-nim"
                  className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1"
                >
                  Nomor Induk Mahasiswa (NIM) / Password
                </label>
                <input
                  id="student-nim"
                  type="text"
                  required
                  minLength={4}
                  maxLength={20}
                  value={nim}
                  onChange={(e) => setNim(e.target.value.toUpperCase())}
                  placeholder="Contoh: 6010725001 atau 1234 (uji coba)"
                  className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 focus:bg-white transition-colors"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  NIM dapat ditulis dengan atau tanpa angka 0 di depan.
                </p>
              </div>

              <div>
                <span className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
                  Pilihan Kelas (A – D)
                </span>
                <div
                  className="grid grid-cols-4 gap-2"
                  role="group"
                  aria-label="Pilih Kelas"
                >
                  {CLASS_OPTIONS.map((cls) => {
                    const selected = kelas === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setKelas(cls);
                          if (error?.includes('kelas')) setError(null);
                        }}
                        className={`py-2 px-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-emerald-800 text-white border-emerald-800'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        Kelas {cls}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 text-xs sm:text-sm font-semibold text-red-800 bg-red-50 border border-red-200 rounded-lg"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {loading ? 'Memverifikasi Identitas...' : 'Masuk & Pilih Mata Kuliah'}
              </button>
            </form>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
            Pastikan koneksi internet stabil dan tidak membuka tab atau aplikasi
            lain setelah menekan tombol Mulai Ujian.
          </div>
        </section>
      </div>
    </main>
  );
};
