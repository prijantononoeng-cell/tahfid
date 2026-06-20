import React, { useState } from 'react';
import { Student, AssessmentRecord } from '../types';
import { 
  Plus, 
  Search, 
  Filter, 
  User, 
  Trash2, 
  Edit3, 
  ChevronRight, 
  X, 
  UserPlus, 
  GraduationCap, 
  AlertCircle,
  Download,
  ClipboardList,
  Layers,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { exportStudentsToExcel } from '../utils/exportUtils';

interface StudentListProps {
  students: Student[];
  assessments: AssessmentRecord[];
  onAddStudent: (student: Omit<Student, 'id' | 'createdAt'>) => void;
  onAddStudentsBulk: (students: Omit<Student, 'id' | 'createdAt'>[]) => void;
  onEditStudent: (id: string, updated: Partial<Student>) => void;
  onDeleteStudent: (id: string) => void;
  onSelectStudent: (id: string) => void;
}

export default function StudentList({ 
  students, 
  assessments, 
  onAddStudent, 
  onAddStudentsBulk,
  onEditStudent, 
  onDeleteStudent, 
  onSelectStudent 
}: StudentListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('Semua');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isBulkAddOpen, setIsBulkAddOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  // Form States
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'L' | 'P'>('L');
  const [classGroup, setClassGroup] = useState('');
  const [nis, setNis] = useState('');
  const [notes, setNotes] = useState('');

  // Bulk Form States
  const [bulkInput, setBulkInput] = useState('');
  const [bulkDefaultClass, setBulkDefaultClass] = useState('Halaqah Abu Bakar');
  const [bulkDefaultGender, setBulkDefaultGender] = useState<'L' | 'P'>('L');

  // Get unique classes for filtering
  const classes = ['Semua', ...Array.from(new Set(students.map(s => s.classGroup)))];

  // Filters
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (student.nis && student.nis.includes(searchTerm));
    const matchesClass = filterClass === 'Semua' || student.classGroup === filterClass;
    return matchesSearch && matchesClass;
  });

  const getStudentStats = (studentId: string) => {
    const studentAssessments = assessments.filter(a => a.studentId === studentId);
    const count = studentAssessments.length;
    const avg = count > 0 
      ? parseFloat((studentAssessments.reduce((sum, a) => sum + a.averageScore, 0) / count).toFixed(1))
      : 80; // default indicator or neutral
    
    // Last Surah memorized
    let lastSurah = '-';
    if (count > 0) {
      const sorted = [...studentAssessments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      lastSurah = `Surah ${sorted[0].surahNumber}`;
    }

    return { count, avg, lastSurah };
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !classGroup.trim()) return;
    onAddStudent({
      name,
      gender,
      classGroup,
      nis: nis ? nis : undefined,
      notes: notes ? notes : undefined
    });
    // Reset Form
    setName('');
    setClassGroup('');
    setNis('');
    setNotes('');
    setIsAddOpen(false);
  };

  // --- Bulk Input Parser Helper ---
  const parseBulkInput = (): Omit<Student, 'id' | 'createdAt'>[] => {
    if (!bulkInput.trim()) return [];
    
    return bulkInput.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => {
        const parts = line.split(',').map(part => part.trim());
        
        if (parts.length >= 2) {
          const sName = parts[0];
          
          let sGender: 'L' | 'P' = bulkDefaultGender;
          const genderStr = parts[1].toLowerCase();
          if (genderStr === 'p' || genderStr === 'perempuan' || genderStr === 'akhwat' || genderStr === 'akh' || genderStr.includes('wanita') || genderStr.includes('perem')) {
            sGender = 'P';
          } else if (genderStr === 'l' || genderStr === 'laki-laki' || genderStr === 'ikhwan' || genderStr === 'ikh' || genderStr.includes('pria') || genderStr.includes('laki')) {
            sGender = 'L';
          }
          
          const sClass = parts[2] || bulkDefaultClass || 'Umum';
          const sNis = parts[3] || undefined;
          
          return {
            name: sName,
            gender: sGender,
            classGroup: sClass,
            nis: sNis,
            notes: 'Pendaftaran Masal'
          };
        } else {
          return {
            name: line,
            gender: bulkDefaultGender,
            classGroup: bulkDefaultClass || 'Umum',
            notes: 'Pendaftaran Masal'
          };
        }
      });
  };

  const handleSubmitBulk = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseBulkInput();
    if (parsed.length === 0) return;
    
    onAddStudentsBulk(parsed);
    setBulkInput('');
    setIsBulkAddOpen(false);
  };


  const handleOpenEdit = (student: Student) => {
    setEditingStudentId(student.id);
    setName(student.name);
    setGender(student.gender);
    setClassGroup(student.classGroup);
    setNis(student.nis || '');
    setNotes(student.notes || '');
    setIsEditOpen(true);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudentId || !name.trim() || !classGroup.trim()) return;
    onEditStudent(editingStudentId, {
      name,
      gender,
      classGroup,
      nis: nis ? nis : undefined,
      notes: notes ? notes : undefined
    });
    setEditingStudentId(null);
    setIsEditOpen(false);
    // Reset
    setName('');
    setClassGroup('');
    setNis('');
    setNotes('');
  };

  return (
    <div id="student-list-view" className="space-y-6">
      
      {/* Search and control bar header */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white border border-slate-100 p-4 rounded-3xl shadow-sm">
        
        {/* Search Input Box */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            id="student-search-input"
            type="text"
            placeholder="Cari santri atau NISN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition-all text-sm placeholder:text-slate-400 text-slate-700"
          />
        </div>

        {/* Dropdown Filters and Action Buttons Toolbar */}
        <div className="flex flex-wrap gap-2.5 w-full md:w-auto items-center justify-stretch sm:justify-start">
          
          {/* Class filter dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-700 rounded-xl px-3 py-2 shrink-0">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              id="filter-class-select"
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="bg-transparent border-none outline-none text-xs font-bold text-slate-600 dark:text-slate-300 focus:ring-0 cursor-pointer"
            >
              {classes.map((cls, idx) => (
                <option key={idx} value={cls} className="bg-white dark:bg-slate-800">{cls}</option>
              ))}
            </select>
          </div>

          {/* Excel Export Button */}
          <button
            id="export-students-excel-btn"
            onClick={() => exportStudentsToExcel(students, assessments)}
            className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 border border-slate-205 dark:border-slate-700 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            title="Ekspor Rekap Santri ke MS Excel"
          >
            <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Ekspor Excel</span>
          </button>

          {/* Bulk Student Adder Button */}
          <button
            id="open-bulk-add-btn"
            onClick={() => {
              setBulkInput('');
              setIsBulkAddOpen(true);
            }}
            className="bg-sky-50 dark:bg-sky-950/20 hover:bg-sky-100 dark:hover:bg-sky-950/40 text-sky-700 dark:text-sky-305 border border-sky-150 dark:border-sky-900/60 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            title="Daftarkan Santri Banyak Sekaligus (Batch)"
          >
            <Layers className="w-4 h-4 text-sky-600" />
            <span>Tambah Masal</span>
          </button>

          {/* Single Student Adder Button */}
          <button
            id="open-add-student-btn"
            onClick={() => {
              setName('');
              setClassGroup('');
              setNis('');
              setNotes('');
              setIsAddOpen(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-emerald-950/10 hover:shadow-lg hover:shadow-emerald-950/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-4.5 h-4.5 text-emerald-100" />
            <span>Santri Baru</span>
          </button>
        </div>
      </div>

      {/* Grid of Student Cards */}
      {filteredStudents.length === 0 ? (
        <div id="no-students-alert" className="bg-white border border-slate-100 rounded-3xl py-16 px-4 text-center text-slate-500 shadow-sm flex flex-col items-center justify-center">
          <GraduationCap className="w-12 h-12 text-slate-300 mb-3" />
          <p className="font-semibold text-slate-700 text-lg">Santri tidak ditemukan</p>
          <p className="text-slate-400 text-sm mt-1">Coba sesuaikan kata kunci pencarian atau bersihkan filter kelas.</p>
        </div>
      ) : (
        <div id="student-grid" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredStudents.map((student) => {
            const stats = getStudentStats(student.id);
            return (
              <motion.div
                key={student.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-slate-100 hover:border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    {/* Student Icon/Gender Badge */}
                    <div className="flex gap-3 items-center">
                      <div className={`p-3 rounded-xl border ${
                        student.gender === 'L' 
                          ? 'bg-sky-50 text-sky-600 border-sky-100' 
                          : 'bg-rose-50 text-rose-600 border-rose-100'
                      }`}>
                        <User className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 leading-tight group-hover:text-emerald-700 transition-colors uppercase tracking-wide">
                          {student.name}
                        </h3>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">{student.classGroup}</p>
                      </div>
                    </div>

                    {/* NISN indicator or L/P shorthand */}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      student.gender === 'L' 
                        ? 'bg-sky-50 text-sky-700 border-sky-200' 
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                    </span>
                  </div>

                  {student.nis && (
                    <div className="mt-3 text-xs bg-slate-50 text-slate-500 px-3 py-1.5 rounded-lg border border-slate-100 inline-block font-mono">
                      NIS: {student.nis}
                    </div>
                  )}

                  {student.notes && (
                    <p className="text-xs text-slate-500 italic mt-3 line-clamp-2 leading-relaxed border-l-2 border-emerald-500/40 pl-2">
                      "{student.notes}"
                    </p>
                  )}

                  {/* Summary performance stats block */}
                  <div className="grid grid-cols-3 gap-2 mt-5 bg-slate-50/50 p-3 rounded-2xl border border-slate-100 text-center">
                     <div>
                       <span className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">Setoran</span>
                       <span className="text-sm font-bold text-slate-700">{stats.count}x</span>
                     </div>
                     <div>
                       <span className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">Nilai Rata</span>
                       <span className={`text-sm font-bold ${stats.count > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                         {stats.count > 0 ? stats.avg : '-'}
                       </span>
                     </div>
                     <div>
                       <span className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider">Akhir</span>
                       <span className="text-xs font-bold text-slate-700 truncate block mt-0.5">{stats.lastSurah}</span>
                     </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-6 pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => handleOpenEdit(student)}
                    className="p-2 border border-slate-100 hover:border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 hover:text-indigo-600 transition-colors flex-1 flex justify-center items-center gap-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit
                  </button>
                  <button 
                    onClick={() => {
                      if (confirm(`Apakah Anda yakin ingin menghapus santri ${student.name}? Semua riwayat penilaiannya juga akan dihapus secara permanen.`)) {
                        onDeleteStudent(student.id);
                      }
                    }}
                    className="p-2 border border-slate-100 hover:border-rose-200 hover:bg-rose-50/20 rounded-xl text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onSelectStudent(student.id)}
                    className="bg-emerald-50 hover:bg-emerald-100/80 active:scale-95 text-emerald-700 p-2 px-3 rounded-xl transition-all font-semibold text-xs flex justify-center items-center gap-1 flex-2 cursor-pointer"
                  >
                    Detail Hafalan
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add Student Slide-over / Modal popup */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-lg overflow-hidden"
            >
              <div className="flex justify-between items-center bg-slate-50 p-5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-slate-800 text-lg">Pendaftaran Santri Baru</h3>
                </div>
                <button 
                  onClick={() => setIsAddOpen(false)}
                  className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitAdd} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Nama Lengkap Santri</label>
                  <input
                    id="add-student-name"
                    required
                    type="text"
                    placeholder="Contoh: Ahmad Furqon"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 text-slate-700 placeholder:text-slate-400 font-sans"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Jenis Kelamin</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setGender('L')}
                        className={`py-2 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                          gender === 'L' 
                            ? 'bg-sky-50 text-sky-700 border-sky-300 ring-2 ring-sky-50' 
                            : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Ikhwan (L)
                      </button>
                      <button
                        type="button"
                        onClick={() => setGender('P')}
                        className={`py-2 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                          gender === 'P' 
                            ? 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-50' 
                            : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Akhwat (P)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Halaqah / Kelas</label>
                    <input
                      id="add-student-class"
                      required
                      type="text"
                      placeholder="Contoh: Kelas 7A / Halaqah Ali"
                      value={classGroup}
                      onChange={(e) => setClassGroup(e.target.value)}
                      className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 text-slate-700 placeholder:text-slate-400 font-sans"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Nomor Induk Santri (NIS / NISN) - Opsional</label>
                  <input
                    id="add-student-nis"
                    type="text"
                    placeholder="Contoh: 20261109"
                    value={nis}
                    onChange={(e) => setNis(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 text-slate-700 placeholder:text-slate-400 font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Catatan Tambahan - Opsional</label>
                  <textarea
                    id="add-student-notes"
                    placeholder="Tuliskan jika murid memiliki catatan hafalan khusus atau target..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 text-slate-700 placeholder:text-slate-400 font-sans resize-none"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl text-sm cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm cursor-pointer shadow-lg shadow-emerald-950/20"
                  >
                    Simpan Registrasi
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Student Slide-over / Modal popup */}
      <AnimatePresence>
        {isEditOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-xl border border-slate-100 w-full max-w-lg overflow-hidden"
            >
              <div className="flex justify-between items-center bg-slate-50 p-5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-800 text-lg">Edit Profil & Halaqah Santri</h3>
                </div>
                <button 
                  onClick={() => setIsEditOpen(false)}
                  className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitEdit} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Nama Lengkap Santri</label>
                  <input
                    id="edit-student-name"
                    required
                    type="text"
                    placeholder="Contoh: Ahmad Furqon"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 text-slate-700 placeholder:text-slate-400 font-sans"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Jenis Kelamin</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setGender('L')}
                        className={`py-2 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                          gender === 'L' 
                            ? 'bg-sky-50 text-sky-700 border-sky-300 ring-2 ring-sky-50' 
                            : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Ikhwan (L)
                      </button>
                      <button
                        type="button"
                        onClick={() => setGender('P')}
                        className={`py-2 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                          gender === 'P' 
                            ? 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-50' 
                            : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Akhwat (P)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Halaqah / Kelas</label>
                    <input
                      id="edit-student-class"
                      required
                      type="text"
                      placeholder="Contoh: Kelas 7A"
                      value={classGroup}
                      onChange={(e) => setClassGroup(e.target.value)}
                      className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 text-slate-700 placeholder:text-slate-400 font-sans"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Nomor Induk Santri (NIS / NISN) - Opsional</label>
                  <input
                    id="edit-student-nis"
                    type="text"
                    placeholder="Contoh: 20261109"
                    value={nis}
                    onChange={(e) => setNis(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 text-slate-700 placeholder:text-slate-400 font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">Catatan Tambahan - Opsional</label>
                  <textarea
                    id="edit-student-notes"
                    placeholder="Tuliskan notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 text-slate-700 placeholder:text-slate-400 font-sans resize-none"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsEditOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl text-sm cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm cursor-pointer shadow-lg shadow-indigo-950/20"
                  >
                    Perbarui Profil
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bulk Add Student Modal popup */}
      <AnimatePresence>
        {isBulkAddOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-850 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-750 w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 px-6 py-5 border-b border-slate-105 dark:border-slate-750 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-sky-100 dark:bg-sky-950/40 rounded-xl flex items-center justify-center text-sky-700 dark:text-sky-300">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base">Registrasi Santri secara Masal (Batch)</h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 block font-semibold uppercase tracking-wider">Tambahkan puluhan santri sekaligus dalam satu klik</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsBulkAddOpen(false)}
                  className="p-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-400 hover:text-slate-650 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
                
                {/* Left side: Guide and text input */}
                <div className="lg:col-span-6 space-y-4 flex flex-col h-full">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-750 text-xs text-slate-650 dark:text-slate-400 space-y-1.5">
                    <p className="font-bold text-slate-800 dark:text-slate-350">Cara Penggunaan:</p>
                    <ul className="list-disc list-inside space-y-1 text-[11px]">
                      <li>Ketik atau tempel <strong>satu nama per baris</strong>.</li>
                      <li>
                        Format lanjutan menggunakan separator koma: <br/>
                        <code className="bg-slate-200/60 dark:bg-slate-800 px-1 rounded text-red-650 dark:text-red-400 font-mono text-[10px]">Nama Santri, L/P, Kelas, NIS (opsional)</code>
                      </li>
                      <li>Santri tanpa gender / kelas lengkap akan menggunakan opsi bawaan.</li>
                    </ul>
                    <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold mt-1">Contoh: Hilman, L, Kelas 7C, 102930</p>
                  </div>

                  <div className="space-y-1.5 flex-1 flex flex-col">
                    <label className="text-[11px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-widest block font-mono">Daftar Santri (Pasting Box)</label>
                    <textarea
                      id="bulk-textarea"
                      placeholder="Contoh:&#10;Ahmad Muzadi, L, Kelas 8A, 22001&#10;Maryam Al-Adawiyah, P, Kelas 8B, 22002&#10;Zulfa Karimah (Baris ini memakai Kelas & Gender Bawaan)"
                      value={bulkInput}
                      onChange={(e) => setBulkInput(e.target.value)}
                      className="w-full flex-1 min-h-[180px] p-4 text-xs font-mono border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 rounded-2xl outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-50 text-slate-700 dark:text-slate-100 placeholder:text-slate-400 overflow-y-auto"
                    />
                  </div>
                </div>

                {/* Right side: Default options & Live Parsed previews */}
                <div className="lg:col-span-6 space-y-4 flex flex-col h-full">
                  
                  {/* Default options selectors card */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-700 p-4 rounded-2xl shadow-inner grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Kelas Bawaan</label>
                      <input
                        type="text"
                        placeholder="Contoh: Halaqah A"
                        value={bulkDefaultClass}
                        onChange={(e) => setBulkDefaultClass(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs border border-slate-205 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-lg outline-none focus:border-sky-500 font-bold text-slate-700 dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">Gender Bawaan</label>
                      <div className="grid grid-cols-2 gap-1 bg-slate-50 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-100 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setBulkDefaultGender('L')}
                          className={`py-1 text-[10px] font-bold rounded-md block cursor-pointer transition-all ${
                            bulkDefaultGender === 'L' 
                              ? 'bg-white dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-sm border border-slate-200/50' 
                              : 'text-slate-450 hover:text-slate-600'
                          }`}
                        >
                          Ikhwan (L)
                        </button>
                        <button
                          type="button"
                          onClick={() => setBulkDefaultGender('P')}
                          className={`py-1 text-[10px] font-bold rounded-md block cursor-pointer transition-all ${
                            bulkDefaultGender === 'P' 
                              ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-sm border border-slate-200/50' 
                              : 'text-slate-450 hover:text-slate-600'
                          }`}
                        >
                          Akhwat (P)
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Live Parsed Preview container list */}
                  <div className="flex-1 flex flex-col min-h-[160px]">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1.5 font-mono">
                      Preview Terjemah ({parseBulkInput().length} Santri Terdeteksi)
                    </span>
                    
                    <div className="flex-1 border border-slate-105 dark:border-slate-750 bg-slate-50 dark:bg-slate-900/20 rounded-2xl overflow-y-auto max-h-[220px]">
                      {parseBulkInput().length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-400 dark:text-slate-500">
                          <ClipboardList className="w-10 h-10 text-slate-305 dark:text-slate-700 mb-2" />
                          <p className="text-[11px] font-semibold">Belum ada baris nama yang ditulis.</p>
                          <p className="text-[10px] text-slate-400/80">Preview pendaftaran masal akan muncul seketika di bagian ini.</p>
                        </div>
                      ) : (
                        <table className="w-full text-left text-[10px] divide-y divide-slate-100 dark:divide-slate-750">
                          <thead className="bg-slate-105 dark:bg-slate-800 sticky top-0 text-slate-500 uppercase font-bold">
                            <tr>
                              <th className="py-2 px-3">Nama</th>
                              <th className="py-2 px-3">Gndr</th>
                              <th className="py-2 px-3">Kelas / Halaqah</th>
                              <th className="py-2 px-3">NIS</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-750 text-slate-650 dark:text-slate-300">
                            {parseBulkInput().map((st, sidx) => (
                              <tr key={sidx} className="hover:bg-slate-100/50 dark:hover:bg-slate-800/30">
                                <td className="py-2 px-3 font-bold truncate max-w-36 text-slate-850 dark:text-slate-200">{st.name}</td>
                                <td className="py-2 px-3">
                                  <span className={`px-1 rounded font-bold ${
                                    st.gender === 'L' ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                                  }`}>{st.gender}</span>
                                </td>
                                <td className="py-2 px-3 truncate max-w-28 font-mono">{st.classGroup}</td>
                                <td className="py-2 px-3 font-mono text-slate-400">{st.nis || '-'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>

                </div>

              </div>

              {/* Modal controls footer bar */}
              <div className="bg-slate-50 dark:bg-slate-900 border-t border-slate-105 dark:border-slate-750 px-6 py-4 flex flex-col sm:flex-row gap-3 justify-between items-center shrink-0">
                <div className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500 font-semibold font-mono">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                  PISAHKAN TIAP SISWA DENGAN PINDAH BARIS (ENTER)
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsBulkAddOpen(false)}
                    className="w-full sm:w-auto px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-305 font-medium rounded-xl text-xs cursor-pointer hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSubmitBulk}
                    disabled={parseBulkInput().length === 0}
                    type="button"
                    className="w-full sm:w-auto px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs shadow-md shadow-sky-950/10 cursor-pointer"
                  >
                    Daftarkan {parseBulkInput().length} Santri Sekaligus
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>


    </div>
  );
}
