import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  evaluateWithDeterministicRubric,
  evaluateWithGeminiRubric,
} from './server/grading.js';
import { analyzeWebcamFrameForProctoring } from './server/proctoring.js';
import {
  ALL_THEMES,
  COURSE_INFO,
  selectSystematicQuestionsForStudent,
} from './server/questionBank.js';
import {
  getAllQuestions,
  hashPasscode,
  readStore,
  verifyPasscode,
  writeStore,
} from './server/storage.js';
import {
  findRegisteredStudent,
  isTrialStudentNim,
  isValidClassRoom,
} from './server/studentRoster.js';
import {
  ActiveExamSession,
  ClassRoom,
  EssayQuestion,
  StudentQuestionView,
  StudentSubmission,
  ViolationLog,
  ViolationType,
} from './src/types/cbt.js';

dotenv.config();

const PORT = Number(process.env.PORT ?? 3000);
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const ALLOWED_ADMIN_EMAILS = new Set([
  'taufiksiraj@uinsa.ac.id',
  'taufiksiraj@gmail.com',
]);

function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function isAllowedAdminEmail(raw: unknown): boolean {
  const email = normalizeEmail(raw);
  return Boolean(email && ALLOWED_ADMIN_EMAILS.has(email));
}

interface TokenPayload {
  role: 'student' | 'lecturer';
  nim?: string;
  nama?: string;
  kelas?: ClassRoom;
  email?: string;
  isTrialAccount?: boolean;
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as TokenPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  auth?: TokenPayload;
}

function requireAuth(role: 'student' | 'lecturer') {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Sesi tidak valid atau telah berakhir.' });
      return;
    }
    const token = header.slice('Bearer '.length).trim();
    const payload = verifyToken(token);
    if (!payload || payload.role !== role) {
      res.status(401).json({ error: 'Akses ditolak. Silakan masuk ulang.' });
      return;
    }
    if (role === 'lecturer' && !isAllowedAdminEmail(payload.email)) {
      res.status(403).json({
        error: 'Akses ditolak. Email tidak memiliki otoritas admin Panel Dosen.',
      });
      return;
    }
    req.auth = payload;
    next();
  };
}

function toStudentQuestionView(q: EssayQuestion): StudentQuestionView {
  return {
    id: q.id,
    cluster: q.cluster,
    tema: q.tema,
    pertanyaan: q.pertanyaan,
    rubrik: q.rubrik.map((r) => ({
      id: r.id,
      aspek: r.aspek,
      bobotMaksimal: r.bobotMaksimal,
    })),
  };
}

function hasValidGeminiKey(): boolean {
  const key = (process.env.GEMINI_API_KEY ?? '').trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

async function gradeSubmission(
  questions: EssayQuestion[],
  answers: Record<string, string>
): Promise<{
  evaluations: StudentSubmission['evaluations'];
  totalScore: number;
  maxScore: number;
  predikat: string;
  gradingMethod: 'ai_rubric' | 'deterministic_rubric';
  gradingSummary: string;
  aiNotice?: string;
}> {
  if (hasValidGeminiKey()) {
    try {
      const aiResult = await evaluateWithGeminiRubric(questions, answers);
      return {
        ...aiResult,
        gradingMethod: 'ai_rubric',
      };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal menghubungi layanan AI.';
      const fallback = evaluateWithDeterministicRubric(questions, answers);
      return {
        ...fallback,
        gradingMethod: 'deterministic_rubric',
        aiNotice: `Penilaian AI tidak tersedia sementara (${msg}); skor dihitung dengan mesin rubrik kata kunci deterministik.`,
      };
    }
  }

  const deterministic = evaluateWithDeterministicRubric(questions, answers);
  return {
    ...deterministic,
    gradingMethod: 'deterministic_rubric',
  };
}

async function finalizeSessionSubmission(
  session: ActiveExamSession,
  reason: string | null
): Promise<{ submission: StudentSubmission; aiNotice?: string }> {
  const allQuestions = getAllQuestions();
  const questionMap = new Map(allQuestions.map((q) => [q.id, q]));
  const orderedQuestions = session.questionIds
    .map((id) => questionMap.get(id))
    .filter((q): q is EssayQuestion => Boolean(q));

  const graded = await gradeSubmission(orderedQuestions, session.answers);
  const now = new Date();
  const startedMs = new Date(session.startedAt).getTime();
  const durationUsedSeconds = Math.max(
    1,
    Math.min(
      COURSE_INFO.durasiMenit * 60,
      Math.floor((now.getTime() - startedMs) / 1000)
    )
  );

  const submission: StudentSubmission = {
    nim: session.nim,
    nama: session.nama,
    kelas: session.kelas,
    courseCode: session.courseCode,
    startedAt: session.startedAt,
    submittedAt: now.toISOString(),
    durationUsedSeconds,
    autoSubmittedReason: reason,
    questionIds: session.questionIds,
    answers: session.answers,
    violations: session.violations,
    totalScore: graded.totalScore,
    maxScore: graded.maxScore,
    predikat: graded.predikat,
    gradingMethod: graded.gradingMethod,
    gradingSummary: graded.gradingSummary,
    evaluations: graded.evaluations,
  };

  const store = readStore();
  store.submissions[session.nim] = submission;
  if (store.sessions[session.nim]) {
    store.sessions[session.nim].status = 'submitted';
  }
  writeStore(store);

  return { submission, aiNotice: graded.aiNotice };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // =========================================================================
  // STUDENT ROUTES
  // =========================================================================
  app.post('/api/student/login', (req: Request, res: Response) => {
    const nama = typeof req.body?.nama === 'string' ? req.body.nama.trim() : '';
    const rawNim =
      typeof req.body?.nim === 'string' ? req.body.nim.trim().toUpperCase() : '';
    const rawKelas =
      typeof req.body?.kelas === 'string'
        ? req.body.kelas.trim().toUpperCase()
        : '';

    if (!isValidClassRoom(rawKelas)) {
      res.status(400).json({
        error: 'Silakan pilih kelas terlebih dahulu (Kelas A – D).',
      });
      return;
    }

    if (!nama || !rawNim) {
      res.status(400).json({
        error: 'Nama lengkap dan NIM wajib diisi.',
      });
      return;
    }

    let matched: {
      nim: string;
      nama: string;
      isTrialAccount?: boolean;
    } | null = null;
    try {
      matched = findRegisteredStudent(nama, rawNim);
    } catch {
      res.status(500).json({
        error: 'Gagal membaca daftar mahasiswa terdaftar.',
      });
      return;
    }

    if (!matched) {
      res.status(400).json({
        error: 'Maaf, NAMA dan NIM yang diinput tidak terdaftar',
      });
      return;
    }

    const MULTI_LOGIN_TEST_NIM = '1234567890';
    const isTrialAccount = Boolean(matched.isTrialAccount);
    const isTestAccount = matched.nim === MULTI_LOGIN_TEST_NIM || isTrialAccount;

    const store = readStore();
    const existingSubmission = isTrialAccount
      ? null
      : (store.submissions[matched.nim] ?? null);
    const activeSession = isTrialAccount
      ? null
      : (store.sessions[matched.nim] ?? null);
    const loginRecord = store.loginHistory[matched.nim];

    if (
      !isTestAccount &&
      ((loginRecord?.count ?? 0) >= 1 ||
        Boolean(existingSubmission) ||
        Boolean(activeSession))
    ) {
      res.status(409).json({
        error:
          'Akun mahasiswa ini sudah pernah digunakan untuk login (maksimal 1 kali login). Hubungi dosen pengampu apabila perlu reset akses.',
      });
      return;
    }

    store.loginHistory[matched.nim] = {
      count: (loginRecord?.count ?? 0) + 1,
      lastLoginAt: new Date().toISOString(),
    };
    writeStore(store);

    const token = signToken({
      role: 'student',
      nim: matched.nim,
      nama: matched.nama,
      kelas: rawKelas,
      isTrialAccount,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });

    res.json({
      token,
      student: {
        nama: matched.nama,
        nim: matched.nim,
        kelas: rawKelas,
        isTrialAccount,
      },
      course: COURSE_INFO,
      examStatus: existingSubmission
        ? 'submitted'
        : activeSession && activeSession.status === 'in_progress'
          ? 'in_progress'
          : 'not_started',
      submission: existingSubmission,
    });
  });

  app.post(
    '/api/student/reset-test-account',
    requireAuth('student'),
    (req: AuthedRequest, res: Response) => {
      const nim = req.auth?.nim ?? '';
      if (nim !== '1234567890') {
        res.status(403).json({
          error: 'Fitur uji ulang hanya tersedia untuk akun Tes (1234567890).',
        });
        return;
      }
      const store = readStore();
      delete store.submissions[nim];
      delete store.sessions[nim];
      writeStore(store);
      res.json({ reset: true });
    }
  );

  app.get(
    '/api/courses',
    requireAuth('student'),
    (req: AuthedRequest, res: Response) => {
      const nim = req.auth?.nim ?? '';
      const store = readStore();
      const submission = store.submissions[nim] ?? null;
      const activeSession = store.sessions[nim] ?? null;

      res.json({
        courses: [COURSE_INFO],
        examStatus: submission
          ? 'submitted'
          : activeSession && activeSession.status === 'in_progress'
            ? 'in_progress'
            : 'not_started',
        submission,
      });
    }
  );

  app.post(
    '/api/exam/start',
    requireAuth('student'),
    async (req: AuthedRequest, res: Response) => {
      const nim = req.auth?.nim ?? '';
      const nama = req.auth?.nama ?? '';
      const kelas = req.auth?.kelas ?? 'A';

      if (req.auth?.isTrialAccount || isTrialStudentNim(nim)) {
        res.status(403).json({
          error:
            'Akun uji coba hanya diperuntukkan untuk simulasi masuk portal mahasiswa dan pilihan kuliah, serta tidak dapat melanjutkan ke Mulai Ujian.',
        });
        return;
      }

      const courseCode =
        typeof req.body?.courseCode === 'string' ? req.body.courseCode : '';

      if (courseCode !== COURSE_INFO.kode) {
        res.status(400).json({ error: 'Mata kuliah tidak ditemukan.' });
        return;
      }

      const store = readStore();
      if (store.submissions[nim]) {
        res.json({
          alreadySubmitted: true,
          submission: store.submissions[nim],
        });
        return;
      }

      const allQuestions = getAllQuestions();
      const questionMap = new Map(allQuestions.map((q) => [q.id, q]));

      let session = store.sessions[nim];
      if (!session || session.status !== 'in_progress') {
        const selectedQuestions = selectSystematicQuestionsForStudent(
          nim,
          allQuestions
        );
        const now = new Date();
        const expiresAt = new Date(
          now.getTime() + COURSE_INFO.durasiMenit * 60 * 1000
        );

        session = {
          nim,
          nama,
          kelas,
          courseCode: COURSE_INFO.kode,
          startedAt: now.toISOString(),
          expiresAt: expiresAt.toISOString(),
          questionIds: selectedQuestions.map((q) => q.id),
          answers: {},
          violations: [],
          status: 'in_progress',
        };
        store.sessions[nim] = session;
        writeStore(store);
      } else {
        if (!session.kelas) {
          session.kelas = kelas;
          writeStore(store);
        }
        // Check if timer already expired while disconnected
        if (Date.now() >= new Date(session.expiresAt).getTime()) {
          const { submission, aiNotice } = await finalizeSessionSubmission(
            session,
            'Waktu ujian telah habis secara otomatis.'
          );
          res.json({
            alreadySubmitted: true,
            submission,
            aiNotice,
          });
          return;
        }
      }

      const questionsForStudent = session.questionIds
        .map((id) => questionMap.get(id))
        .filter((q): q is EssayQuestion => Boolean(q))
        .map(toStudentQuestionView);

      const remainingSeconds = Math.max(
        0,
        Math.floor(
          (new Date(session.expiresAt).getTime() - Date.now()) / 1000
        )
      );

      res.json({
        alreadySubmitted: false,
        course: COURSE_INFO,
        session: {
          nim: session.nim,
          nama: session.nama,
          kelas: session.kelas ?? kelas,
          startedAt: session.startedAt,
          expiresAt: session.expiresAt,
          remainingSeconds,
          answers: session.answers,
          violations: session.violations,
        },
        questions: questionsForStudent,
      });
    }
  );

  app.post(
    '/api/exam/save-draft',
    requireAuth('student'),
    (req: AuthedRequest, res: Response) => {
      const nim = req.auth?.nim ?? '';
      if (req.auth?.isTrialAccount || isTrialStudentNim(nim)) {
        res.status(403).json({ error: 'Akun uji coba tidak dapat mengikuti ujian.' });
        return;
      }
      const questionId =
        typeof req.body?.questionId === 'string' ? req.body.questionId : '';
      const answer =
        typeof req.body?.answer === 'string' ? req.body.answer.slice(0, 12000) : '';

      const store = readStore();
      const session = store.sessions[nim];
      if (!session || session.status !== 'in_progress') {
        res.status(409).json({ error: 'Sesi ujian tidak aktif.' });
        return;
      }
      if (!session.questionIds.includes(questionId)) {
        res.status(400).json({ error: 'ID soal tidak valid untuk paket Anda.' });
        return;
      }

      session.answers[questionId] = answer;
      writeStore(store);
      res.json({ saved: true, savedAt: new Date().toISOString() });
    }
  );

  app.post(
    '/api/exam/violation',
    requireAuth('student'),
    async (req: AuthedRequest, res: Response) => {
      const nim = req.auth?.nim ?? '';
      const allowedTypes: ViolationType[] = [
        'tab_switch',
        'window_blur',
        'fullscreen_exit',
        'blocked_shortcut',
        'context_menu',
        'paste_attempt',
        'phone_camera_detected',
        'participant_absent',
        'multiple_people_detected',
        'webcam_blocked',
      ];
      const rawType = req.body?.type as ViolationType;
      const type: ViolationType = allowedTypes.includes(rawType)
        ? rawType
        : 'window_blur';
      const detail =
        typeof req.body?.detail === 'string'
          ? req.body.detail.slice(0, 200)
          : 'Aktivitas mencurigakan terdeteksi peramban.';

      const store = readStore();
      const session = store.sessions[nim];
      if (!session || session.status !== 'in_progress') {
        res.json({
          violationCount: 0,
          autoSubmitted: Boolean(store.submissions[nim]),
          submission: store.submissions[nim] ?? null,
        });
        return;
      }

      const logEntry: ViolationLog = {
        id: crypto.randomUUID(),
        type,
        detail,
        timestamp: new Date().toISOString(),
      };
      session.violations.push(logEntry);
      writeStore(store);

      if (session.violations.length >= COURSE_INFO.maksPelanggaran) {
        const { submission, aiNotice } = await finalizeSessionSubmission(
          session,
          `Ujian dikumpulkan otomatis karena pelanggaran anti-kecurangan mencapai batas maksimal (${COURSE_INFO.maksPelanggaran}x).`
        );
        res.json({
          violationCount: session.violations.length,
          maxViolations: COURSE_INFO.maksPelanggaran,
          autoSubmitted: true,
          submission,
          aiNotice,
        });
        return;
      }

      res.json({
        violationCount: session.violations.length,
        maxViolations: COURSE_INFO.maksPelanggaran,
        autoSubmitted: false,
        latestViolation: logEntry,
      });
    }
  );

  const lastProctorCheckByNim = new Map<string, number>();

  app.post(
    '/api/exam/proctor-frame',
    requireAuth('student'),
    async (req: AuthedRequest, res: Response) => {
      const nim = req.auth?.nim ?? '';
      const manual = Boolean(req.body?.manual);
      const rawImage =
        typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64 : '';

      const store = readStore();
      const session = store.sessions[nim];
      if (!session || session.status !== 'in_progress') {
        res.status(409).json({
          error: 'Sesi ujian tidak aktif.',
          autoSubmitted: Boolean(store.submissions[nim]),
          submission: store.submissions[nim] ?? null,
        });
        return;
      }

      const now = Date.now();
      const lastCheck = lastProctorCheckByNim.get(nim) ?? 0;
      if (!manual && now - lastCheck < 2000) {
        res.json({ skipped: true, violationTriggered: false });
        return;
      }

      const cleanBase64 = rawImage
        .replace(/^data:image\/(jpeg|jpg|png|webp);base64,/i, '')
        .trim();

      if (
        cleanBase64.length < 100 ||
        cleanBase64.length > 1_500_000 ||
        !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)
      ) {
        res.status(400).json({ error: 'Format gambar kamera tidak valid.' });
        return;
      }

      if (!hasValidGeminiKey()) {
        res.status(503).json({
          error: 'Deteksi kamera AI belum dikonfigurasi pada server.',
        });
        return;
      }

      lastProctorCheckByNim.set(nim, now);

      try {
        const result = await analyzeWebcamFrameForProctoring(cleanBase64);

        const hasPhoneViolation =
          result.phoneDetected || result.pointingAtScreen;
        const hasMultiplePeopleViolation =
          result.multiplePeopleDetected || result.personCount >= 2;
        const hasCoveredCameraViolation = result.cameraCovered;
        const hasAbsentViolation =
          !hasCoveredCameraViolation &&
          (result.studentAbsent || result.personCount === 0);

        let violationType: ViolationType | null = null;
        let violationDetail = '';
        let scanLabel = 'Aman (1 peserta terpantau)';

        if (hasPhoneViolation) {
          violationType = 'phone_camera_detected';
          violationDetail = `Kamera AI mendeteksi HP/pemotretan layar: ${result.reason}`;
          scanLabel = 'Terdeteksi HP / Pemotretan Layar';
        } else if (hasMultiplePeopleViolation) {
          violationType = 'multiple_people_detected';
          violationDetail = `Kamera AI mendeteksi lebih dari 1 orang di layar (${result.personCount} orang): ${result.reason}`;
          scanLabel = `Terdeteksi ${result.personCount} orang di layar`;
        } else if (hasCoveredCameraViolation) {
          violationType = 'webcam_blocked';
          violationDetail = `Kamera pengawas tertutup atau terhalang: ${result.reason}`;
          scanLabel = 'Kamera tertutup/terhalang';
        } else if (hasAbsentViolation) {
          violationType = 'participant_absent';
          violationDetail = `Peserta meninggalkan jangkauan layar kamera: ${result.reason}`;
          scanLabel = 'Peserta meninggalkan kamera';
        }

        if (!violationType) {
          res.json({
            phoneDetected: false,
            pointingAtScreen: false,
            personCount: result.personCount,
            studentAbsent: false,
            multiplePeopleDetected: false,
            cameraCovered: false,
            confidence: result.confidence,
            reason: result.reason,
            scanLabel,
            violationTriggered: false,
            violationCount: session.violations.length,
            maxViolations: COURSE_INFO.maksPelanggaran,
          });
          return;
        }

        const latestViolation: ViolationLog = {
          id: crypto.randomUUID(),
          type: violationType,
          detail: violationDetail,
          timestamp: new Date().toISOString(),
        };
        session.violations.push(latestViolation);
        writeStore(store);

        if (session.violations.length >= COURSE_INFO.maksPelanggaran) {
          const { submission, aiNotice } = await finalizeSessionSubmission(
            session,
            `Ujian dikumpulkan otomatis karena pelanggaran anti-kecurangan mencapai batas maksimal (${COURSE_INFO.maksPelanggaran}x): ${violationDetail}`
          );
          res.json({
            phoneDetected: hasPhoneViolation,
            pointingAtScreen: result.pointingAtScreen,
            personCount: result.personCount,
            studentAbsent: hasAbsentViolation,
            multiplePeopleDetected: hasMultiplePeopleViolation,
            cameraCovered: hasCoveredCameraViolation,
            confidence: result.confidence,
            reason: result.reason,
            scanLabel,
            violationType,
            violationTriggered: true,
            latestViolation,
            violationCount: session.violations.length,
            maxViolations: COURSE_INFO.maksPelanggaran,
            autoSubmitted: true,
            submission,
            aiNotice,
          });
          return;
        }

        res.json({
          phoneDetected: hasPhoneViolation,
          pointingAtScreen: result.pointingAtScreen,
          personCount: result.personCount,
          studentAbsent: hasAbsentViolation,
          multiplePeopleDetected: hasMultiplePeopleViolation,
          cameraCovered: hasCoveredCameraViolation,
          confidence: result.confidence,
          reason: result.reason,
          scanLabel,
          violationType,
          violationTriggered: true,
          latestViolation,
          violationCount: session.violations.length,
          maxViolations: COURSE_INFO.maksPelanggaran,
          autoSubmitted: false,
        });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Gagal menganalisis frame kamera.';
        res.status(502).json({ error: msg });
      }
    }
  );

  app.post(
    '/api/exam/submit',
    requireAuth('student'),
    async (req: AuthedRequest, res: Response) => {
      const nim = req.auth?.nim ?? '';
      if (req.auth?.isTrialAccount || isTrialStudentNim(nim)) {
        res.status(403).json({ error: 'Akun uji coba tidak dapat mengirim jawaban ujian.' });
        return;
      }
      const incomingAnswers =
        req.body?.answers && typeof req.body.answers === 'object'
          ? (req.body.answers as Record<string, unknown>)
          : {};
      const reason =
        typeof req.body?.reason === 'string'
          ? req.body.reason.slice(0, 200)
          : null;

      const store = readStore();
      if (store.submissions[nim]) {
        res.json({ submission: store.submissions[nim] });
        return;
      }

      const session = store.sessions[nim];
      if (!session) {
        res.status(404).json({ error: 'Sesi ujian tidak ditemukan.' });
        return;
      }

      for (const qId of session.questionIds) {
        const val = incomingAnswers[qId];
        if (typeof val === 'string') {
          session.answers[qId] = val.slice(0, 12000);
        }
      }
      writeStore(store);

      const { submission, aiNotice } = await finalizeSessionSubmission(
        session,
        reason
      );
      res.json({ submission, aiNotice });
    }
  );

  // =========================================================================
  // LECTURER (DOSEN) AUTH & DASHBOARD ROUTES
  // =========================================================================
  app.get('/api/lecturer/auth-status', (_req: Request, res: Response) => {
    const envPasscode = (process.env.LECTURER_PASSCODE ?? '').trim();
    const store = readStore();
    const configured = Boolean(envPasscode || store.lecturerCredential);
    res.json({
      configured,
      usingEnvPasscode: Boolean(envPasscode),
    });
  });

  app.post('/api/lecturer/setup', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    if (!email) {
      res.status(400).json({ error: 'Masukkan alamat email admin.' });
      return;
    }
    if (!isAllowedAdminEmail(email)) {
      res.status(403).json({
        error:
          'Akses ditolak. Email tersebut tidak memiliki izin admin untuk mengakses Panel Dosen.',
      });
      return;
    }

    const envPasscode = (process.env.LECTURER_PASSCODE ?? '').trim();
    if (envPasscode) {
      res.status(403).json({
        error:
          'Kode akses dosen sudah dikonfigurasi melalui pengaturan environment server.',
      });
      return;
    }

    const store = readStore();
    if (store.lecturerCredential) {
      res.status(409).json({
        error: 'Kode akses dosen sudah pernah ditetapkan sebelumnya.',
      });
      return;
    }

    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6) {
      res.status(400).json({
        error: 'Kode akses dosen minimal 6 karakter.',
      });
      return;
    }

    const { salt, hash } = hashPasscode(passcode);
    store.lecturerCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    writeStore(store);

    const token = signToken({
      role: 'lecturer',
      email,
      nama: 'Dosen Pengampu IPI',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ token });
  });

  app.post('/api/lecturer/login', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    if (!email) {
      res.status(400).json({ error: 'Masukkan alamat email admin.' });
      return;
    }
    if (!isAllowedAdminEmail(email)) {
      res.status(403).json({
        error:
          'Akses ditolak. Email tersebut tidak memiliki izin admin untuk mengakses Panel Dosen.',
      });
      return;
    }

    const passcode =
      typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Masukkan kode akses dosen.' });
      return;
    }

    const envPasscode = (process.env.LECTURER_PASSCODE ?? '').trim();
    let valid = false;

    if (envPasscode) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPasscode);
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else {
      const store = readStore();
      if (!store.lecturerCredential) {
        res.status(409).json({
          error: 'Kode akses dosen belum dibuat. Silakan atur terlebih dahulu.',
        });
        return;
      }
      valid = verifyPasscode(passcode, store.lecturerCredential);
    }

    if (!valid) {
      res.status(401).json({ error: 'Kode akses dosen salah.' });
      return;
    }

    const token = signToken({
      role: 'lecturer',
      email,
      nama: 'Dosen Pengampu IPI',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ token });
  });

  app.get(
    '/api/lecturer/question-bank',
    requireAuth('lecturer'),
    (_req: AuthedRequest, res: Response) => {
      res.json({
        course: COURSE_INFO,
        themes: ALL_THEMES,
        questions: getAllQuestions(),
      });
    }
  );

  app.post(
    '/api/lecturer/question-bank',
    requireAuth('lecturer'),
    (req: AuthedRequest, res: Response) => {
      const body = req.body as Partial<EssayQuestion>;
      const tema = typeof body.tema === 'string' ? body.tema.trim() : '';
      const pertanyaan =
        typeof body.pertanyaan === 'string' ? body.pertanyaan.trim() : '';
      const kunciJawaban =
        typeof body.kunciJawaban === 'string' ? body.kunciJawaban.trim() : '';
      const cluster = body.cluster;

      if (
        !tema ||
        pertanyaan.length < 20 ||
        kunciJawaban.length < 20 ||
        !['A', 'B', 'C', 'D', 'E'].includes(String(cluster))
      ) {
        res.status(400).json({
          error:
            'Lengkapi tema, klaster (A–E), pertanyaan (min 20 karakter), dan kunci jawaban.',
        });
        return;
      }

      const store = readStore();
      const totalCount = getAllQuestions().length + 1;
      const newQuestion: EssayQuestion = {
        id: `IPI-${String(totalCount).padStart(2, '0')}`,
        cluster: cluster as EssayQuestion['cluster'],
        tema,
        pertanyaan,
        kunciJawaban,
        analisisSoal: {
          taksonomiBloom:
            body.analisisSoal?.taksonomiBloom || 'C4 (Menganalisis)',
          cpmk:
            body.analisisSoal?.cpmk ||
            'CPMK Tambahan: Menganalisis kajian Ilmu Pendidikan Islam di PGMI.',
          tingkatKesukaran: body.analisisSoal?.tingkatKesukaran || 'HOTS',
          konsepKunci:
            Array.isArray(body.analisisSoal?.konsepKunci) &&
            body.analisisSoal.konsepKunci.length > 0
              ? body.analisisSoal.konsepKunci
              : ['Konsep Islam', 'Analisis PGMI', 'Implementasi'],
          rasionalButir:
            body.analisisSoal?.rasionalButir ||
            'Butir soal esai tambahan oleh dosen pengampu mata kuliah.',
        },
        rubrik:
          Array.isArray(body.rubrik) && body.rubrik.length >= 4
            ? body.rubrik
            : [
                {
                  id: 'R1',
                  aspek: 'Penguasaan konsep (20%)',
                  bobotMaksimal: 5,
                  deskripsiSangatBaik:
                    'Ketepatan memahami teori dan konsep pendidikan Islam secara utuh.',
                  deskripsiBaik: 'Memahami konsep dengan tepat dan jelas.',
                  deskripsiCukup: 'Pemahaman konsep masih mendasar.',
                  deskripsiKurang: 'Penjelasan keliru atau tidak memadai.',
                  kataKunci: kunciJawaban
                    .toLowerCase()
                    .split(/\s+/)
                    .filter((w) => w.length > 5)
                    .slice(0, 5),
                },
                {
                  id: 'R2',
                  aspek: 'Argumentasi ilmiah (25%)',
                  bobotMaksimal: 6,
                  deskripsiSangatBaik:
                    'Menggunakan Al-Qur’an, Hadis, pendapat ulama, dan referensi akademik secara kuat.',
                  deskripsiBaik: 'Argumentasi didukung dalil/teori yang relevan.',
                  deskripsiCukup: 'Rujukan dalil dan teori masih terbatas.',
                  deskripsiKurang: 'Tanpa dukungan dalil atau argumentasi ilmiah.',
                  kataKunci: ['quran', 'hadis', 'ulama', 'teori', 'dalil'],
                },
                {
                  id: 'R3',
                  aspek: 'Analisis kritis (25%)',
                  bobotMaksimal: 6,
                  deskripsiSangatBaik:
                    'Tajam mengidentifikasi persoalan, sebab-akibat, dan kelemahan konsep.',
                  deskripsiBaik: 'Analisis kritis logis dan tepat.',
                  deskripsiCukup: 'Analisis masih deskriptif.',
                  deskripsiKurang: 'Tidak ada analisis kritis.',
                  kataKunci: ['analisis', 'kritis', 'kelemahan', 'persoalan', 'evaluasi'],
                },
                {
                  id: 'R4',
                  aspek: 'Sintesis dan inovasi (20%)',
                  bobotMaksimal: 5,
                  deskripsiSangatBaik:
                    'Mengintegrasikan teori dan mengembangkan gagasan/model inovatif.',
                  deskripsiBaik: 'Merumuskan solusi atau model yang relevan.',
                  deskripsiCukup: 'Gagasan solusi masih terbatas.',
                  deskripsiKurang: 'Tidak menawarkan sintesis atau solusi.',
                  kataKunci: ['model', 'solusi', 'integrasi', 'inovasi', 'rancangan'],
                },
                {
                  id: 'R5',
                  aspek: 'Relevansi dan sistematika (10%)',
                  bobotMaksimal: 3,
                  deskripsiSangatBaik:
                    'Solusi sesuai persoalan dan disajikan sangat sistematis.',
                  deskripsiBaik: 'Penyajian runtut dan relevan.',
                  deskripsiCukup: 'Struktur kurang rapi.',
                  deskripsiKurang: 'Tidak terstruktur atau sangat singkat.',
                  kataKunci: ['kesimpulan', 'sistematis', 'relevan'],
                },
              ],
      };

      store.customQuestions.push(newQuestion);
      writeStore(store);
      res.status(201).json({ question: newQuestion });
    }
  );

  app.get(
    '/api/lecturer/submissions',
    requireAuth('lecturer'),
    (_req: AuthedRequest, res: Response) => {
      const store = readStore();
      const submissions = Object.values(store.submissions).sort(
        (a, b) =>
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      );
      const activeSessions = Object.values(store.sessions).filter(
        (s) => s.status === 'in_progress'
      );
      res.json({
        submissions,
        activeSessions,
        aiEnabled: hasValidGeminiKey(),
      });
    }
  );

  app.post(
    '/api/lecturer/submissions/:nim/regrade',
    requireAuth('lecturer'),
    async (req: AuthedRequest, res: Response) => {
      const nim = (req.params.nim ?? '').trim().toUpperCase();
      const store = readStore();
      const sub = store.submissions[nim];
      if (!sub) {
        res.status(404).json({ error: 'Data submisi mahasiswa tidak ditemukan.' });
        return;
      }

      const allQuestions = getAllQuestions();
      const questionMap = new Map(allQuestions.map((q) => [q.id, q]));
      const orderedQuestions = sub.questionIds
        .map((id) => questionMap.get(id))
        .filter((q): q is EssayQuestion => Boolean(q));

      try {
        const aiResult = await evaluateWithGeminiRubric(
          orderedQuestions,
          sub.answers
        );
        const updated: StudentSubmission = {
          ...sub,
          totalScore: aiResult.totalScore,
          maxScore: aiResult.maxScore,
          predikat: aiResult.predikat,
          gradingMethod: 'ai_rubric',
          gradingSummary: aiResult.gradingSummary,
          evaluations: aiResult.evaluations,
        };
        store.submissions[nim] = updated;
        writeStore(store);
        res.json({ submission: updated });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Gagal melakukan evaluasi ulang AI.';
        res.status(502).json({ error: msg });
      }
    }
  );

  app.delete(
    '/api/lecturer/submissions/:nim',
    requireAuth('lecturer'),
    (req: AuthedRequest, res: Response) => {
      const nim = (req.params.nim ?? '').trim().toUpperCase();
      const store = readStore();
      delete store.submissions[nim];
      delete store.sessions[nim];
      delete store.loginHistory[nim];
      writeStore(store);
      res.json({ reset: true });
    }
  );

  // =========================================================================
  // VITE / STATIC SERVING
  // =========================================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CBT Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CBT server:', err);
  process.exit(1);
});
