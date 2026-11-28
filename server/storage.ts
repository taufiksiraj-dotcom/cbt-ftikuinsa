import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  ActiveExamSession,
  EssayQuestion,
  StudentSubmission,
} from '../src/types/cbt.js';
import { QUESTION_BANK } from './questionBank.js';

export interface LecturerCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

export interface LoginRecord {
  count: number;
  lastLoginAt: string;
}

export interface PersistedStore {
  sessions: Record<string, ActiveExamSession>;
  submissions: Record<string, StudentSubmission>;
  loginHistory: Record<string, LoginRecord>;
  customQuestions: EssayQuestion[];
  lecturerCredential: LecturerCredential | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'cbt-store.json');

// Verify path confinement strictly inside DATA_DIR
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function defaultStore(): PersistedStore {
  return {
    sessions: {},
    submissions: {},
    loginHistory: {},
    customQuestions: [],
    lecturerCredential: null,
  };
}

export function readStore(): PersistedStore {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = defaultStore();
    writeStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      sessions: parsed.sessions ?? {},
      submissions: parsed.submissions ?? {},
      loginHistory: parsed.loginHistory ?? {},
      customQuestions: parsed.customQuestions ?? [],
      lecturerCredential: parsed.lecturerCredential ?? null,
    };
  } catch {
    return defaultStore();
  }
}

export function writeStore(store: PersistedStore): void {
  ensureDataDir();
  const tempPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_PATH);
}

export function getAllQuestions(): EssayQuestion[] {
  const store = readStore();
  return [...QUESTION_BANK, ...store.customQuestions];
}

export function hashPasscode(passcode: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

export function verifyPasscode(passcode: string, cred: LecturerCredential): boolean {
  const { hash } = hashPasscode(passcode, cred.salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(cred.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
