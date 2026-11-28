import React from 'react';
import { ClassRoom } from '../types/cbt';

export type AppRoute = 'student' | 'ketentuan' | 'themes' | 'rubric' | 'lecturer';

interface HeaderBarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  studentName?: string | null;
  studentNim?: string | null;
  studentKelas?: ClassRoom | null;
  isTrialStudent?: boolean;
  lecturerSignedIn?: boolean;
  onLogoutStudent?: () => void;
  onLogoutLecturer?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeRoute,
  onNavigate,
  studentName,
  studentNim,
  studentKelas,
  isTrialStudent = false,
  lecturerSignedIn,
  onLogoutStudent,
  onLogoutLecturer,
}) => {
  const allNavItems: Array<{ id: AppRoute; label: string }> = [
    { id: 'student', label: 'Portal Ujian' },
    { id: 'ketentuan', label: 'Ketentuan' },
    { id: 'themes', label: 'Kisi-Kisi Tema' },
    { id: 'rubric', label: 'Rubrik Nilai' },
    { id: 'lecturer', label: 'Panel Dosen' },
  ];

  const navItems = isTrialStudent
    ? allNavItems.filter((item) => item.id === 'student')
    : allNavItems;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-emerald-900/20 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[64px] py-1.5 flex items-center justify-between gap-6">
        {/* Zone 1: UINSA GOES GLOBAL logo + larger FTIK UINSA CBT title */}
        <button
          type="button"
          onClick={() => onNavigate('student')}
          className="flex items-center gap-3 sm:gap-4 shrink-0 group cursor-pointer text-left"
        >
          <img
            src="/assets/aistudio/image_d1b42ef6.png"
            alt="Logo UIN Sunan Ampel Surabaya — UINSA GOES GLOBAL"
            className="h-10 sm:h-12 w-auto object-contain shrink-0"
          />
          <span
            className="hidden sm:inline-block h-8 w-px bg-slate-200 shrink-0"
            aria-hidden="true"
          />
          <span className="font-editorial text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-emerald-950 whitespace-nowrap group-hover:text-emerald-800 transition-colors">
            FTIK UINSA CBT
          </span>
        </button>

        {/* Zone 2: Single-line text navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                  isActive
                    ? 'text-emerald-800 border-emerald-700 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-4 shrink-0">
          {activeRoute === 'lecturer' && lecturerSignedIn ? (
            <button
              type="button"
              onClick={onLogoutLecturer}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Keluar Dosen
            </button>
          ) : studentName && studentNim ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-xs text-slate-600 whitespace-nowrap truncate max-w-[260px]">
                {studentName} · <span className="font-mono">{studentNim}</span>
                {studentKelas ? ` · Kelas ${studentKelas}` : ''}
              </span>
              <button
                type="button"
                onClick={onLogoutStudent}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Keluar
              </button>
            </div>
          ) : activeRoute === 'lecturer' ? (
            <button
              type="button"
              onClick={() => onNavigate('student')}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Masuk Mahasiswa
            </button>
          ) : null}
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Navigasi seluler"
        className="lg:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-slate-600"
      >
        {navItems.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-emerald-800 font-semibold' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
