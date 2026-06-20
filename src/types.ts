export interface Student {
  id: string;
  name: string;
  gender: 'L' | 'P'; // Laki-laki / Perempuan
  classGroup: string; // e.g., "Kelas 7A", "Halaqah Abu Bakar"
  nis?: string; // Nomor Induk Siswa (optional)
  notes?: string;
  createdAt: string;
}

export interface Surah {
  number: number;
  name: string;
  arabicName: string;
  translation: string;
  totalVerses: number;
  revelation: 'Makkah' | 'Madinah';
  juz: number; // Primary Juz
}

export interface AssessmentErrors {
  hafal: string[];  // e.g., ["Lupa kelanjutan ayat", "Tertukar ayat/surah"]
  fasoha: string[]; // e.g., ["Makhraj tidak tepat", "Kurang lancar/terbata-bata"]
  tajwid: string[];  // e.g., ["Hukum Mad kurang panjang", "Ghunnah tidak berdengung"]
}

export interface AssessmentScores {
  hafal: number;  // 0 - 100
  fasoha: number; // 0 - 100
  tajwid: number;  // 0 - 100
}

export interface AssessmentRecord {
  id: string;
  studentId: string;
  type: 'setoran' | 'murojaah' | 'ujian';
  surahNumber: number;
  startVerse: number;
  endVerse: number;
  scores: AssessmentScores;
  errors: AssessmentErrors;
  averageScore: number;
  grade: 'Mumtaz' | 'Jayyid Jiddan' | 'Jayyid' | 'Maqbul' | 'Rasib';
  notes?: string;
  teacherName: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface SystemStats {
  totalStudents: number;
  totalAssessments: number;
  averageScore: number;
  criteriaAverages: {
    hafal: number;
    fasoha: number;
    tajwid: number;
  };
}

export interface AppUser {
  id: string;
  name: string;
  username: string;
  password?: string; // Optional for safety/fallback but required for registration
  role: 'admin_pusat' | 'ustadz'; // 'admin_pusat' for Admin Pusat, 'ustadz' for normal User
  createdAt: string;
}

