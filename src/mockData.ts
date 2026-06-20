import { Student, AssessmentRecord } from './types';

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 's-1',
    name: 'Muhammad Fatih',
    gender: 'L',
    classGroup: 'Halaqah Ali bin Abi Thalib',
    nis: 'NISN01234567',
    notes: 'Sangat giat menghafal, aktif dalam murojaah kelas.',
    createdAt: '2026-05-01'
  },
  {
    id: 's-2',
    name: 'Aisyah Humaira',
    gender: 'P',
    classGroup: 'Halaqah Fatimah Az-Zahra',
    nis: 'NISN01234568',
    notes: 'Tajwid sangat mumpuni, fokus meningkatkan kelancaran.',
    createdAt: '2026-05-02'
  },
  {
    id: 's-3',
    name: 'Abdurrahman Wahid',
    gender: 'L',
    classGroup: 'Halaqah Ali bin Abi Thalib',
    nis: 'NISN01234569',
    notes: 'Perlu bimbingan khusus pada makharijul huruf tebal.',
    createdAt: '2026-05-10'
  },
  {
    id: 's-4',
    name: 'Siti Khadijah',
    gender: 'P',
    classGroup: 'Halaqah Fatimah Az-Zahra',
    nis: 'NISN01234570',
    notes: 'Hafalan kuat, tenang saat menyetor.',
    createdAt: '2026-05-12'
  },
  {
    id: 's-5',
    name: 'Ziyad Al-Farabi',
    gender: 'L',
    classGroup: 'Halaqah Utsman bin Affan',
    nis: 'NISN01234571',
    notes: 'Murojaah mandiri berjalan baik, target selesai Juz 30 bulan ini.',
    createdAt: '2026-05-15'
  }
];

export const INITIAL_ASSESSMENTS: AssessmentRecord[] = [
  {
    id: 'a-1',
    studentId: 's-1',
    type: 'setoran',
    surahNumber: 78, // An-Naba'
    startVerse: 1,
    endVerse: 20,
    scores: {
      hafal: 90,
      fasoha: 88,
      tajwid: 85
    },
    errors: {
      hafal: ['Tersendat di tengah ayat (ragu)'],
      fasoha: [],
      tajwid: ['Idgham kurang dengung']
    },
    averageScore: 87.7,
    grade: 'Jayyid Jiddan',
    notes: 'Lancar, perlu diperbaiki dengung pada bagian idgham bighunnah.',
    teacherName: 'Ustadz Ahmad Fauzi',
    date: '2026-06-01',
    createdAt: '2526-06-01T08:30:00Z'
  },
  {
    id: 'a-2',
    studentId: 's-2',
    type: 'setoran',
    surahNumber: 67, // Al-Mulk
    startVerse: 1,
    endVerse: 15,
    scores: {
      hafal: 98,
      fasoha: 95,
      tajwid: 97
    },
    errors: {
      hafal: [],
      fasoha: [],
      tajwid: []
    },
    averageScore: 96.7,
    grade: 'Mumtaz',
    notes: 'Sempurna dan sangat fasih, pertahankan!',
    teacherName: 'Ustadzah Aminah',
    date: '2026-06-02',
    createdAt: '2026-06-02T09:15:00Z'
  },
  {
    id: 'a-3',
    studentId: 's-3',
    type: 'murojaah',
    surahNumber: 87, // Al-A'la
    startVerse: 1,
    endVerse: 19,
    scores: {
      hafal: 82,
      fasoha: 78,
      tajwid: 80
    },
    errors: {
      hafal: ['Lupa kelanjutan ayat', 'Tertukar ayat'],
      fasoha: ['Makhraj huruf kurang tepat'],
      tajwid: ['Qalqalah kurang jelas']
    },
    averageScore: 80,
    grade: 'Jayyid',
    notes: 'Murojaah mandiri ditambahkan lagi agar kelancaran meningkat.',
    teacherName: 'Ustadz Ahmad Fauzi',
    date: '2026-06-03',
    createdAt: '2026-06-03T08:45:00Z'
  },
  {
    id: 'a-4',
    studentId: 's-4',
    type: 'ujian',
    surahNumber: 91, // Asy-Syams
    startVerse: 1,
    endVerse: 15,
    scores: {
      hafal: 95,
      fasoha: 90,
      tajwid: 92
    },
    errors: {
      hafal: [],
      fasoha: [],
      tajwid: ['Dengung ghunnah kurang lama']
    },
    averageScore: 92.3,
    grade: 'Mumtaz',
    notes: 'Hafalan sangat mumpuni. Perhatikan panjang mad thabi\'i.',
    teacherName: 'Ustadzah Aminah',
    date: '2026-06-05',
    createdAt: '2026-06-05T10:00:00Z'
  },
  {
    id: 'a-5',
    studentId: 's-1',
    type: 'setoran',
    surahNumber: 79, // An-Nazi'at
    startVerse: 1,
    endVerse: 15,
    scores: {
      hafal: 88,
      fasoha: 85,
      tajwid: 88
    },
    errors: {
      hafal: ['Tersendat di tengah ayat (ragu)'],
      fasoha: ['Kelancaran terbata-bata'],
      tajwid: []
    },
    averageScore: 87,
    grade: 'Jayyid Jiddan',
    notes: 'Hafalan sudah masuk, tinggal diasah kelancarannya.',
    teacherName: 'Ustadz Ahmad Fauzi',
    date: '2026-06-07',
    createdAt: '2020-06-07T08:10:00Z'
  },
  {
    id: 'a-6',
    studentId: 's-5',
    type: 'setoran',
    surahNumber: 78, // An-Naba'
    startVerse: 21,
    endVerse: 40,
    scores: {
      hafal: 75,
      fasoha: 74,
      tajwid: 78
    },
    errors: {
      hafal: ['Lupa kelanjutan ayat', 'Butuh dipancing ustadz > 3x'],
      fasoha: ['Kelancaran terbata-bata'],
      tajwid: ['Kurang dengung', 'Ikhfa disamarkan kurang sempurna']
    },
    averageScore: 75.7,
    grade: 'Maqbul',
    notes: 'Perlu diulang menyetorkan bagian ini karena masih banyak membutuhkan bantuan ketukan.',
    teacherName: 'Ustadz Hilman',
    date: '2026-06-08',
    createdAt: '2026-06-08T07:50:00Z'
  }
];
