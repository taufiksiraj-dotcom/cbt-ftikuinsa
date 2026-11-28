export type ThemeCluster = 'A' | 'B' | 'C' | 'D' | 'E';
export type ClassRoom = 'A' | 'B' | 'C' | 'D';

export interface RubricCriterion {
  id: string;
  aspek: string;
  bobotMaksimal: number;
  deskripsiSangatBaik: string;
  deskripsiBaik: string;
  deskripsiCukup: string;
  deskripsiKurang: string;
  kataKunci: string[];
}

export interface QuestionAnalysis {
  taksonomiBloom: string;
  cpmk: string;
  tingkatKesukaran: 'Sedang' | 'Tinggi' | 'HOTS';
  konsepKunci: string[];
  rasionalButir: string;
  analisisKritis?: string;
  indikatorUnggul?: string;
}

export interface EssayQuestion {
  id: string;
  cluster: ThemeCluster;
  tema: string;
  pertanyaan: string;
  kunciJawaban: string;
  analisisSoal: QuestionAnalysis;
  rubrik: RubricCriterion[];
}

export interface StudentQuestionView {
  id: string;
  cluster: ThemeCluster;
  tema: string;
  pertanyaan: string;
  rubrik: Array<{
    id: string;
    aspek: string;
    bobotMaksimal: number;
  }>;
}

export interface CourseInfo {
  kode: string;
  nama: string;
  sks: number;
  prodi: string;
  fakultas: string;
  universitas: string;
  jenisUjian: string;
  durasiMenit: number;
  jumlahSoal: number;
  maksPelanggaran: number;
  deskripsi: string;
}

export type ViolationType =
  | 'tab_switch'
  | 'window_blur'
  | 'fullscreen_exit'
  | 'blocked_shortcut'
  | 'context_menu'
  | 'paste_attempt'
  | 'phone_camera_detected'
  | 'participant_absent'
  | 'multiple_people_detected'
  | 'webcam_blocked';

export interface ViolationLog {
  id: string;
  type: ViolationType;
  detail: string;
  timestamp: string;
}

export interface CriterionScore {
  criterionId: string;
  aspek: string;
  skor: number;
  skorMaksimal: number;
  catatan: string;
}

export interface QuestionEvaluation {
  questionId: string;
  tema: string;
  pertanyaan: string;
  jawabanMahasiswa: string;
  kunciJawaban: string;
  analisisSoal: QuestionAnalysis;
  skorDiperoleh: number;
  skorMaksimal: number;
  kriteria: CriterionScore[];
  kekuatanJawaban: string;
  konsepTerlewat: string[];
  umpanBalik: string;
}

export interface StudentSubmission {
  nim: string;
  nama: string;
  kelas?: ClassRoom;
  courseCode: string;
  startedAt: string;
  submittedAt: string;
  durationUsedSeconds: number;
  autoSubmittedReason: string | null;
  questionIds: string[];
  answers: Record<string, string>;
  violations: ViolationLog[];
  totalScore: number;
  maxScore: number;
  predikat: string;
  gradingMethod: 'ai_rubric' | 'deterministic_rubric';
  gradingSummary: string;
  evaluations: QuestionEvaluation[];
}

export interface ActiveExamSession {
  nim: string;
  nama: string;
  kelas?: ClassRoom;
  courseCode: string;
  startedAt: string;
  expiresAt: string;
  questionIds: string[];
  answers: Record<string, string>;
  violations: ViolationLog[];
  status: 'in_progress' | 'submitted';
}
