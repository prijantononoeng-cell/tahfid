import React from 'react';
import { Student, AssessmentRecord } from '../types';
import { SURAH_DATABASE } from '../surahs';
import { 
  ArrowLeft, 
  User, 
  Calendar, 
  Clock, 
  ChevronRight, 
  Plus, 
  BookOpen, 
  FileText, 
  AlertTriangle,
  Award, 
  Bookmark,
  Sparkles,
  BarChart,
  Grid,
  Printer
} from 'lucide-react';
import { motion } from 'motion/react';

interface StudentDetailsProps {
  student: Student;
  assessments: AssessmentRecord[];
  onBack: () => void;
  onNewAssessment: (studentId: string) => void;
  onPrintReport?: (studentId: string) => void;
}

export default function StudentDetails({ student, assessments, onBack, onNewAssessment, onPrintReport }: StudentDetailsProps) {

  // Filter assessments for this specific student
  const studentAssessments = [...assessments]
    .filter(a => a.studentId === student.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalSessions = studentAssessments.length;

  // Calculate Averages for this student
  const avgScores = totalSessions > 0
    ? {
        hafal: Math.round(studentAssessments.reduce((sum, a) => sum + a.scores.hafal, 0) / totalSessions),
        fasoha: Math.round(studentAssessments.reduce((sum, a) => sum + a.scores.fasoha, 0) / totalSessions),
        tajwid: Math.round(studentAssessments.reduce((sum, a) => sum + a.scores.tajwid, 0) / totalSessions)
      }
    : { hafal: 0, fasoha: 0, tajwid: 0 };

  const finalAvg = totalSessions > 0
    ? parseFloat((studentAssessments.reduce((sum, a) => sum + a.averageScore, 0) / totalSessions).toFixed(1))
    : 0;

  // Grade classification
  const getOverallGrade = (score: number) => {
    if (score >= 91) return { text: 'Mumtaz (Istimewa)', color: 'text-emerald-700 bg-emerald-50 border-emerald-250', desc: 'Hafalan sangat kokoh, fasih, dan tajwid sempurna.' };
    if (score >= 81) return { text: 'Jayyid Jiddan (Sangat Baik)', color: 'text-teal-700 bg-teal-50 border-teal-250', desc: 'Hafalan lancar, makhraj baik, tajwid rapi.' };
    if (score >= 71) return { text: 'Jayyid (Baik)', color: 'text-sky-700 bg-sky-50 border-sky-250', desc: 'Hafalan baik, beberapa catatan kecil makhraj/tajwid.' };
    if (score >= 61) return { text: 'Maqbul (Cukup)', color: 'text-amber-700 bg-amber-50 border-amber-250', desc: 'Perlu banyak berlatih murojaah dan ketelitian aturan.' };
    if (score > 0) return { text: 'Rasib (Kurang)', color: 'text-rose-700 bg-rose-50 border-rose-250', desc: 'Memerlukan pembimbingan intensif dan pengulangan ayat.' };
    return { text: 'Belum Terbaca', color: 'text-slate-400 bg-slate-50 border-slate-200', desc: 'Belum merampungkan ujian setoran pertama.' };
  };

  const gradeInfo = getOverallGrade(finalAvg);

  // Map of memorized Surahs
  // We can treat a Surah as "memorized" if the student has setoran with average score >= 71
  // We'll create a dictionary of surah number -> highest score matching
  const surahProgressMap = studentAssessments.reduce((acc, curr) => {
    const prev = acc[curr.surahNumber] || 0;
    if (curr.averageScore > prev) {
      acc[curr.surahNumber] = curr.averageScore;
    }
    return acc;
  }, {} as Record<number, number>);

  const getSurahDetails = (num: number) => {
    return SURAH_DATABASE.find(s => s.number === num);
  };

  const getSurahProgressColor = (score: number | undefined) => {
    if (!score) return 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100/50';
    if (score >= 91) return 'bg-emerald-500 text-white border-emerald-600 hover:bg-emerald-600';
    if (score >= 81) return 'bg-teal-500 text-white border-teal-600 hover:bg-teal-600';
    if (score >= 71) return 'bg-sky-500 text-white border-sky-600 hover:bg-sky-600';
    return 'bg-amber-500 text-white border-amber-600 hover:bg-amber-600';
  };

  return (
    <div id="student-detail-view" className="space-y-6">
      
      {/* Top Header Navigation Line */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
        <button
          id="back-to-list-btn"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors py-1 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          Kembali ke Daftar Santri
        </button>
        
        <div className="flex gap-2 w-full sm:w-auto justify-end">
          {onPrintReport && (
            <button
              id="print-student-pdf-btn"
              onClick={() => onPrintReport(student.id)}
              className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 border border-slate-205 dark:border-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Cetak Rapor Santri ke Fail PDF / Kertas A4"
            >
              <Printer className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Cetak Rapor (PDF)</span>
            </button>
          )}

          <button
            id="detail-action-setoran-btn"
            onClick={() => onNewAssessment(student.id)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/10"
          >
            <Plus className="w-4.5 h-4.5 text-emerald-100" />
            <span>Input Sesi Nilai</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Student Identity + Global Score Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Identity & Status */}
        <div className="space-y-6">
          {/* Identity Card */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm relative overflow-hidden">
            {/* Top decorative gradient line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-600" />
            
            <div className="flex items-center gap-4 mt-2">
              <div className={`p-4 rounded-2xl border ${
                student.gender === 'L' 
                  ? 'bg-sky-50 text-sky-600 border-sky-150' 
                  : 'bg-rose-50 text-rose-600 border-rose-150'
              }`}>
                <User className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">Profil Santri</span>
                <h2 id="student-detail-name" className="text-xl font-bold text-slate-800 tracking-wide mt-0.5">{student.name}</h2>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md inline-block mt-1">
                  {student.classGroup}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3.5 border-t border-slate-100 pt-5 text-sm">
              {student.nis && (
                <div className="flex justify-between items-center text-slate-600">
                  <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">NISN / ID</span>
                  <span className="font-mono font-bold text-slate-700">{student.nis}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-slate-600">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Jenis Kelamin</span>
                <span className="font-semibold text-slate-700">{student.gender === 'L' ? 'Ikhwan (Laki-laki)' : 'Akhwat (Perempuan)'}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Terdaftar Pada</span>
                <span className="font-semibold text-slate-700 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {student.createdAt}
                </span>
              </div>
              
              {student.notes && (
                <div className="space-y-1 pt-2">
                  <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Catatan Ustaz/ah</span>
                  <div className="bg-slate-50 border border-slate-100 italic p-3 rounded-xl text-xs text-slate-500 leading-relaxed">
                    "{student.notes}"
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Performance Summary Card */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Predikat Perkembangan</h3>
              <Sparkles className="w-4.5 h-4.5 text-amber-500" />
            </div>

            <div className="text-center py-6 bg-slate-50/50 rounded-3xl border border-slate-100">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Rata-rata Akumulatif</span>
              <span className="text-4xl md:text-5xl font-extrabold text-slate-800 mt-2 block tracking-tight">
                {finalAvg > 0 ? finalAvg : '-'}
              </span>
              
              <div className={`mt-4 mx-4 py-1.5 px-3 border rounded-xl font-bold text-xs ${gradeInfo.color} inline-block shadow-sm`}>
                {gradeInfo.text}
              </div>
              <p className="text-xs text-slate-500 mt-3 px-4 leading-relaxed font-light">
                {gradeInfo.desc}
              </p>
            </div>

            <div className="mt-5 space-y-4 pt-4 border-t border-slate-100">
              {/* Hafal Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Hafal (Keutuhan)</span>
                  <span>{avgScores.hafal}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${avgScores.hafal}%` }} />
                </div>
              </div>

              {/* Fasoha Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Fasoha (Kefasihan)</span>
                  <span>{avgScores.fasoha}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-teal-500 h-full rounded-full" style={{ width: `${avgScores.fasoha}%` }} />
                </div>
              </div>

              {/* Tajwid Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Tajwid (Hukum)</span>
                  <span>{avgScores.tajwid}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-sky-500 h-full rounded-full" style={{ width: `${avgScores.tajwid}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Progress Map and History */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Visual Quran Progress Map (Focuses on Juz 30 which contains 37 Surahs, but expandable/filterable) */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <Grid className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-sans font-bold text-slate-800 text-lg">Peta Setoran Surah (Juz 30)</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">Status dan nilai terbaik untuk setiap Surah Juz Amma (78-114)</p>
              </div>
              <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                <span className="flex items-center gap-1 bg-slate-50 border border-slate-100 text-slate-500 px-2 py-1 rounded">
                  <span className="w-2 h-2 rounded-full bg-slate-200 block" /> Belum
                </span>
                <span className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 text-emerald-700 px-2 py-1 rounded">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 block" /> Mumtaz
                </span>
                <span className="flex items-center gap-1 bg-teal-50 border border-teal-100 text-teal-700 px-2 py-1 rounded">
                  <span className="w-2 h-2 rounded-full bg-teal-500 block" /> J. Jiddan
                </span>
                <span className="flex items-center gap-1 bg-sky-50 border border-sky-100 text-sky-700 px-2 py-1 rounded">
                  <span className="w-2 h-2 rounded-full bg-sky-500 block" /> Jayyid
                </span>
              </div>
            </div>

            <div id="surah-grid-map" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              {SURAH_DATABASE.filter(s => s.number >= 78).map((surah) => {
                const score = surahProgressMap[surah.number];
                return (
                  <div 
                    key={surah.number}
                    className={`border p-2.5 rounded-xl transition-all text-left flex flex-col justify-between h-[76px] ${getSurahProgressColor(score)}`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] uppercase font-mono tracking-wider opacity-80 leading-none">
                        No. {surah.number}
                      </span>
                      <span className="text-xs font-bold leading-none font-sans" dir="rtl">
                        {surah.arabicName}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold leading-tight truncate">{surah.name}</h4>
                      <div className="flex justify-between items-center mt-1 pt-1 opacity-90 text-[9px] border-t border-white/10">
                        <span>{surah.totalVerses} Ayat</span>
                        <span className="font-bold">
                          {score ? `Nilai: ${Math.round(score)}` : 'Belum'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Assessment Chronological Timeline */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="w-5 h-5 text-emerald-600" />
              <h3 className="font-sans font-bold text-slate-800 text-lg">Riwayat Penilaian ({totalSessions} Sesi)</h3>
            </div>

            {studentAssessments.length === 0 ? (
              <div className="py-12 border-2 border-dashed border-slate-150 rounded-2xl text-center text-slate-400 text-sm flex flex-col items-center justify-center gap-2">
                <Bookmark className="w-8 h-8 text-slate-300" />
                <p>Belum ada catatan setoran atau ujian untuk santri ini.</p>
                <button 
                  onClick={() => onNewAssessment(student.id)}
                  className="mt-2 text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 cursor-pointer"
                >
                  Mulai Input Setoran Pertama
                </button>
              </div>
            ) : (
              <div id="assessment-timeline" className="space-y-6 relative before:absolute before:inset-y-1 before:left-3.5 before:w-0.5 before:bg-slate-100">
                {studentAssessments.map((record) => {
                  const surah = getSurahDetails(record.surahNumber);
                  return (
                    <div key={record.id} className="relative pl-10 group">
                      
                      {/* Timeline dot */}
                      <span className="absolute left-1.5 top-2.5 w-4 h-4 rounded-full border-2 border-white bg-emerald-500 shadow-sm ring-4 ring-emerald-50 group-hover:scale-110 transition-transform" />

                      <div className="bg-white border border-slate-100 group-hover:border-slate-200 hover:shadow-md/5 rounded-3xl p-5 transition-all">
                        
                        {/* Entry Header */}
                        <div className="flex flex-col sm:flex-row gap-2 justify-between items-start sm:items-center">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border ${
                              record.type === 'setoran' ? 'bg-indigo-50 text-indigo-700 border-indigo-150' :
                              record.type === 'murojaah' ? 'bg-amber-50 text-amber-700 border-amber-150' : 
                              'bg-rose-50 text-rose-700 border-rose-150'
                            }`}>
                              {record.type}
                            </span>
                            <h4 className="text-sm font-extrabold text-slate-800">
                              {surah?.number}. {surah?.name} (Ayat {record.startVerse} - {record.endVerse})
                            </h4>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-500 font-mono flex items-center gap-1 shrink-0">
                              <Calendar className="w-3.5 h-3.5" />
                              {record.date}
                            </span>
                          </div>
                        </div>

                        {/* Detailed Score breakdown */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                            <span className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">Hafal</span>
                            <span className="text-sm font-bold text-slate-700">{record.scores.hafal}</span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                            <span className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">Fasoha</span>
                            <span className="text-sm font-bold text-slate-700">{record.scores.fasoha}</span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                            <span className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">Tajwid</span>
                            <span className="text-sm font-bold text-slate-700">{record.scores.tajwid}</span>
                          </div>
                          <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100 text-center">
                            <span className="block text-[10px] font-semibold text-emerald-800 uppercase tracking-wider">Rata-rata</span>
                            <span className="text-sm font-extrabold text-emerald-700">{record.averageScore}</span>
                          </div>
                        </div>

                        {/* Mistakes Section if they exist */}
                        {((record.errors.hafal && record.errors.hafal.length > 0) || 
                          (record.errors.fasoha && record.errors.fasoha.length > 0) || 
                          (record.errors.tajwid && record.errors.tajwid.length > 0)) && (
                          <div className="mt-4 p-3 bg-slate-50/50 border border-slate-100 rounded-xl space-y-2">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              Catatan Kesulitan / Typologi Kesalahan:
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs leading-relaxed">
                              {record.errors.hafal && record.errors.hafal.length > 0 && (
                                <div>
                                  <span className="font-bold text-amber-800 block">Hafal:</span>
                                  <ul className="list-disc list-inside text-slate-500 space-y-0.5 text-[11px] mt-0.5">
                                    {record.errors.hafal.map((err, i) => <li key={i}>{err}</li>)}
                                  </ul>
                                </div>
                              )}
                              {record.errors.fasoha && record.errors.fasoha.length > 0 && (
                                <div>
                                  <span className="font-bold text-teal-800 block">Fasoha:</span>
                                  <ul className="list-disc list-inside text-slate-500 space-y-0.5 text-[11px] mt-0.5">
                                    {record.errors.fasoha.map((err, i) => <li key={i}>{err}</li>)}
                                  </ul>
                                </div>
                              )}
                              {record.errors.tajwid && record.errors.tajwid.length > 0 && (
                                <div>
                                  <span className="font-bold text-sky-800 block">Tajwid:</span>
                                  <ul className="list-disc list-inside text-slate-500 space-y-0.5 text-[11px] mt-0.5">
                                    {record.errors.tajwid.map((err, i) => <li key={i}>{err}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Note & Teacher */}
                        <div className="mt-4 pt-3 border-t border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                          {record.notes ? (
                            <p className="text-slate-600 font-light flex-1">
                              <span className="font-semibold">Catatan evaluasi:</span> "{record.notes}"
                            </p>
                          ) : (
                            <span className="text-slate-450 italic">Tidak ada catatan tertulis.</span>
                          )}
                          <span className="text-slate-500 bg-slate-50 border border-slate-100 px-3 py-1 rounded-lg shrink-0 font-medium">
                            Penguji: {record.teacherName}
                          </span>
                        </div>
                        
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
