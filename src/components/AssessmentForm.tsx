import React, { useState, useEffect } from 'react';
import { Student, AssessmentRecord, AssessmentErrors, AppUser } from '../types';
import { SURAH_DATABASE } from '../surahs';
import { 
  BookOpen, 
  User, 
  Sliders, 
  HelpCircle, 
  Save, 
  Check, 
  AlertCircle,
  FileText,
  BookmarkCheck,
  Award,
  ChevronDown,
  Filter
} from 'lucide-react';
import { motion } from 'motion/react';

interface AssessmentFormProps {
  students: Student[];
  initialStudentId?: string;
  onSaveAssessment: (assessment: Omit<AssessmentRecord, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
  activeUser?: AppUser;
}

export default function AssessmentForm({ students, initialStudentId, onSaveAssessment, onCancel, activeUser }: AssessmentFormProps) {
  // --- Form States ---
  const [selectedStudentId, setSelectedStudentId] = useState(initialStudentId || '');
  const [selectedClassGroup, setSelectedClassGroup] = useState<string>('Semua');
  const [assessmentType, setAssessmentType] = useState<'setoran' | 'murojaah' | 'ujian'>('setoran');

  // Unique list of Classes / Halaqah for filtering students
  const uniqueClasses = ['Semua', ...Array.from(new Set(students.map(s => s.classGroup).filter(Boolean)))];
  
  const [surahKeyword, setSurahKeyword] = useState('');
  const [selectedSurahNumber, setSelectedSurahNumber] = useState(78); // default to An-Naba'
  const [startVerse, setStartVerse] = useState(1);
  const [endVerse, setEndVerse] = useState(10);
  
  // Custom Evaluator Score States (0-100)
  const [scoreHafal, setScoreHafal] = useState<number>(90);
  const [scoreFasoha, setScoreFasoha] = useState<number>(90);
  const [scoreTajwid, setScoreTajwid] = useState<number>(90);

  // Error Checklist States
  const [errorsHafal, setErrorsHafal] = useState<string[]>([]);
  const [errorsFasoha, setErrorsFasoha] = useState<string[]>([]);
  const [errorsTajwid, setErrorsTajwid] = useState<string[]>([]);

  const [notes, setNotes] = useState('');
  const [teacherName, setTeacherName] = useState(() => activeUser?.name || localStorage.getItem('default_teacher') || 'Ustadz Ahmad');

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  const [showSurahDropdown, setShowSurahDropdown] = useState(false);

  // Save teacher name to localstorage
  useEffect(() => {
    localStorage.setItem('default_teacher', teacherName);
  }, [teacherName]);

  // Adjust default endVerse on surah change
  const currentSurah = SURAH_DATABASE.find(s => s.number === selectedSurahNumber) || SURAH_DATABASE[77]; // default An-Naba
  
  useEffect(() => {
    setStartVerse(1);
    setEndVerse(Math.min(10, currentSurah.totalVerses));
  }, [selectedSurahNumber]);

  // Handle Surah Select
  const handleSelectSurah = (surahNum: number) => {
    setSelectedSurahNumber(surahNum);
    const surah = SURAH_DATABASE.find(s => s.number === surahNum);
    if (surah) {
      setSurahKeyword(surah.name);
    }
    setShowSurahDropdown(false);
  };

  // Filter Surah options
  const filteredSurahs = SURAH_DATABASE.filter(surah => 
    surah.name.toLowerCase().includes(surahKeyword.toLowerCase()) || 
    surah.number.toString().includes(surahKeyword)
  );

  // Common Mistakes Template (Checklists)
  const MASTER_ERRORS = {
    hafal: [
      { id: 'h1', text: 'Tersendat di tengah ayat (ragu)', penalty: 3 },
      { id: 'h2', text: 'Lupa kelanjutan ayat', penalty: 5 },
      { id: 'h3', text: 'Tertukar ayat mirip / Mutasyabihah', penalty: 5 },
      { id: 'h4', text: 'Butuh dipancing ustadz > 3x', penalty: 8 },
      { id: 'h5', text: 'Terlewat satu atau beberapa ayat', penalty: 10 }
    ],
    fasoha: [
      { id: 'f1', text: 'Makhraj huruf kurang tepat', penalty: 3 },
      { id: 'f2', text: 'Kelancaran terbata-bata', penalty: 4 },
      { id: 'f3', text: 'Nafas tidak teratur / waqaf salah', penalty: 3 },
      { id: 'f4', text: 'Lahn Jali (Salah baris mengubah arti)', penalty: 8 }
    ],
    tajwid: [
      { id: 't1', text: 'Idgham kurang dengung', penalty: 3 },
      { id: 't2', text: 'Dengung ghunnah kurang lama', penalty: 3 },
      { id: 't3', text: 'Hukum Mad kurang panjang (thabi’i/wajib)', penalty: 3 },
      { id: 't4', text: 'Qalqalah kurang jelas / mengayun', penalty: 2 },
      { id: 't5', text: 'Ikhfa disamarkan kurang sempurna', penalty: 2 }
    ]
  };

  // Error Checklist Toggle Helpers
  const handleToggleError = (category: 'hafal' | 'fasoha' | 'tajwid', errorText: string, penalty: number) => {
    if (category === 'hafal') {
      if (errorsHafal.includes(errorText)) {
        setErrorsHafal(prev => prev.filter(e => e !== errorText));
        setScoreHafal(prev => Math.min(100, prev + penalty));
      } else {
        setErrorsHafal(prev => [...prev, errorText]);
        setScoreHafal(prev => Math.max(20, prev - penalty));
      }
    } else if (category === 'fasoha') {
      if (errorsFasoha.includes(errorText)) {
        setErrorsFasoha(prev => prev.filter(e => e !== errorText));
        setScoreFasoha(prev => Math.min(100, prev + penalty));
      } else {
        setErrorsFasoha(prev => [...prev, errorText]);
        setScoreFasoha(prev => Math.max(20, prev - penalty));
      }
    } else {
      if (errorsTajwid.includes(errorText)) {
        setErrorsTajwid(prev => prev.filter(e => e !== errorText));
        setScoreTajwid(prev => Math.min(100, prev + penalty));
      } else {
        setErrorsTajwid(prev => [...prev, errorText]);
        setScoreTajwid(prev => Math.max(20, prev - penalty));
      }
    }
  };

  // Real-time calculated aggregate average
  const averageScore = parseFloat(((scoreHafal + scoreFasoha + scoreTajwid) / 3).toFixed(1));

  // Determine Grade
  const getGrade = (score: number) => {
    if (score >= 91) return { key: 'Mumtaz', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (score >= 81) return { key: 'Jayyid Jiddan', color: 'bg-teal-50 text-teal-700 border-teal-250' };
    if (score >= 71) return { key: 'Jayyid', color: 'bg-sky-50 text-sky-700 border-sky-200' };
    if (score >= 61) return { key: 'Maqbul', color: 'bg-amber-50 text-amber-700 border-amber-200' };
    return { key: 'Rasib', color: 'bg-rose-50 text-rose-700 border-rose-250' };
  };

  const currentGrade = getGrade(averageScore);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) {
      alert('Pilih santri terlebih dahulu.');
      return;
    }
    if (startVerse < 1 || endVerse < 1) {
      alert('Ayat harus bernilai minimal 1.');
      return;
    }
    if (endVerse < startVerse) {
      alert('Ayat selesai tidak boleh kurang dari ayat mulai.');
      return;
    }
    if (endVerse > currentSurah.totalVerses) {
      alert(`Ayat selesai melebihi batas ayat Surah ini (${currentSurah.totalVerses}).`);
      return;
    }

    onSaveAssessment({
      studentId: selectedStudentId,
      type: assessmentType,
      surahNumber: selectedSurahNumber,
      startVerse,
      endVerse,
      scores: {
        hafal: scoreHafal,
        fasoha: scoreFasoha,
        tajwid: scoreTajwid
      },
      errors: {
        hafal: errorsHafal,
        fasoha: errorsFasoha,
        tajwid: errorsTajwid
      },
      averageScore,
      grade: currentGrade.key as any,
      notes,
      teacherName,
      date
    });
  };

  return (
    <div id="assessment-form-view" className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm">
      
      {/* Form header title */}
      <h2 id="evaluator-form-header" className="text-xl font-sans font-bold text-slate-800">
        Panel Evaluasi & Penilaian Khas Tahfidz
      </h2>
      <p className="text-xs text-slate-500 mt-1">
        Masukkan nilai setoran atau ujian santri di bawah ini. Sempurnakan dengan mencentang model kesalahan khas untuk analisis akurat.
      </p>

      {/* Sub menu: Button Kelas Filter */}
      <div id="class-submenu-container" className="mt-4 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Sub-Menu Filter Kelas:</span>
        </div>
        <div className="relative min-w-[220px]">
          <select
            id="class-filter-select"
            value={selectedClassGroup}
            onChange={(e) => {
              const cls = e.target.value;
              setSelectedClassGroup(cls);
              // If a student is currently selected, check if they match the filtered class
              if (cls !== 'Semua') {
                const currentStudent = students.find(s => s.id === selectedStudentId);
                if (currentStudent && currentStudent.classGroup !== cls) {
                  setSelectedStudentId(''); // reset student selection if they don't belong to selected class block
                }
              }
            }}
            className="w-full pl-3.5 pr-10 py-2 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 cursor-pointer appearance-none shadow-sm transition-all"
          >
            {uniqueClasses.map(cls => (
              <option key={cls} value={cls}>
                {cls === 'Semua' ? 'Menampilkan Semua Kelas' : `Kelas: ${cls}`}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-450">
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-8">
        
        {/* SECTION 1: Setup Identitas */}
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <User className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-slate-700 text-sm uppercase tracking-wider">1. Identitas Sesi Setoran</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Student selection field */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest block">Santri / Murid *</label>
              <select
                id="form-student-select"
                required
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 font-sans text-slate-700 cursor-pointer"
              >
                <option value="">-- Pilih {selectedClassGroup === 'Semua' ? 'Santri' : 'Santri ' + selectedClassGroup} --</option>
                {students
                  .filter(s => selectedClassGroup === 'Semua' || s.classGroup === selectedClassGroup)
                  .map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.classGroup})
                    </option>
                  ))}
              </select>
            </div>

            {/* Assessment Type Select field */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest block">Model Penilaian *</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-50 border border-slate-200 rounded-xl">
                {[
                  { key: 'setoran', label: 'Setoran' },
                  { key: 'murojaah', label: 'Murojaah' },
                  { key: 'ujian', label: 'Ujian' }
                ].map(type => (
                  <button
                    key={type.key}
                    type="button"
                    onClick={() => setAssessmentType(type.key as any)}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      assessmentType === type.key
                        ? 'bg-white shadow-sm text-emerald-700 border-none scale-[1.02]'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Assessment Date field */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest block">Tanggal Evaluasi</label>
              <input
                id="form-date-input"
                required
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 font-sans text-slate-700"
              />
            </div>

          </div>
        </div>

        {/* SECTION 2: Pemilihan Surah & Ayat */}
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-slate-700 text-sm uppercase tracking-wider">2. Rincian Surat & Batas Ayat</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            
            {/* Searchable Surah select layout */}
            <div className="space-y-1 relative">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest block">Surah Al-Quran</label>
              
              <div 
                className="flex justify-between items-center w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl hover:border-slate-350 cursor-pointer text-slate-700"
                onClick={() => {
                  setSurahKeyword('');
                  setShowSurahDropdown(!showSurahDropdown);
                }}
              >
                <span>{currentSurah.number}. {currentSurah.name} ({currentSurah.arabicName})</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </div>

              {showSurahDropdown && (
                <div id="surah-autocomplete-list" className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-150 rounded-xl shadow-xl z-30 max-h-60 overflow-y-auto p-2 space-y-1">
                  <input
                    type="text"
                    placeholder="Ketik surat (misal: Mulk, Naba)..."
                    value={surahKeyword}
                    onChange={(e) => setSurahKeyword(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-emerald-500 mb-2 sticky top-0 bg-white"
                  />
                  {filteredSurahs.map(s => (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => handleSelectSurah(s.number)}
                      className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors flex justify-between items-center cursor-pointer ${
                        s.number === selectedSurahNumber ? 'bg-emerald-50 text-emerald-800' : 'text-slate-700'
                      }`}
                    >
                      <span>{s.number}. {s.name} ({s.translation})</span>
                      <span className="font-mono text-[10px] bg-slate-150 px-1.5 py-0.5 rounded opacity-85">{s.arabicName}</span>
                    </button>
                  ))}
                  {filteredSurahs.length === 0 && (
                    <div className="py-3 text-center text-xs text-slate-400">Surat tidak ditemukan</div>
                  )}
                </div>
              )}
            </div>

            {/* Start Verse range input */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest block">Dari Ayat</label>
              <input
                id="form-start-verse"
                required
                type="number"
                min={1}
                max={currentSurah.totalVerses}
                value={startVerse}
                onChange={(e) => setStartVerse(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 text-slate-750 font-mono"
              />
            </div>

            {/* End Verse range input */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest block">Sampai Ayat (Maks: {currentSurah.totalVerses})</label>
              <input
                id="form-end-verse"
                required
                type="number"
                min={startVerse}
                max={currentSurah.totalVerses}
                value={endVerse}
                onChange={(e) => setEndVerse(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 text-slate-750 font-mono"
              />
            </div>

          </div>
        </div>

        {/* SECTION 3: Custom Assessment Sliders */}
        <div className="space-y-6">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <Sliders className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-slate-700 text-sm uppercase tracking-wider">3. Evaluasi Kriteria Khusus (Hafal, Fasoha, Tajwid)</h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* CRITERIA A: HAFAL */}
            <div className="space-y-4 border border-slate-100 p-5 rounded-3xl bg-slate-50/25 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-extrabold text-xs">01</span>
                  <span className="font-extrabold text-xs md:text-sm text-slate-800 uppercase tracking-tight">Hafal (Ingatan)</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 shrink-0">1/3</span>
              </div>

              {/* Slider Controller */}
              <div className="space-y-2 mt-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-xs text-slate-400 font-medium">Nilai Keutuhan</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scoreHafal}
                    onChange={(e) => setScoreHafal(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-16 text-center font-bold text-slate-700 border border-slate-250 py-0.5 rounded-lg text-sm bg-white"
                  />
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={scoreHafal}
                  onChange={(e) => setScoreHafal(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

              {/* Checkbox mistakes template */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Daftar Kesalahan (Potong otomatis-opsional):</span>
                <div className="space-y-1.5">
                  {MASTER_ERRORS.hafal.map(err => {
                    const isChecked = errorsHafal.includes(err.text);
                    return (
                      <label key={err.id} className="flex items-start gap-2.5 text-xs text-slate-600 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleError('hafal', err.text, err.penalty)}
                          className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-100 cursor-pointer"
                        />
                        <span>{err.text} (<span className="text-amber-700 font-medium">-{err.penalty}</span>)</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CRITERIA B: FASOHA */}
            <div className="space-y-4 border border-slate-100 p-5 rounded-3xl bg-slate-50/25 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-extrabold text-xs">02</span>
                  <span className="font-extrabold text-xs md:text-sm text-slate-800 uppercase tracking-tight">Fasoha (Fasih)</span>
                </div>
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100 shrink-0">1/3</span>
              </div>

              {/* Slider Controller */}
              <div className="space-y-2 mt-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-xs text-slate-400 font-medium">Nilai Artikulasi</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scoreFasoha}
                    onChange={(e) => setScoreFasoha(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-16 text-center font-bold text-slate-700 border border-slate-250 py-0.5 rounded-lg text-sm bg-white"
                  />
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={scoreFasoha}
                  onChange={(e) => setScoreFasoha(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-teal-600"
                />
              </div>

              {/* Checkbox mistakes template */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Daftar Kesalahan (Potong otomatis-opsional):</span>
                <div className="space-y-1.5">
                  {MASTER_ERRORS.fasoha.map(err => {
                    const isChecked = errorsFasoha.includes(err.text);
                    return (
                      <label key={err.id} className="flex items-start gap-2.5 text-xs text-slate-600 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleError('fasoha', err.text, err.penalty)}
                          className="mt-0.5 rounded text-teal-600 focus:ring-teal-100 cursor-pointer"
                        />
                        <span>{err.text} (<span className="text-amber-700 font-medium">-{err.penalty}</span>)</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CRITERIA C: TAJWID */}
            <div className="space-y-4 border border-slate-100 p-5 rounded-3xl bg-slate-50/25 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-extrabold text-xs">03</span>
                  <span className="font-extrabold text-xs md:text-sm text-slate-800 uppercase tracking-tight">Tajwid (Kaidah)</span>
                </div>
                <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100 shrink-0">1/3</span>
              </div>

              {/* Slider Controller */}
              <div className="space-y-2 mt-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-xs text-slate-400 font-medium">Nilai Kaidah</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scoreTajwid}
                    onChange={(e) => setScoreTajwid(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-16 text-center font-bold text-slate-700 border border-slate-250 py-0.5 rounded-lg text-sm bg-white"
                  />
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={scoreTajwid}
                  onChange={(e) => setScoreTajwid(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-sky-600"
                />
              </div>

              {/* Checkbox mistakes template */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Daftar Kesalahan (Potong otomatis-opsional):</span>
                <div className="space-y-1.5">
                  {MASTER_ERRORS.tajwid.map(err => {
                    const isChecked = errorsTajwid.includes(err.text);
                    return (
                      <label key={err.id} className="flex items-start gap-2.5 text-xs text-slate-600 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleError('tajwid', err.text, err.penalty)}
                          className="mt-0.5 rounded text-sky-600 focus:ring-sky-100 cursor-pointer"
                        />
                        <span>{err.text} (<span className="text-amber-700 font-medium">-{err.penalty}</span>)</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* AGGREGATE DISPLAY BOX PANEL */}
        <div className="bg-slate-55 border border-slate-200 p-6 rounded-3xl flex flex-col md:flex-row gap-6 justify-between items-center shadow-inner">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-white border border-slate-150 rounded-2xl text-emerald-600 shadow-sm shrink-0">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Nilai Akhir Terkalkulasi</span>
              <div className="flex items-baseline gap-2 mt-1">
                <h4 className="text-3xl md:text-4xl font-black text-slate-800 font-mono leading-none">{averageScore}</h4>
                <span className="text-xs text-slate-400 font-bold">/ 100</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <div className="text-right hidden sm:block">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Predikat Klasifikasi</span>
              <span className="text-[11px] text-slate-500 font-medium">Berdasarkan rata-rata evaluasi</span>
            </div>
            
            <div className={`p-4 rounded-2xl border text-center font-bold text-sm shrink-0 min-w-36 shadow-sm ${currentGrade.color}`}>
              {currentGrade.key}
            </div>
          </div>
        </div>

        {/* SECTION 4: Teacher Name & Notes */}
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <FileText className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-slate-700 text-sm uppercase tracking-wider">4. Penutup Sesi & Administrasi</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1 md:col-span-1">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest block">Nama Ustaz / Penguji *</label>
              <input
                id="form-teacher-name"
                required
                type="text"
                placeholder="Contoh: Ustadz Fauzi"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-55 text-slate-700 placeholder:text-slate-400 font-sans"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest block">Catatan Tambahan Evaluasi</label>
              <input
                id="form-assessment-notes"
                type="text"
                placeholder="Misal: Kurang mantap waqaf di ayat 7, perlu diulang murojaah besok pagi..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-55 text-slate-700 placeholder:text-slate-400 font-sans"
              />
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON ACTIONS */}
        <div className="flex gap-3 pt-6 border-t border-slate-100 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-xl text-sm transition-colors cursor-pointer"
          >
            Batal & Kembali
          </button>
          
          <button
            type="submit"
            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/15"
          >
            <Save className="w-5 h-5 animate-pulse" />
            Simpan Hasil Evaluasi
          </button>
        </div>

      </form>
    </div>
  );
}
