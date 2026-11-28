import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Download,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ActiveExamSession,
  ClassRoom,
  CourseInfo,
  EssayQuestion,
  StudentSubmission,
  ThemeCluster,
} from '../types/cbt';
import { RichEssayPrompt } from './RichEssayPrompt';

interface LecturerDashboardViewProps {
  lecturerToken: string | null;
  onLoginSuccess: (token: string) => void;
}

export const LecturerDashboardView: React.FC<LecturerDashboardViewProps> = ({
  lecturerToken,
  onLoginSuccess,
}) => {
  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    usingEnvPasscode: boolean;
  } | null>(null);
  const [adminEmail, setAdminEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'submissions' | 'bank'>(
    'submissions'
  );
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [activeSessions, setActiveSessions] = useState<ActiveExamSession[]>([]);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [questions, setQuestions] = useState<EssayQuestion[]>([]);
  const [themes, setThemes] = useState<string[]>([]);
  const [courseInfo, setCourseInfo] = useState<CourseInfo | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [kelasFilter, setKelasFilter] = useState<'all' | ClassRoom>('all');
  const [violationFilter, setViolationFilter] = useState<
    'all' | 'clean' | 'flagged'
  >('all');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [selectedSubmission, setSelectedSubmission] =
    useState<StudentSubmission | null>(null);
  const [regradingNim, setRegradingNim] = useState<string | null>(null);

  // Add Question Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTema, setNewTema] = useState('');
  const [newCluster, setNewCluster] = useState<ThemeCluster>('A');
  const [newPertanyaan, setNewPertanyaan] = useState('');
  const [newKunci, setNewKunci] = useState('');
  const [newBloom, setNewBloom] = useState('C4 (Menganalisis)');
  const [newCpmk, setNewCpmk] = useState('');
  const [savingQuestion, setSavingQuestion] = useState(false);

  // Check lecturer auth setup status
  useEffect(() => {
    if (lecturerToken) return;
    fetch('/api/lecturer/auth-status')
      .then((r) => r.json())
      .then((data) => setAuthStatus(data))
      .catch(() =>
        setAuthStatus({ configured: true, usingEnvPasscode: false })
      );
  }, [lecturerToken]);

  const fetchDashboardData = useCallback(async () => {
    if (!lecturerToken) return;
    setLoadingData(true);
    setActionError(null);
    try {
      const [subRes, bankRes] = await Promise.all([
        fetch('/api/lecturer/submissions', {
          headers: { Authorization: `Bearer ${lecturerToken}` },
        }),
        fetch('/api/lecturer/question-bank', {
          headers: { Authorization: `Bearer ${lecturerToken}` },
        }),
      ]);

      if (!subRes.ok || !bankRes.ok) {
        setActionError('Gagal memuat data portal dosen. Silakan masuk ulang.');
        return;
      }

      const subData = await subRes.json();
      const bankData = await bankRes.json();

      setSubmissions(subData.submissions ?? []);
      setActiveSessions(subData.activeSessions ?? []);
      setAiEnabled(Boolean(subData.aiEnabled));
      setQuestions(bankData.questions ?? []);
      setThemes(bankData.themes ?? []);
      setCourseInfo(bankData.course ?? null);
      if ((bankData.themes ?? []).length > 0 && !newTema) {
        setNewTema(bankData.themes[0]);
      }
    } catch {
      setActionError('Terjadi gangguan jaringan saat mengambil data server.');
    } finally {
      setLoadingData(false);
    }
  }, [lecturerToken, newTema]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const normalizedEmail = adminEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      setAuthError('Masukkan alamat email admin.');
      return;
    }

    const isSetup = authStatus && !authStatus.configured;
    if (isSetup && passcode !== confirmPasscode) {
      setAuthError('Konfirmasi kode akses tidak cocok.');
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint = isSetup ? '/api/lecturer/setup' : '/api/lecturer/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Otentikasi dosen gagal.');
        return;
      }
      onLoginSuccess(data.token);
    } catch {
      setAuthError('Tidak dapat terhubung ke server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegradeWithAi = async (nim: string) => {
    if (!lecturerToken) return;
    setRegradingNim(nim);
    setActionError(null);
    try {
      const res = await fetch(`/api/lecturer/submissions/${nim}/regrade`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${lecturerToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Gagal menjalankan evaluasi ulang AI.');
        return;
      }
      setSubmissions((prev) =>
        prev.map((s) => (s.nim === nim ? data.submission : s))
      );
      if (selectedSubmission?.nim === nim) {
        setSelectedSubmission(data.submission);
      }
    } catch {
      setActionError('Gangguan jaringan saat evaluasi ulang.');
    } finally {
      setRegradingNim(null);
    }
  };

  const handleResetStudent = async (nim: string) => {
    if (!lecturerToken) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/lecturer/submissions/${nim}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${lecturerToken}` },
      });
      if (res.ok) {
        setSubmissions((prev) => prev.filter((s) => s.nim !== nim));
        setActiveSessions((prev) => prev.filter((s) => s.nim !== nim));
        if (selectedSubmission?.nim === nim) {
          setSelectedSubmission(null);
        }
      }
    } catch {
      setActionError('Gagal mereset sesi mahasiswa.');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lecturerToken) return;
    setSavingQuestion(true);
    setActionError(null);

    try {
      const res = await fetch('/api/lecturer/question-bank', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${lecturerToken}`,
        },
        body: JSON.stringify({
          tema: newTema,
          cluster: newCluster,
          pertanyaan: newPertanyaan,
          kunciJawaban: newKunci,
          analisisSoal: {
            taksonomiBloom: newBloom,
            cpmk: newCpmk || 'CPMK Tambahan: Ilmu Pendidikan Islam S1 PGMI',
            tingkatKesukaran: 'HOTS',
            konsepKunci: ['Konsep Islam', 'Analisis PGMI', 'Madrasah Ibtidaiyah'],
            rasionalButir: 'Butir soal ditambahkan melalui Panel Dosen.',
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Gagal menyimpan soal baru.');
        return;
      }
      setQuestions((prev) => [...prev, data.question]);
      setNewPertanyaan('');
      setNewKunci('');
      setNewCpmk('');
      setShowAddModal(false);
    } catch {
      setActionError('Gagal menghubungi server saat menambah soal.');
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'NIM',
      'Nama Mahasiswa',
      'Kelas',
      'Paket Soal',
      'Skor Total',
      'Predikat',
      'Jumlah Pelanggaran',
      'Waktu Pengumpulan',
    ];
    const rows = submissions.map((s) => [
      s.nim,
      `"${s.nama.replace(/"/g, '""')}"`,
      s.kelas ?? '-',
      `"${s.questionIds.join(', ')}"`,
      String(s.totalScore),
      `"${s.predikat}"`,
      String(s.violations.length),
      s.submittedAt,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nilai-uas-ilmu-pendidikan-islam-pgmi.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((s) => {
      const matchesQuery =
        !q ||
        s.nama.toLowerCase().includes(q) ||
        s.nim.toLowerCase().includes(q);
      const matchesKelas =
        kelasFilter === 'all' || s.kelas === kelasFilter;
      const matchesFlag =
        violationFilter === 'all' ||
        (violationFilter === 'clean' && s.violations.length === 0) ||
        (violationFilter === 'flagged' && s.violations.length > 0);
      return matchesQuery && matchesKelas && matchesFlag;
    });
  }, [submissions, searchQuery, kelasFilter, violationFilter]);

  const filteredQuestions = useMemo(() => {
    if (selectedTheme === 'all') return questions;
    return questions.filter((q) => q.tema === selectedTheme);
  }, [questions, selectedTheme]);

  const avgScore =
    submissions.length > 0
      ? Math.round(
          submissions.reduce((acc, s) => acc + s.totalScore, 0) /
            submissions.length
        )
      : 0;
  const totalViolations = submissions.reduce(
    (acc, s) => acc + s.violations.length,
    0
  );

  // =========================================================================
  // LECTURER LOGIN / FIRST-RUN SETUP VIEW
  // =========================================================================
  if (!lecturerToken) {
    const isSetup = authStatus && !authStatus.configured;
    return (
      <main className="max-w-lg mx-auto px-4 py-12 lg:py-20">
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-800">
                Otoritas Pengampu Mata Kuliah
              </p>
              <h1 className="font-editorial text-xl font-semibold text-slate-900">
                {isSetup
                  ? 'Atur Kode Akses Dosen (Pertama Kali)'
                  : 'Masuk Panel Dosen IPI'}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-600 leading-relaxed">
            {isSetup
              ? 'Belum ada kode akses dosen yang ditetapkan pada server. Verifikasi email admin terdaftar dan buat kode akses pribadi Anda untuk melindungi Panel Dosen.'
              : 'Masukkan email admin terdaftar dan kode akses dosen untuk melihat Bank Soal lengkap, Kunci Jawaban, Analisis Butir Soal, Rubrik, dan Laporan Anti-Kecurangan Mahasiswa.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="lecturer-email"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Email Admin
              </label>
              <input
                id="lecturer-email"
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="nama@uinsa.ac.id"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="lecturer-passcode"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                {isSetup ? 'Buat Kode Akses Dosen (Min. 6 Karakter)' : 'Kode Akses Dosen'}
              </label>
              <input
                id="lecturer-passcode"
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Masukkan kode akses..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="lecturer-passcode-confirm"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Konfirmasi Kode Akses
                </label>
                <input
                  id="lecturer-passcode-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Ulangi kode akses..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
                />
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {authLoading
                ? 'Memverifikasi...'
                : isSetup
                  ? 'Simpan Kode Akses & Buka Panel'
                  : 'Buka Panel Dosen'}
            </button>
          </form>
        </section>
      </main>
    );
  }

  // =========================================================================
  // AUTHENTICATED LECTURER DASHBOARD
  // =========================================================================
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-emerald-800/70">
        <div>
          <p className="text-xs font-medium text-emerald-200">
            {courseInfo?.fakultas ?? 'Fakultas Tarbiyah dan Keguruan'} ·{' '}
            {courseInfo?.prodi ?? 'S1 PGMI'}
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1">
            Panel Dosen · Ilmu Pendidikan Islam
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-emerald-900/70 border border-emerald-800 rounded-lg self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('submissions')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'submissions'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-emerald-100 hover:text-white'
            }`}
          >
            Rekap Nilai & Anti-Curang
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'bank'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-emerald-100 hover:text-white'
            }`}
          >
            Bank Soal, Kunci & Analisis ({questions.length})
          </button>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-medium">Peserta Selesai Ujian</span>
            <Users className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {submissions.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {activeSessions.length} peserta sedang mengerjakan
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-medium">Rata-Rata Nilai Kelas</span>
            <BookOpen className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {avgScore}
            <span className="text-sm font-normal text-slate-500"> / 100</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Skor otomatis rubrik analitik 5 aspek HOTS
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-medium">Total Log Pelanggaran</span>
            <ShieldAlert className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {totalViolations}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Pindah tab, blur jendela, keluar fullscreen
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-xs font-medium">Bank Soal Server</span>
            <BookOpen className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {questions.length} Soal HOTS
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Mencakup 12 tema kajian · 4 soal/peserta (Paket A–D)
          </p>
        </div>
      </section>

      {activeTab === 'submissions' ? (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Toolbar */}
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama atau NIM..."
                  className="pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white w-56"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'all', label: 'Semua Kelas' },
                    { id: 'A', label: 'A' },
                    { id: 'B', label: 'B' },
                    { id: 'C', label: 'C' },
                    { id: 'D', label: 'D' },
                  ] as const
                ).map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setKelasFilter(k.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      kelasFilter === k.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'clean', label: 'Bersih' },
                    { id: 'flagged', label: 'Ada Pelanggaran' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setViolationFilter(f.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      violationFilter === f.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchDashboardData}
                disabled={loadingData}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Muat Ulang</span>
              </button>
              <button
                type="button"
                disabled={submissions.length === 0}
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ekspor CSV</span>
              </button>
            </div>
          </div>

          {/* Table */}
          {loadingData ? (
            <div className="p-8 space-y-3">
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm font-semibold text-slate-900">
                Belum Ada Data Pengumpulan Ujian
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Saat mahasiswa masuk menggunakan Nama dan NIM lalu menyelesaikan
                4 soal esai di Portal Ujian, hasil analisis rubrik dan log
                anti-kecurangan akan muncul otomatis di tabel ini.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-4 font-semibold">NIM</th>
                    <th className="py-3 px-4 font-semibold">Nama Mahasiswa</th>
                    <th className="py-3 px-4 font-semibold">Kelas</th>
                    <th className="py-3 px-4 font-semibold">Paket Soal</th>
                    <th className="py-3 px-4 font-semibold text-right">Skor</th>
                    <th className="py-3 px-4 font-semibold">Predikat</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      Pelanggaran
                    </th>
                    <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubmissions.map((s) => (
                    <tr
                      key={s.nim}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {s.nim}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {s.nama}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                        {s.kelas ? `Kelas ${s.kelas}` : '-'}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">
                        {s.questionIds.join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-800 tabular-nums">
                        {s.totalScore}/{s.maxScore}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">
                        {s.predikat}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                        <span
                          className={
                            s.violations.length > 0
                              ? 'text-amber-800 font-semibold'
                              : 'text-slate-500'
                          }
                        >
                          {s.violations.length}x
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedSubmission(s)}
                          className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer whitespace-nowrap"
                        >
                          Lihat Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        /* QUESTION BANK, ANSWERS & ANALYSIS TAB */
        <section className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="filter-theme"
                className="text-xs font-semibold text-slate-700"
              >
                Filter Tema Kajian:
              </label>
              <select
                id="filter-theme"
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 max-w-md focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="all">Semua {themes.length} Tema Kajian HOTS ({questions.length} Soal)</option>
                {themes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Soal Esai</span>
            </button>
          </div>

          <div className="space-y-4">
            {filteredQuestions.map((q) => (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="space-y-2 flex-1 min-w-[260px]">
                    <div className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-emerald-800">
                        {q.id}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>Klaster {q.cluster}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-semibold text-slate-800">{q.tema}</span>
                    </div>
                    <RichEssayPrompt text={q.pertanyaan} />
                  </div>
                  <div className="text-xs text-slate-600 font-mono whitespace-nowrap">
                    {q.analisisSoal.taksonomiBloom}
                  </div>
                </div>

                {/* Model Answer / Pedoman Jawaban */}
                <div>
                  <h3 className="text-xs font-semibold text-emerald-900 mb-1.5">
                    Pedoman Jawaban Ideal (Answer Guidelines)
                  </h3>
                  <div className="text-sm text-slate-700 leading-relaxed bg-emerald-50/50 border border-emerald-200/80 rounded-lg p-4 whitespace-pre-line">
                    {q.kunciJawaban}
                  </div>
                </div>

                {/* Item Analysis */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs text-slate-700">
                  <h3 className="font-semibold text-slate-900">
                    Analisis Butir Soal HOTS
                  </h3>
                  <p>
                    <strong>CPMK:</strong> {q.analisisSoal.cpmk}
                  </p>
                  <p>
                    <strong>Rasional Butir:</strong> {q.analisisSoal.rasionalButir}
                  </p>
                  {q.analisisSoal.analisisKritis && (
                    <p>
                      <strong>Analisis Kritis yang Diharapkan:</strong>{' '}
                      {q.analisisSoal.analisisKritis}
                    </p>
                  )}
                  {q.analisisSoal.indikatorUnggul && (
                    <p className="text-emerald-900">
                      <strong>Indikator Jawaban Unggul:</strong>{' '}
                      {q.analisisSoal.indikatorUnggul}
                    </p>
                  )}
                  <p>
                    <strong>Konsep Kunci:</strong>{' '}
                    {q.analisisSoal.konsepKunci.join(' · ')}
                  </p>
                </div>

                {/* Rubric Matrix */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-700 mb-2">
                    Rubrik Penilaian (Total {q.rubrik.reduce((a, r) => a + r.bobotMaksimal, 0)} Poin)
                  </h3>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <th className="py-2 px-3 font-semibold">Aspek Penilaian</th>
                          <th className="py-2 px-3 font-semibold">Sangat Baik (Maks.)</th>
                          <th className="py-2 px-3 font-semibold">Baik</th>
                          <th className="py-2 px-3 font-semibold">Cukup</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {q.rubrik.map((r) => (
                          <tr key={r.id}>
                            <td className="py-2 px-3 font-medium text-slate-900">
                              {r.aspek} ({r.bobotMaksimal} pt)
                            </td>
                            <td className="py-2 px-3">{r.deskripsiSangatBaik}</td>
                            <td className="py-2 px-3">{r.deskripsiBaik}</td>
                            <td className="py-2 px-3">{r.deskripsiCukup}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Submission Detail Drawer / Modal */}
      {selectedSubmission && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end"
        >
          <div className="w-full max-w-3xl bg-white h-full overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-mono text-emerald-800 font-semibold">
                  NIM {selectedSubmission.nim}
                  {selectedSubmission.kelas
                    ? ` · Kelas ${selectedSubmission.kelas}`
                    : ''}
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-slate-900">
                  {selectedSubmission.nama}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Skor {selectedSubmission.totalScore}/{selectedSubmission.maxScore}{' '}
                  · {selectedSubmission.predikat} ·{' '}
                  {selectedSubmission.violations.length} pelanggaran
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                aria-label="Tutup detail mahasiswa"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {aiEnabled && (
                <button
                  type="button"
                  disabled={regradingNim === selectedSubmission.nim}
                  onClick={() => handleRegradeWithAi(selectedSubmission.nim)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>
                    {regradingNim === selectedSubmission.nim
                      ? 'Mengevaluasi dengan AI...'
                      : 'Evaluasi Ulang via Gemini AI'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleResetStudent(selectedSubmission.nim)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Ujian Peserta Ini</span>
              </button>
            </div>

            {/* Violation Logs */}
            {selectedSubmission.violations.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-amber-900 mb-2">
                  Log Deteksi Aktivitas Anti-Kecurangan
                </h3>
                <ul className="space-y-1.5 text-xs text-amber-900">
                  {selectedSubmission.violations.map((v) => (
                    <li key={v.id} className="flex justify-between gap-3">
                      <span>{v.detail}</span>
                      <span className="font-mono whitespace-nowrap tabular-nums">
                        {new Date(v.timestamp).toLocaleTimeString('id-ID')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Evaluations */}
            <div className="space-y-4">
              {selectedSubmission.evaluations.map((ev, i) => (
                <div
                  key={ev.questionId}
                  className="border border-slate-200 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-semibold text-slate-900">
                      {i + 1}. [{ev.questionId}] {ev.tema}
                    </p>
                    <span className="font-mono text-sm font-bold text-emerald-800 tabular-nums shrink-0">
                      {ev.skorDiperoleh}/{ev.skorMaksimal}
                    </span>
                  </div>
                  <RichEssayPrompt text={ev.pertanyaan} />
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-800 whitespace-pre-wrap">
                    {ev.jawabanMahasiswa || '(Kosong)'}
                  </div>
                  <p className="text-xs text-slate-700">
                    <strong>Analisis Rubrik:</strong> {ev.umpanBalik}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Question Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="font-editorial text-xl font-semibold text-slate-900">
                Tambah Butir Soal Esai ke Bank Server
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddQuestion} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Tema Kajian
                  </label>
                  <select
                    value={newTema}
                    onChange={(e) => setNewTema(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {themes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Klaster Pengacakan (A–E)
                  </label>
                  <select
                    value={newCluster}
                    onChange={(e) =>
                      setNewCluster(e.target.value as ThemeCluster)
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="A">Klaster A (Konsep Dasar, Fitrah & Tujuan)</option>
                    <option value="B">Klaster B (Guru-Murid & Sikap-Pengetahuan-Keterampilan)</option>
                    <option value="C">Klaster C (Pendidikan Sepanjang Hayat & Penanggung Jawab)</option>
                    <option value="D">Klaster D (Kurikulum, Lingkungan & Metode Pembelajaran)</option>
                    <option value="E">Klaster E (Media-Evaluasi & Komparasi Dunia Islam)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Pertanyaan Esai (Min. 20 karakter)
                </label>
                <textarea
                  required
                  minLength={20}
                  rows={3}
                  value={newPertanyaan}
                  onChange={(e) => setNewPertanyaan(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  placeholder="Tuliskan rumusan pertanyaan analitis..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Kunci Jawaban Ideal (Min. 20 karakter)
                </label>
                <textarea
                  required
                  minLength={20}
                  rows={4}
                  value={newKunci}
                  onChange={(e) => setNewKunci(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  placeholder="Tuliskan referensi kunci jawaban akademik..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Level Taksonomi Bloom
                  </label>
                  <input
                    type="text"
                    value={newBloom}
                    onChange={(e) => setNewBloom(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    CPMK Terkait
                  </label>
                  <input
                    type="text"
                    value={newCpmk}
                    onChange={(e) => setNewCpmk(e.target.value)}
                    placeholder="Opsional..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingQuestion}
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                >
                  {savingQuestion ? 'Menyimpan...' : 'Simpan ke Bank Soal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
