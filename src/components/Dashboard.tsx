import React from 'react';
import { Student, AssessmentRecord } from '../types';
import { SURAH_DATABASE } from '../surahs';
import { 
  Users, 
  BookOpen, 
  Award, 
  TrendingUp, 
  Calendar, 
  CheckCircle, 
  User, 
  BookMarked,
  Clock,
  ArrowRight
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  students: Student[];
  assessments: AssessmentRecord[];
  onNavigate: (tab: 'siswa' | 'penilaian' | 'riwayat') => void;
  onSelectStudent: (studentId: string) => void;
}

export default function Dashboard({ students, assessments, onNavigate, onSelectStudent }: DashboardProps) {
  // Calculators
  const totalStudents = students.length;
  const totalAssessments = assessments.length;
  
  // Average Score
  const averageScore = totalAssessments > 0
    ? parseFloat((assessments.reduce((sum, r) => sum + r.averageScore, 0) / totalAssessments).toFixed(1))
    : 0;

  // Criteria Averages
  const avgHafal = totalAssessments > 0
    ? Math.round(assessments.reduce((sum, r) => sum + r.scores.hafal, 0) / totalAssessments)
    : 0;
  const avgFasoha = totalAssessments > 0
    ? Math.round(assessments.reduce((sum, r) => sum + r.scores.fasoha, 0) / totalAssessments)
    : 0;
  const avgTajwid = totalAssessments > 0
    ? Math.round(assessments.reduce((sum, r) => sum + r.scores.tajwid, 0) / totalAssessments)
    : 0;

  // Grade Counts
  const gradeCounts = assessments.reduce((acc, current) => {
    acc[current.grade] = (acc[current.grade] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Last 5 assessments
  const recentAssessments = [...assessments]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const getSurahName = (num: number) => {
    const surah = SURAH_DATABASE.find(s => s.number === num);
    return surah ? `${surah.number}. ${surah.name}` : `Surah ${num}`;
  };

  const getStudentName = (id: string) => {
    const student = students.find(s => s.id === id);
    return student ? student.name : 'Siswa Terhapus';
  };

  const getStudentClass = (id: string) => {
    const student = students.find(s => s.id === id);
    return student ? student.classGroup : '';
  };

  // Grade badge styling
  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'Mumtaz': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Jayyid Jiddan': return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'Jayyid': return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Maqbul': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Rasib': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div id="dashboard-view" className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-radial from-emerald-800 to-teal-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden border border-emerald-700/50">
        {/* Decorative Islamic Geometric Outline via CSS overlay */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-center">
          <svg className="w-64 h-64" viewBox="0 0 100 100" fill="currentColor">
            <path d="M50 0 L65 35 L100 50 L65 65 L50 100 L35 65 L0 50 L35 35 Z" />
            <path d="M50 15 L59 41 L85 50 L59 59 L50 85 L41 59 L15 50 L41 41 Z" />
          </svg>
        </div>

        <div className="relative z-10 max-w-2xl">
          <span className="bg-emerald-555/40 text-emerald-200 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-500/30 backdrop-blur-md uppercase tracking-wider">
            Sistem Informasi Tahfidz
          </span>
          <h1 id="welcome-title" className="text-2xl md:text-4xl font-sans font-bold tracking-tight mt-3 text-white">
            Assalamu’alaikum, Ustaz / Ustazah
          </h1>
          <p className="text-emerald-100/90 text-sm md:text-base mt-2 font-light leading-relaxed">
            Selamat datang di portal administrasi Tahfidz Master. Kelola pendaftaran santri, evaluasi setoran harian, dan pantau grafik hafalan dengan kriteria khusus secara real-time.
          </p>
          <div className="flex flex-wrap gap-4 mt-6">
            <button 
              id="new-setoran-btn"
              onClick={() => onNavigate('penilaian')} 
              className="bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-white text-sm font-medium px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-950/40 transition-all flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Input Setoran Baru
            </button>
            <button 
              id="view-students-btn"
              onClick={() => onNavigate('siswa')}
              className="bg-emerald-950/60 hover:bg-emerald-900/40 border border-emerald-600/50 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all backdrop-blur-md flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              Kelola Santri
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Counter Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total Santri', value: totalStudents, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
          { icon: BookMarked, label: 'Total Setoran', value: totalAssessments, color: 'text-teal-600 bg-teal-50 border-teal-100' },
          { icon: Award, label: 'Nilai Rata-rata', value: averageScore > 0 ? `${averageScore}` : '-', color: 'text-sky-600 bg-sky-50 border-sky-100' },
          { icon: TrendingUp, label: 'Kelulusan Santri', value: totalAssessments > 0 ? `${Math.round(((assessments.filter(a => a.grade !== 'Rasib').length) / totalAssessments) * 100)}%` : '-', color: 'text-amber-600 bg-amber-50 border-amber-100' }
        ].map((card, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
          >
            <div className={`p-3.5 rounded-xl ${card.color.split(' ')[1]} ${card.color.split(' ')[0]} border`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{card.label}</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{card.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Layout Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Criteria Progress & Grades */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Custom Evaluation Analysis Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-sans font-semibold text-slate-800">Analisis Kriteria Penilaian</h2>
                <p className="text-xs text-slate-500 mt-0.5">Rata-rata kinerja hafalan berdasarkan kriteria khusus</p>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md border border-emerald-100 font-medium">Lengkap</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Hafal Criteria Chart Item */}
              <div className="flex flex-col items-center bg-slate-50/50 p-4 rounded-2xl border border-slate-100 text-center">
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="48" cy="48" r="40" className="stroke-slate-100" strokeWidth="6" fill="transparent" />
                    <circle 
                      cx="48" 
                      cy="48" 
                      r="40" 
                      className="stroke-emerald-600 transition-all duration-1000" 
                      strokeWidth="6" 
                      fill="transparent" 
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * avgHafal) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-xl font-bold text-slate-800">{avgHafal}%</span>
                </div>
                <h4 className="text-sm font-semibold text-slate-700 mt-3">Hafal</h4>
                <p className="text-xs text-slate-500 mt-1 px-2 leading-relaxed">
                  Penilaian keutuhan, kelancaran baris ayat, dan ingatan lirik Surah.
                </p>
              </div>

              {/* Fasoha Criteria Chart Item */}
              <div className="flex flex-col items-center bg-slate-50/50 p-4 rounded-2xl border border-slate-100 text-center">
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="48" cy="48" r="40" className="stroke-slate-100" strokeWidth="6" fill="transparent" />
                    <circle 
                      cx="48" 
                      cy="48" 
                      r="40" 
                      className="stroke-teal-600 transition-all duration-1000" 
                      strokeWidth="6" 
                      fill="transparent" 
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * avgFasoha) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-xl font-bold text-slate-800">{avgFasoha}%</span>
                </div>
                <h4 className="text-sm font-semibold text-slate-700 mt-3">Fasoha</h4>
                <p className="text-xs text-slate-500 mt-1 px-2 leading-relaxed">
                  Ketepatan makhraj huruf, kejelasan pelafalan, kelantangan, dan tarqi'.
                </p>
              </div>

              {/* Tajwid Criteria Chart Item */}
              <div className="flex flex-col items-center bg-slate-50/50 p-4 rounded-2xl border border-slate-100 text-center">
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="48" cy="48" r="40" className="stroke-slate-100" strokeWidth="6" fill="transparent" />
                    <circle 
                      cx="48" 
                      cy="48" 
                      r="40" 
                      className="stroke-sky-600 transition-all duration-1000" 
                      strokeWidth="6" 
                      fill="transparent" 
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * avgTajwid) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-xl font-bold text-slate-800">{avgTajwid}%</span>
                </div>
                <h4 className="text-sm font-semibold text-slate-700 mt-3">Tajwid</h4>
                <p className="text-xs text-slate-500 mt-1 px-2 leading-relaxed">
                  Penerapan kaidah Mad, Ghunnah, Idgham, Qalqalah, lkhfa, dan Waqaf-Ibtida'.
                </p>
              </div>
            </div>
          </div>

          {/* Grade Distribution Bar */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm overflow-hidden">
            <h2 className="text-lg font-sans font-semibold text-slate-800">Distribusi Predikat Penilaian</h2>
            <p className="text-xs text-slate-500 mt-0.5">Klasifikasi hasil berdasarkan standar penilaian Lembaga Tahfidz</p>
            
            {totalAssessments === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">Belum ada data penilaian untuk dianalisis</div>
            ) : (
              <div className="mt-6 space-y-4">
                {[
                  { name: 'Mumtaz (Istimewa: 91-100)', key: 'Mumtaz', color: 'bg-emerald-500' },
                  { name: 'Jayyid Jiddan (Amat Baik: 81-90)', key: 'Jayyid Jiddan', color: 'bg-teal-500' },
                  { name: 'Jayyid (Baik: 71-80)', key: 'Jayyid', color: 'bg-sky-500' },
                  { name: 'Maqbul (Cukup: 61-70)', key: 'Maqbul', color: 'bg-amber-500' },
                  { name: 'Rasib (Kurang: <61)', key: 'Rasib', color: 'bg-rose-500' }
                ].map((gradeItem, idx) => {
                  const count = gradeCounts[gradeItem.key] || 0;
                  const percent = Math.round((count / totalAssessments) * 100);
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-600">
                        <span>{gradeItem.name}</span>
                        <span>{count} Catatan ({percent}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`${gradeItem.color} h-full transition-all duration-1000`} 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activities Panel */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="text-lg font-sans font-semibold text-slate-800">Aktivitas Terakhir</h2>
                <p className="text-xs text-slate-500 mt-0.5">Penilaian setoran/ujian terbaru santri</p>
              </div>
              <button 
                id="view-all-riwayat-btn"
                onClick={() => onNavigate('riwayat')} 
                className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1 hover:underline cursor-pointer"
              >
                Semua
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentAssessments.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-sm flex flex-col items-center justify-center gap-2">
                <Calendar className="w-8 h-8 text-slate-300" />
                <p>Belum ada catatan aktivitas.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentAssessments.map((item, idx) => (
                  <div 
                    key={item.id} 
                    onClick={() => onSelectStudent(item.studentId)}
                    className="group border border-slate-50 hover:border-slate-200/80 hover:bg-slate-50/40 p-3 rounded-xl transition-all cursor-pointer flex items-start gap-3"
                  >
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5 group-hover:scale-105 transition-transform flex items-center justify-center">
                      <CheckCircle className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="text-sm font-bold text-slate-800 truncate leading-snug">{getStudentName(item.studentId)}</h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full shrink-0 ${getGradeColor(item.grade)}`}>
                          {item.grade}
                        </span>
                      </div>
                      <div className="flex gap-2 items-center text-xs text-slate-500 mt-1">
                        <span className="font-semibold text-slate-700">{getSurahName(item.surahNumber)}</span>
                        <span>•</span>
                        <span>Ayat {item.startVerse}-{item.endVerse}</span>
                      </div>
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-dashed border-slate-100">
                        <span className="text-[10px] text-slate-400 flex items-center gap-1.5 font-mono">
                          <Clock className="w-3 h-3" />
                          {item.date}
                        </span>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded leading-none">
                          Nilai: {item.averageScore}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 bg-slate-50/50 -mx-6 -mb-6 p-6 rounded-b-3xl">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold text-slate-700">Tahfidz Quran Master</span>
              <span className="font-mono text-[10px]">Versi 1.1 Stable</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
