import fs from 'node:fs';
import path from 'node:path';
import { ClassRoom } from '../src/types/cbt.js';

export const VALID_CLASSES: readonly ClassRoom[] = ['A', 'B', 'C', 'D'] as const;

export function isValidClassRoom(value: unknown): value is ClassRoom {
  return typeof value === 'string' && VALID_CLASSES.includes(value as ClassRoom);
}

interface RosterEntry {
  canonicalNim: string;
  canonicalNama: string;
  normalizedNama: string;
}

const ROSTER_FILENAME = 'Nama_Mahasiswa_IPI_PGMI_2026_926fe22d';
const ROSTER_CANDIDATE_DIRS = [
  path.resolve(process.cwd(), 'public', 'assets', 'aistudio'),
  path.resolve(process.cwd(), 'dist', 'assets', 'aistudio'),
];

let cachedMtimeMs = -1;
let cachedByNormalizedNim = new Map<string, RosterEntry>();

export function normalizeNimForLookup(rawNim: string): string {
  return rawNim
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/^0+/, '');
}

export function normalizeNameForLookup(rawNama: string): string {
  return rawNama
    .trim()
    .toUpperCase()
    .replace(/[’`']/g, "'")
    .replace(/\s+/g, ' ');
}

function resolveRosterFilePath(): string {
  for (const baseDir of ROSTER_CANDIDATE_DIRS) {
    const candidate = path.resolve(baseDir, ROSTER_FILENAME);
    if (!candidate.startsWith(baseDir + path.sep)) {
      continue;
    }
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Lokasi berkas daftar mahasiswa tidak ditemukan.');
}

function loadRosterMap(): Map<string, RosterEntry> {
  const rosterFilePath = resolveRosterFilePath();
  const stat = fs.statSync(rosterFilePath);
  if (stat.mtimeMs === cachedMtimeMs && cachedByNormalizedNim.size > 0) {
    return cachedByNormalizedNim;
  }

  const raw = fs.readFileSync(rosterFilePath, 'utf-8');
  const nextMap = new Map<string, RosterEntry>();

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const parts = trimmed.split(',');
    if (parts.length < 3) continue;

    const nimField = parts[1].trim().replace(/^["']|["']$/g, '');
    const namaField = parts
      .slice(2)
      .join(',')
      .trim()
      .replace(/^["']|["']$/g, '');

    if (!nimField || !namaField) continue;

    const normalizedNim = normalizeNimForLookup(nimField);
    if (!normalizedNim) continue;

    nextMap.set(normalizedNim, {
      canonicalNim: nimField,
      canonicalNama: namaField,
      normalizedNama: normalizeNameForLookup(namaField),
    });
  }

  cachedMtimeMs = stat.mtimeMs;
  cachedByNormalizedNim = nextMap;
  return cachedByNormalizedNim;
}

interface TrialAccountDef {
  canonicalNim: string;
  canonicalNama: string;
  normalizedNama: string;
  password: string;
}

const TRIAL_ACCOUNTS: readonly TrialAccountDef[] = [
  {
    canonicalNim: 'TRIAL-KELAS-A',
    canonicalNama: 'Kelas A',
    normalizedNama: 'KELAS A',
    password: '1234',
  },
  {
    canonicalNim: 'TRIAL-KELAS-B',
    canonicalNama: 'Kelas B',
    normalizedNama: 'KELAS B',
    password: '1234',
  },
  {
    canonicalNim: 'TRIAL-KELAS-C',
    canonicalNama: 'Kelas C',
    normalizedNama: 'KELAS C',
    password: '1234',
  },
  {
    canonicalNim: 'TRIAL-KELAS-D',
    canonicalNama: 'Kelas D',
    normalizedNama: 'KELAS D',
    password: '1234',
  },
] as const;

export function isTrialStudentNim(nim: string): boolean {
  return TRIAL_ACCOUNTS.some((acc) => acc.canonicalNim === nim.trim().toUpperCase());
}

export function findRegisteredStudent(
  nama: string,
  nim: string
): { nim: string; nama: string; isTrialAccount?: boolean } | null {
  const rawCredential = nim.trim();
  const normalizedNama = normalizeNameForLookup(nama);
  if (!rawCredential || !normalizedNama) return null;

  const trialMatch = TRIAL_ACCOUNTS.find(
    (acc) =>
      acc.normalizedNama === normalizedNama && acc.password === rawCredential
  );
  if (trialMatch) {
    return {
      nim: trialMatch.canonicalNim,
      nama: trialMatch.canonicalNama,
      isTrialAccount: true,
    };
  }

  const normalizedNim = normalizeNimForLookup(nim);
  if (!normalizedNim) return null;

  const roster = loadRosterMap();
  const entry = roster.get(normalizedNim);
  if (!entry) return null;

  if (entry.normalizedNama !== normalizedNama) {
    return null;
  }

  return {
    nim: entry.canonicalNim,
    nama: entry.canonicalNama,
  };
}
