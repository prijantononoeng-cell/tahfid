import { Student, AssessmentRecord } from '../types';
import { SURAH_DATABASE } from '../surahs';

// Helpers to get Surah name
const getSurahName = (num: number) => {
  const surah = SURAH_DATABASE.find(s => s.number === num);
  return surah ? `${surah.number}. ${surah.name}` : `Surah ${num}`;
};

/**
 * Exports all student data and their summary performance to an Excel-compatible CSV file.
 * We prepend a UTF-8 BOM (\uFEFF) so Excel opens it with proper encoding/columns natively.
 */
export const exportStudentsToExcel = (students: Student[], assessments: AssessmentRecord[]) => {
  const headers = [
    'Nama Santri',
    'NIS',
    'Jenis Kelamin',
    'Halaqah/Kelas',
    'Jumlah Setoran',
    'Rata-rata Nilai',
    'Catatan Khusus'
  ];

  const rows = students.map(student => {
    const studentAssessments = assessments.filter(a => a.studentId === student.id);
    const count = studentAssessments.length;
    const avg = count > 0 
      ? (studentAssessments.reduce((sum, a) => sum + a.averageScore, 0) / count).toFixed(1)
      : '0.0';

    return [
      student.name,
      student.nis || '-',
      student.gender === 'L' ? 'Laki-laki' : 'Perempuan',
      student.classGroup,
      count.toString(),
      avg,
      student.notes || '-'
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  // UTF-8 BOM (\uFEFF) specifies unicode for Excel
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `rekap_santri_tahfidz_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Exports the detailed assessment logs/ledger to an Excel-compatible CSV file.
 */
export const exportLedgerToExcel = (assessments: AssessmentRecord[], students: Student[]) => {
  const headers = [
    'Nama Santri',
    'Halaqah/Kelas',
    'Jenis Evaluasi',
    'Surah',
    'Ayat Mulai',
    'Ayat Selesai',
    'Skor Hafal',
    'Skor Fasoha',
    'Skor Tajwid',
    'Rata-rata',
    'Predikat',
    'Ustadz Penguji',
    'Tanggal Evaluasi',
    'Catatan Guru'
  ];

  const rows = assessments.map(record => {
    const student = students.find(s => s.id === record.studentId);
    return [
      student ? student.name : 'Siswa Terhapus',
      student ? student.classGroup : '-',
      record.type.toUpperCase(),
      getSurahName(record.surahNumber),
      record.startVerse.toString(),
      record.endVerse.toString(),
      record.scores.hafal.toString(),
      record.scores.fasoha.toString(),
      record.scores.tajwid.toString(),
      record.averageScore.toString(),
      record.grade,
      record.teacherName || '-',
      record.date,
      record.notes || '-'
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `ledger_nilai_tahfidz_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
