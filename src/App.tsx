import { useState } from 'react';
import { CourseSelectionView } from './components/CourseSelectionView';
import { ExamLockdownView } from './components/ExamLockdownView';
import { ExamProvisionsView } from './components/ExamProvisionsView';
import { AppRoute, HeaderBar } from './components/HeaderBar';
import { LecturerDashboardView } from './components/LecturerDashboardView';
import { StudentLoginView } from './components/StudentLoginView';
import { StudentResultView } from './components/StudentResultView';
import { ThemesAndRubricView } from './components/ThemesAndRubricView';
import {
  ClassRoom,
  CourseInfo,
  StudentQuestionView,
  StudentSubmission,
  ViolationLog,
} from './types/cbt';

interface ActiveExamState {
  course: CourseInfo;
  questions: StudentQuestionView[];
  answers: Record<string, string>;
  violations: ViolationLog[];
  expiresAt: string;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('student');

  // In-memory Bearer tokens (never persisted in localStorage/sessionStorage)
  const [studentToken, setStudentToken] = useState<string | null>(null);
  const [student, setStudent] = useState<{
    nama: string;
    nim: string;
    kelas: ClassRoom;
    isTrialAccount?: boolean;
  } | null>(null);
  const [course, setCourse] = useState<CourseInfo | null>(null);
  const [examStatus, setExamStatus] = useState<
    'not_started' | 'in_progress' | 'submitted'
  >('not_started');

  const [activeExam, setActiveExam] = useState<ActiveExamState | null>(null);
  const [submission, setSubmission] = useState<StudentSubmission | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [startingExam, setStartingExam] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const [lecturerToken, setLecturerToken] = useState<string | null>(null);

  const isTrialStudent = Boolean(student?.isTrialAccount);

  const handleNavigate = (nextRoute: AppRoute) => {
    if (isTrialStudent && nextRoute !== 'student') {
      setRoute('student');
      return;
    }
    setRoute(nextRoute);
  };

  const handleStudentLogin = (payload: {
    token: string;
    student: {
      nama: string;
      nim: string;
      kelas: ClassRoom;
      isTrialAccount?: boolean;
    };
    course?: CourseInfo;
    examStatus: 'not_started' | 'in_progress' | 'submitted';
    submission: unknown;
  }) => {
    setStudentToken(payload.token);
    setStudent(payload.student);
    if (payload.student.isTrialAccount) {
      setLecturerToken(null);
    }
    if (payload.course) {
      setCourse(payload.course);
    }
    setExamStatus(payload.examStatus);
    setSubmission((payload.submission as StudentSubmission) ?? null);
    setActiveExam(null);
    setStartError(null);
    setAiNotice(null);
    setRoute('student');
  };

  const handleLogoutStudent = () => {
    setStudentToken(null);
    setStudent(null);
    setCourse(null);
    setExamStatus('not_started');
    setActiveExam(null);
    setSubmission(null);
    setAiNotice(null);
    setStartError(null);
  };

  const handleRetakeTestAccount = async () => {
    if (!studentToken || student?.nim !== '1234567890') return;
    try {
      const res = await fetch('/api/student/reset-test-account', {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      if (res.ok) {
        setSubmission(null);
        setActiveExam(null);
        setAiNotice(null);
        setExamStatus('not_started');
      }
    } catch {
      // ignore transient network errors
    }
  };

  const handleStartExam = async () => {
    if (!studentToken || !course) return;
    if (isTrialStudent) {
      setStartError(
        'Akun uji coba hanya untuk simulasi masuk portal dan pilihan kuliah, tidak dapat melanjutkan Mulai Ujian.'
      );
      return;
    }
    setStartingExam(true);
    setStartError(null);

    // Request Fullscreen immediately inside the user click gesture
    try {
      if (
        !document.fullscreenElement &&
        document.documentElement.requestFullscreen
      ) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Proceed cleanly even if preview container restricts fullscreen API
    }

    try {
      const res = await fetch('/api/exam/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({ courseCode: course.kode }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStartError(data.error || 'Gagal memulai sesi ujian.');
        return;
      }

      if (data.alreadySubmitted && data.submission) {
        setSubmission(data.submission);
        setAiNotice(data.aiNotice ?? null);
        setExamStatus('submitted');
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => undefined);
        }
        return;
      }

      setActiveExam({
        course: data.course,
        questions: data.questions,
        answers: data.session.answers ?? {},
        violations: data.session.violations ?? [],
        expiresAt: data.session.expiresAt,
      });
      setExamStatus('in_progress');
    } catch {
      setStartError('Gagal terhubung ke server ujian. Coba ulangi kembali.');
    } finally {
      setStartingExam(false);
    }
  };

  // During active lockdown exam, render ONLY the distraction-free ExamLockdownView
  if (activeExam && studentToken && student) {
    return (
      <ExamLockdownView
        token={studentToken}
        student={student}
        course={activeExam.course}
        questions={activeExam.questions}
        initialAnswers={activeExam.answers}
        initialViolations={activeExam.violations}
        expiresAt={activeExam.expiresAt}
        onExamSubmitted={(sub, notice) => {
          setActiveExam(null);
          setSubmission(sub);
          setAiNotice(notice ?? null);
          setExamStatus('submitted');
        }}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#063526]">
      <HeaderBar
        activeRoute={isTrialStudent ? 'student' : route}
        onNavigate={handleNavigate}
        studentName={student?.nama}
        studentNim={student?.nim}
        studentKelas={student?.kelas}
        isTrialStudent={isTrialStudent}
        lecturerSignedIn={Boolean(lecturerToken)}
        onLogoutStudent={handleLogoutStudent}
        onLogoutLecturer={() => setLecturerToken(null)}
      />

      <div className="flex-1 flex flex-col">
        {!isTrialStudent && route === 'ketentuan' && (
          <ExamProvisionsView onGoToStudent={() => handleNavigate('student')} />
        )}

        {!isTrialStudent && route === 'themes' && (
          <ThemesAndRubricView
            mode="themes"
            onGoToStudent={() => handleNavigate('student')}
          />
        )}

        {!isTrialStudent && route === 'rubric' && (
          <ThemesAndRubricView
            mode="rubric"
            onGoToStudent={() => handleNavigate('student')}
          />
        )}

        {!isTrialStudent && route === 'lecturer' && (
          <LecturerDashboardView
            lecturerToken={lecturerToken}
            onLoginSuccess={(token) => setLecturerToken(token)}
          />
        )}

        {(isTrialStudent || route === 'student') && (
          <>
            {!studentToken || !student ? (
              <StudentLoginView onLoginSuccess={handleStudentLogin} />
            ) : submission ? (
              <StudentResultView
                submission={submission}
                aiNotice={aiNotice}
                onExit={handleLogoutStudent}
                onRetakeTestAccount={
                  student.nim === '1234567890'
                    ? handleRetakeTestAccount
                    : undefined
                }
              />
            ) : course ? (
              <CourseSelectionView
                student={student}
                course={course}
                examStatus={examStatus}
                onStartExam={handleStartExam}
                starting={startingExam}
                error={startError}
              />
            ) : (
              <StudentLoginView onLoginSuccess={handleStudentLogin} />
            )}
          </>
        )}
      </div>

      <footer className="border-t border-emerald-900 bg-[#042419] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col lg:flex-row items-center justify-between gap-1.5 lg:gap-4 text-xs text-emerald-100/80 text-center lg:text-left">
          <span>
            Fakultas Tarbiyah dan Keguruan · UIN Sunan Ampel Surabaya · Prodi S1
            PGMI · Mata Kuliah Ilmu Pendidikan Islam
          </span>
          <span className="text-emerald-100/90">
            Dosen Pengampu: Dr. H. Taufik Siraj, S.Ag.. Pd. I. Email:{' '}
            <a
              href="mailto:taufiksiraj@uinsa.ac.id"
              className="underline decoration-emerald-400/50 hover:text-white transition-colors"
            >
              taufiksiraj@uinsa.ac.id
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
