import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  Camera,
  CameraOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  Maximize2,
  ScanEye,
  Send,
  ShieldAlert,
} from 'lucide-react';
import {
  ClassRoom,
  CourseInfo,
  StudentQuestionView,
  StudentSubmission,
  ViolationLog,
  ViolationType,
} from '../types/cbt';
import { RichEssayPrompt } from './RichEssayPrompt';

interface ExamLockdownViewProps {
  token: string;
  student: { nama: string; nim: string; kelas: ClassRoom };
  course: CourseInfo;
  questions: StudentQuestionView[];
  initialAnswers: Record<string, string>;
  initialViolations: ViolationLog[];
  expiresAt: string;
  onExamSubmitted: (submission: StudentSubmission, aiNotice?: string) => void;
}

function formatCountdown(seconds: number): string {
  const s = Math.max(0, seconds);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const ExamLockdownView: React.FC<ExamLockdownViewProps> = ({
  token,
  student,
  course,
  questions,
  initialAnswers,
  initialViolations,
  expiresAt,
  onExamSubmitted,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers);
  const [violations, setViolations] = useState<ViolationLog[]>(initialViolations);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
  );
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lockMessage, setLockMessage] = useState<string | null>(null);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Webcam AI Proctoring (Phone / Screen-Photographing Detection)
  const [cameraStatus, setCameraStatus] = useState<
    'requesting' | 'active' | 'denied' | 'unavailable' | 'ai_unavailable'
  >('requesting');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanningFrame, setScanningFrame] = useState(false);
  const [lastScanText, setLastScanText] = useState<string | null>(null);

  const isSubmittingRef = useRef(false);
  const unmountingRef = useRef(false);
  const lastViolationTsRef = useRef(0);
  const wasFullscreenRef = useRef(Boolean(document.fullscreenElement));
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const lockMessageRef = useRef(lockMessage);
  lockMessageRef.current = lockMessage;
  const confirmSubmitRef = useRef(confirmSubmitOpen);
  confirmSubmitRef.current = confirmSubmitOpen;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const proctorBusyRef = useRef(false);
  const proctorGraceUntilRef = useRef(0);
  const initialScanTimerRef = useRef<number | null>(null);
  const cameraPermissionPendingRef = useRef(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const currentQuestion = questions[currentIndex];

  const requestFullscreenSafe = useCallback(async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        wasFullscreenRef.current = true;
      }
    } catch {
      // Some embedded preview contexts disallow programmatic fullscreen after initial gesture;
      // focus/visibility/shortcut lockdown remains active.
    }
  }, []);

  const handleFinalSubmit = useCallback(
    async (reason: string | null = null) => {
      if (isSubmittingRef.current) return;
      isSubmittingRef.current = true;
      setSubmitting(true);
      setSubmitError(null);

      try {
        const res = await fetch('/api/exam/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            answers: answersRef.current,
            reason,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          isSubmittingRef.current = false;
          setSubmitting(false);
          setSubmitError(data.error || 'Gagal mengumpulkan jawaban ujian.');
          return;
        }
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => undefined);
        }
        stopCamera();
        onExamSubmitted(data.submission, data.aiNotice);
      } catch {
        isSubmittingRef.current = false;
        setSubmitting(false);
        setSubmitError(
          'Koneksi terganggu saat mengirim jawaban. Klik Kumpulkan Ulang.'
        );
      }
    },
    [onExamSubmitted, stopCamera, token]
  );

  const reportViolation = useCallback(
    async (type: ViolationType, detail: string) => {
      if (isSubmittingRef.current) return;
      const now = Date.now();
      // Debounce rapid simultaneous events (e.g. blur + visibilitychange)
      if (now - lastViolationTsRef.current < 900) return;
      lastViolationTsRef.current = now;

      setLockMessage(detail);

      try {
        const res = await fetch('/api/exam/violation', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ type, detail }),
        });
        const data = await res.json();
        if (data.latestViolation) {
          setViolations((prev) => [...prev, data.latestViolation]);
        }
        if (data.autoSubmitted && data.submission) {
          isSubmittingRef.current = true;
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => undefined);
          }
          stopCamera();
          onExamSubmitted(data.submission, data.aiNotice);
        }
      } catch {
        // Keep local warning lock even if network blip occurs
      }
    },
    [onExamSubmitted, stopCamera, token]
  );

  const captureAndInspectFrame = useCallback(
    async (manual = false) => {
      if (
        proctorBusyRef.current ||
        isSubmittingRef.current ||
        (!manual &&
          (lockMessageRef.current ||
            confirmSubmitRef.current ||
            Date.now() < proctorGraceUntilRef.current))
      ) {
        return;
      }

      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0) {
        return;
      }

      let canvas = canvasRef.current;
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvasRef.current = canvas;
      }

      const targetWidth = 640;
      const aspect = video.videoHeight / video.videoWidth || 0.75;
      canvas.width = targetWidth;
      canvas.height = Math.round(targetWidth * aspect);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.78);

      proctorBusyRef.current = true;
      setScanningFrame(true);

      try {
        const res = await fetch('/api/exam/proctor-frame', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ imageBase64: dataUrl, manual }),
        });
        const data = await res.json();

        if (res.status === 503) {
          setCameraStatus('ai_unavailable');
          setCameraError(
            data.error || 'Deteksi kamera AI belum aktif di server.'
          );
          return;
        }

        if (!res.ok) {
          setLastScanText(data.error || 'Gagal memeriksa frame kamera.');
          return;
        }

        if (data.skipped) return;

        const timeStr = new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });

        if (data.violationTriggered) {
          setLastScanText(
            `${timeStr} · ${data.scanLabel || 'Pelanggaran kamera terdeteksi'}`
          );
          if (data.latestViolation) {
            setViolations((prev) => [...prev, data.latestViolation]);
          }
          if (data.autoSubmitted && data.submission) {
            isSubmittingRef.current = true;
            if (document.fullscreenElement && document.exitFullscreen) {
              document.exitFullscreen().catch(() => undefined);
            }
            stopCamera();
            onExamSubmitted(data.submission, data.aiNotice);
            return;
          }

          if (data.violationType === 'phone_camera_detected') {
            setLockMessage(
              `Terdeteksi penggunaan Handphone (HP) / kamera mengarah ke layar laptop: ${data.reason}`
            );
          } else if (data.violationType === 'multiple_people_detected') {
            setLockMessage(
              `Terdeteksi lebih dari 1 orang pada kamera ujian (${data.personCount ?? 2} orang): ${data.reason}`
            );
          } else if (data.violationType === 'webcam_blocked') {
            setLockMessage(
              `Kamera pengawas tertutup atau terhalang: ${data.reason}`
            );
          } else if (data.violationType === 'participant_absent') {
            setLockMessage(
              `Peserta meninggalkan layar kamera ujian: ${data.reason}`
            );
          } else {
            setLockMessage(data.latestViolation?.detail || data.reason);
          }
        } else {
          setLastScanText(
            `${timeStr} · ${data.scanLabel || 'Aman (1 peserta terpantau)'}`
          );
        }
      } catch {
        setLastScanText('Gagal menghubungi layanan deteksi kamera.');
      } finally {
        proctorBusyRef.current = false;
        setScanningFrame(false);
      }
    },
    [onExamSubmitted, stopCamera, token]
  );

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('unavailable');
      setCameraError('Peramban tidak mendukung akses kamera.');
      return;
    }

    setCameraStatus('requesting');
    setCameraError(null);

    try {
      stopCamera();
      cameraPermissionPendingRef.current = true;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      cameraPermissionPendingRef.current = false;

      if (unmountingRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          // autoPlay fallback handled by browser
        }
      }
      setCameraStatus('active');

      if (initialScanTimerRef.current) {
        window.clearTimeout(initialScanTimerRef.current);
      }
      initialScanTimerRef.current = window.setTimeout(() => {
        captureAndInspectFrame(false);
      }, 2200);

      const [videoTrack] = stream.getVideoTracks();
      if (videoTrack) {
        videoTrack.onended = () => {
          if (!isSubmittingRef.current && !unmountingRef.current) {
            setCameraStatus('denied');
            setCameraError('Kamera dimatikan saat ujian berlangsung.');
            reportViolation(
              'webcam_blocked',
              'Kamera pengawas dimatikan atau terputus saat ujian berlangsung.'
            );
          }
        };
      }
    } catch (err) {
      cameraPermissionPendingRef.current = false;
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setCameraStatus('denied');
        setCameraError(
          'Izin kamera ditolak. Aktifkan kamera untuk pengawasan anti-kecurangan.'
        );
        reportViolation(
          'webcam_blocked',
          'Izin kamera pengawas ditolak saat ujian berlangsung.'
        );
      } else {
        setCameraStatus('unavailable');
        setCameraError('Kamera tidak ditemukan atau sedang digunakan aplikasi lain.');
      }
    }
  }, [captureAndInspectFrame, reportViolation, stopCamera]);

  // Initialize webcam proctoring and periodic AI detection scan (every 4s)
  useEffect(() => {
    unmountingRef.current = false;
    startCamera();

    const intervalId = window.setInterval(() => {
      captureAndInspectFrame(false);
    }, 4000);

    return () => {
      unmountingRef.current = true;
      window.clearInterval(intervalId);
      if (initialScanTimerRef.current) {
        window.clearTimeout(initialScanTimerRef.current);
      }
      stopCamera();
    };
  }, [captureAndInspectFrame, startCamera, stopCamera]);

  // Server-anchored countdown timer
  useEffect(() => {
    const interval = window.setInterval(() => {
      const secs = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)
      );
      setRemainingSeconds(secs);
      if (secs <= 0 && !isSubmittingRef.current) {
        window.clearInterval(interval);
        handleFinalSubmit('Waktu ujian telah berakhir.');
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [expiresAt, handleFinalSubmit]);

  // Browser Anti-Cheat Detectors
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        reportViolation(
          'tab_switch',
          'Terdeteksi berpindah tab atau meminimalkan peramban selama ujian berlangsung.'
        );
      }
    };

    const onWindowBlur = () => {
      if (
        document.visibilityState === 'visible' &&
        !cameraPermissionPendingRef.current
      ) {
        reportViolation(
          'window_blur',
          'Fokus jendela ujian hilang (membuka aplikasi atau jendela lain).'
        );
      }
    };

    const onFullscreenChange = () => {
      if (document.fullscreenElement) {
        wasFullscreenRef.current = true;
      } else if (
        wasFullscreenRef.current &&
        !isSubmittingRef.current &&
        !cameraPermissionPendingRef.current
      ) {
        reportViolation(
          'fullscreen_exit',
          'Anda keluar dari mode layar penuh (Fullscreen) sebelum ujian selesai.'
        );
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      const blockedCombo =
        (ctrlOrMeta && ['c', 'v', 'x', 'p', 's', 'u'].includes(key)) ||
        (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        e.key === 'F12' ||
        e.key === 'PrintScreen';

      if (blockedCombo) {
        e.preventDefault();
        e.stopPropagation();
        reportViolation(
          'blocked_shortcut',
          `Pintasan keyboard terlarang terdeteksi (${e.key.toUpperCase()}).`
        );
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      reportViolation(
        'context_menu',
        'Klik kanan dinonaktifkan selama ujian berlangsung.'
      );
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isSubmittingRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [reportViolation]);

  // Debounced auto-save draft to server
  const draftTimeoutRef = useRef<number | null>(null);
  const handleAnswerChange = (questionId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: val }));
    setSaveStatus('saving');

    if (draftTimeoutRef.current) {
      window.clearTimeout(draftTimeoutRef.current);
    }
    draftTimeoutRef.current = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/exam/save-draft', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ questionId, answer: val }),
        });
        if (res.ok) {
          setSaveStatus('saved');
        }
      } catch {
        setSaveStatus('idle');
      }
    }, 650);
  };

  const answeredCount = questions.filter(
    (q) => (answers[q.id] ?? '').trim().length >= 10
  ).length;
  const isTimeCritical = remainingSeconds <= 300;

  return (
    <div className="min-h-screen bg-[#063526] flex flex-col">
      {/* Focused Lockdown Header (No external menus or tabs allowed) */}
      <header className="sticky top-0 z-30 bg-[#042217] text-white border-b border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Mode Ujian Terkunci · {course.nama}
              </span>
            </div>
            <p className="text-xs text-slate-300 truncate mt-0.5">
              {student.nama} · <span className="font-mono">{student.nim}</span> · Kelas {student.kelas}
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Integrity violation counter */}
            <div
              className={`hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md border ${
                violations.length > 0
                  ? 'bg-amber-950/70 border-amber-600/60 text-amber-200'
                  : 'bg-slate-800 border-slate-700 text-slate-200'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono tabular-nums">
                Pelanggaran: {violations.length}/{course.maksPelanggaran}
              </span>
            </div>

            {/* Countdown timer */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md border font-mono text-sm font-semibold tabular-nums ${
                isTimeCritical
                  ? 'bg-red-950 border-red-500 text-red-200'
                  : 'bg-slate-800 border-slate-700 text-white'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{formatCountdown(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(true)}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kumpulkan</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Exam Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: Question Prompt + Protected Essay Editor */}
          <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {currentQuestion && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="text-xs text-slate-500">
                    <span className="font-mono font-semibold text-emerald-800">
                      Soal {currentIndex + 1} dari {questions.length}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{currentQuestion.tema}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {saveStatus === 'saving'
                      ? 'Menyimpan draf...'
                      : saveStatus === 'saved'
                        ? 'Draf tersimpan di server'
                        : 'Simpan otomatis aktif'}
                  </div>
                </div>

                {/* Protected Essay Prompt */}
                <div
                  className="mt-5 exam-protected-text"
                  onCopy={(e) => e.preventDefault()}
                  onCut={(e) => e.preventDefault()}
                >
                  <RichEssayPrompt text={currentQuestion.pertanyaan} />
                </div>

                {/* Essay Answer Textarea */}
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor={`answer-${currentQuestion.id}`}
                      className="text-sm font-semibold text-slate-800"
                    >
                      Lembar Jawaban Esai Anda
                    </label>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {countWords(answers[currentQuestion.id] ?? '')} kata
                    </span>
                  </div>
                  <textarea
                    id={`answer-${currentQuestion.id}`}
                    rows={12}
                    value={answers[currentQuestion.id] ?? ''}
                    onChange={(e) =>
                      handleAnswerChange(currentQuestion.id, e.target.value)
                    }
                    onPaste={(e) => {
                      e.preventDefault();
                      reportViolation(
                        'paste_attempt',
                        'Menempel teks (Paste) dari luar lembar ujian dilarang.'
                      );
                    }}
                    onCopy={(e) => e.preventDefault()}
                    placeholder="Tuliskan analisis ilmiah Anda secara sistematis, sertakan landasan konsep Pendidikan Islam dan implikasi praktisnya di Madrasah Ibtidaiyah (PGMI)..."
                    className="w-full p-4 text-sm sm:text-base leading-relaxed bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 focus:bg-white transition-colors resize-y"
                  />
                </div>

                {/* Navigation Controls */}
                <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Soal Sebelumnya</span>
                  </button>

                  {currentIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIndex((i) =>
                          Math.min(questions.length - 1, i + 1)
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Soal Berikutnya</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmSubmitOpen(true)}
                      className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Selesai & Kumpulkan Ujian</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </section>

          {/* Right 4 cols: Question Navigator, Rubric Criteria & Lockdown Status */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Navigasi Paket Soal
                </h3>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {answeredCount}/{questions.length} terisi
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {questions.map((q, idx) => {
                  const hasText = (answers[q.id] ?? '').trim().length >= 10;
                  const active = idx === currentIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-11 rounded-lg font-mono text-sm font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-800 text-white border-emerald-800'
                          : hasText
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                Paket soal diacak secara sistematis khusus untuk NIM{' '}
                <span className="font-mono font-semibold text-slate-700">
                  {student.nim}
                </span>
                .
              </p>
            </div>

            {currentQuestion && (
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                  Aspek Rubrik Soal Ini ({currentQuestion.rubrik.reduce((acc, r) => acc + r.bobotMaksimal, 0)} Poin)
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-700">
                  {currentQuestion.rubrik.map((r, rIdx) => (
                    <li
                      key={r.id}
                      className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 last:border-none last:pb-0"
                    >
                      <span>
                        {rIdx + 1}. {r.aspek}
                      </span>
                      <span className="font-mono font-semibold text-emerald-800 whitespace-nowrap tabular-nums">
                        {r.bobotMaksimal} pt
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Kamera Pengawas AI
                </h3>
                {cameraStatus === 'active' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Aktif</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                    <CameraOff className="w-3.5 h-3.5" />
                    <span>Nonaktif</span>
                  </span>
                )}
              </div>

              <div className="relative rounded-lg overflow-hidden bg-slate-900 aspect-video border border-slate-200">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover -scale-x-100 ${
                    cameraStatus === 'active' ? 'block' : 'hidden'
                  }`}
                />
                {cameraStatus !== 'active' && (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-xs text-slate-300 gap-2">
                    <CameraOff className="w-6 h-6 text-slate-400" />
                    <span>
                      {cameraError || 'Meminta akses kamera pengawas...'}
                    </span>
                    {(cameraStatus === 'denied' ||
                      cameraStatus === 'unavailable') && (
                      <button
                        type="button"
                        onClick={startCamera}
                        className="mt-1 px-3 py-1.5 text-xs font-semibold text-emerald-950 bg-white hover:bg-emerald-50 rounded-md cursor-pointer"
                      >
                        Aktifkan Kamera
                      </button>
                    )}
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Memantau pemotretan dengan HP, kehadiran peserta di depan kamera,
                dan jumlah orang di layar (maks. 1 orang).
              </p>

              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="truncate">
                  {scanningFrame
                    ? 'Memindai kamera...'
                    : lastScanText || 'Pemindaian otomatis tiap 4 detik'}
                </span>
                {cameraStatus === 'active' && (
                  <button
                    type="button"
                    disabled={scanningFrame}
                    onClick={() => captureAndInspectFrame(true)}
                    className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ScanEye className="w-3.5 h-3.5" />
                    <span>Pindai</span>
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Monitor Pengawas Peramban
                </h3>
                <button
                  type="button"
                  onClick={requestFullscreenSafe}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:underline cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Layar Penuh</span>
                </button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Status kunci aktif. Pelanggaran tercatat:{' '}
                <strong className="font-mono tabular-nums">
                  {violations.length} / {course.maksPelanggaran}
                </strong>
                .
              </p>
              {violations.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 max-h-36 overflow-y-auto">
                  {violations.slice(-3).map((v) => (
                    <div
                      key={v.id}
                      className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded p-2"
                    >
                      {v.detail}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Anti-Cheat Lockdown Modal Overlay */}
      {lockMessage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-lg w-full bg-white border border-red-300 rounded-xl p-6 sm:p-8 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-red-100 text-red-700 flex items-center justify-center mb-4">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-slate-900">
              Peringatan Sistem Kunci Layar
            </h2>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {lockMessage}
            </p>
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 font-mono tabular-nums">
              Pelanggaran Tercatat: {violations.length} dari{' '}
              {course.maksPelanggaran} batas maksimal
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Aktivitas ini terekam pada laporan dosen pengampu. Kembali ke mode
              layar penuh untuk membuka kembali lembar jawaban.
            </p>
            <button
              type="button"
              onClick={async () => {
                await requestFullscreenSafe();
                proctorGraceUntilRef.current = Date.now() + 2500;
                setLockMessage(null);
              }}
              className="mt-6 w-full py-3 px-4 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
            >
              Kembali ke Layar Penuh & Lanjutkan Ujian
            </button>
          </div>
        </div>
      )}

      {/* Submission Confirmation Modal */}
      {confirmSubmitOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
            <h2 className="font-editorial text-xl font-semibold text-slate-900">
              Konfirmasi Pengumpulan Ujian
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Anda telah mengisi{' '}
              <strong className="font-mono tabular-nums">
                {answeredCount} dari {questions.length}
              </strong>{' '}
              soal esai. Setelah dikumpulkan, jawaban akan langsung dianalisis
              dan diberi skor otomatis berdasarkan rubrik penilaian.
            </p>

            {submitError && (
              <div className="mt-4 p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
                {submitError}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmSubmitOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Periksa Ulang
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleFinalSubmit(null)}
                className="px-5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'Menilai Jawaban...' : 'Ya, Kumpulkan Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
