import React, { useState, useRef } from 'react';
import { Student, AssessmentRecord } from '../types';
import { SURAH_DATABASE } from '../surahs';
import { 
  Search, 
  Trash2, 
  Calendar, 
  FileText, 
  Download, 
  Upload, 
  CheckCircle, 
  X, 
  Printer, 
  AlertTriangle,
  Award, 
  Database,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { exportLedgerToExcel } from '../utils/exportUtils';


interface AssessmentHistoryProps {
  students: Student[];
  assessments: AssessmentRecord[];
  onDeleteAssessment: (id: string) => void;
  onImportData: (importedStudents: Student[], importedAssessments: AssessmentRecord[]) => void;
}

export default function AssessmentHistory({ 
  students, 
  assessments, 
  onDeleteAssessment, 
  onImportData 
}: AssessmentHistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Semua');
  const [filterGrade, setFilterGrade] = useState('Semua');
  const [selectedRecord, setSelectedRecord] = useState<AssessmentRecord | null>(null);
  
  // Backup-Restore status indicators
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get Surah details
  const getSurahName = (num: number) => {
    const surah = SURAH_DATABASE.find(s => s.number === num);
    return surah ? `${surah.number}. ${surah.name}` : `Surah ${num}`;
  };

  // Get student details
  const getStudent = (id: string) => {
    return students.find(s => s.id === id);
  };

  // Filters
  const filteredAssessments = assessments.filter(record => {
    const student = getStudent(record.studentId);
    const sName = student ? student.name.toLowerCase() : '';
    const matchSearch = sName.includes(searchTerm.toLowerCase()) || 
                        getSurahName(record.surahNumber).toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = filterType === 'Semua' || record.type === filterType;
    const matchGrade = filterGrade === 'Semua' || record.grade === filterGrade;
    
    return matchSearch && matchType && matchGrade;
  });

  // Grade badge styling
  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'Mumtaz': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Jayyid Jiddan': return 'bg-teal-50 text-teal-700 border-teal-220';
      case 'Jayyid': return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Maqbul': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Rasib': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  // --- Backup Handler (JSON Export) ---
  const handleExportBackup = () => {
    try {
      const dataStr = JSON.stringify({
        students,
        assessments,
        exportedAt: new Date().toISOString()
      }, null, 2);
      
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tahfidz_master_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setBackupStatus('Ekspor Berhasil! File cadangan terunduh.');
      setTimeout(() => setBackupStatus(null), 3000);
    } catch (err) {
      alert('Gagal mengekspor data cadangan.');
    }
  };

  // --- Restore Handler (JSON Import) ---
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json.students) && Array.isArray(json.assessments)) {
          if (confirm(`Menemukan ${json.students.length} santri dan ${json.assessments.length} riwayat penilaian dalam berkas ini. Apakah Anda yakin ingin memulihkan data tersebut? Tindakan ini akan menggabungkan dengan database yang sekarang.`)) {
            onImportData(json.students, json.assessments);
            setBackupStatus('Impor Berhasil! Database berhasil diperbarui.');
            setTimeout(() => setBackupStatus(null), 4000);
          }
        } else {
          alert('Format data berkas salah. Pastikan file JSON cadangan valid dari sistem kami.');
        }
      } catch (err) {
        alert('Gagal mendecode berkas JSON cadangan.');
      }
    };
    reader.readAsText(file);
    // clear input trigger
    if (e.target) e.target.value = '';
  };

  return (
    <div id="assessment-history-view" className="space-y-6">
      
      {/* Search matrix and Export-Import Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Search Control Block */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4 font-sans">
          <h2 className="font-sans font-bold text-slate-800 text-sm uppercase tracking-wider block">
            Filter Ledger Penilaian
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Search inputs */}
            <div className="relative col-span-1 sm:col-span-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search className="w-4.5 h-4.5" />
              </span>
              <input
                id="history-search-input"
                type="text"
                placeholder="Cari Santri / Surah..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 text-xs text-slate-700"
              />
            </div>

            {/* Assessment Type Select filter */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2">
              <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                id="filter-type-select"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-slate-600 focus:ring-0 cursor-pointer w-full"
              >
                <option value="Semua">Semua Model</option>
                <option value="setoran">Setoran</option>
                <option value="murojaah">Murojaah</option>
                <option value="ujian">Ujian</option>
              </select>
            </div>

            {/* Assessment Grade Select filter */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2">
              <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                id="filter-grade-select"
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-slate-600 focus:ring-0 cursor-pointer w-full"
              >
                <option value="Semua">Semua Predikat</option>
                <option value="Mumtaz">Mumtaz (91-100)</option>
                <option value="Jayyid Jiddan">Jayyid Jiddan (81-90)</option>
                <option value="Jayyid">Jayyid (71-80)</option>
                <option value="Maqbul">Maqbul (61-70)</option>
                <option value="Rasib">Rasib (&lt;61)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Database backup block */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Database className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                Cadangan & Pemulihan Data
              </h3>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-light">
              Amankan hasil penilaian dengan mencadangkan database lokal ke file JSON eksternal, atau restore data lama.
            </p>
          </div>

          <div className="flex gap-2.5 mt-3.5">
            <button
              id="export-backup-btn"
              onClick={handleExportBackup}
              className="flex-1 text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold py-2 px-3 border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              Ekspor JSON
            </button>
            
            <button
              id="import-backup-btn"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold py-2 px-3 border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-sky-600" />
              Impor JSON
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportBackup}
              accept=".json"
              className="hidden"
            />
          </div>

          {backupStatus && (
            <div className="bg-emerald-50 text-emerald-800 text-[10px] font-semibold py-1.5 px-3 rounded-lg border border-emerald-150 mt-2 text-center animate-fade-in flex items-center justify-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              {backupStatus}
            </div>
          )}
        </div>
      </div>

      {/* Main Ledger Table Cards */}
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-750 rounded-3xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-105 dark:border-slate-750 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center flex-col sm:flex-row gap-2">
          <h3 className="font-bold text-slate-800 dark:text-white text-sm">
            Daftar Catatan Evaluasi ({filteredAssessments.length} Baris ditemukan)
          </h3>
          <button
            type="button"
            onClick={() => exportLedgerToExcel(filteredAssessments, students)}
            disabled={filteredAssessments.length === 0}
            className="text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm shadow-emerald-950/5"
            title="Ekspor pencarian aktif ke fail Excel (.csv)"
          >
            <Download className="w-4 h-4 text-emerald-100" />
            Unduh Excel Ledger
          </button>
        </div>

        {filteredAssessments.length === 0 ? (
          <div className="py-20 text-center text-slate-500">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-bold">Tidak ada riwayat penilaian ditemukan</p>
            <p className="text-slate-400 text-sm mt-1">Coba bersihkan filter pencarian atau masukan nama lainnya.</p>
          </div>
        ) : (
          <div id="ledgertable-wrapper" className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 font-bold text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-100">
                  <th className="py-3 px-5">Nama Santri</th>
                  <th className="py-3 px-5">Aspek Setoran</th>
                  <th className="py-3 px-5">Rincian Kriteria (H | F | T)</th>
                  <th className="py-3 px-5 text-center">Rata-rata</th>
                  <th className="py-3 px-5 text-center">Predikat</th>
                  <th className="py-3 px-5">Waktu</th>
                  <th className="py-3 px-5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAssessments.map((record) => {
                  const student = getStudent(record.studentId);
                  return (
                    <tr 
                      key={record.id} 
                      className="hover:bg-slate-50/35 transition-colors cursor-pointer"
                      onClick={() => setSelectedRecord(record)}
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-800">{student ? student.name : 'Siswa Terhapus'}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{student ? student.classGroup : '-'}</div>
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-slate-700">
                        <span className="font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded mr-1.5">
                          {getSurahName(record.surahNumber)}
                        </span>
                        Ayat {record.startVerse}-{record.endVerse}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex gap-2 items-center text-slate-500 mt-1 font-mono">
                          <span className="bg-slate-50 px-1.5 py-0.5 border border-slate-100 rounded text-[11px]" title="Hafal">
                            H: <strong className="text-slate-700 font-bold">{record.scores.hafal}</strong>
                          </span>
                          <span className="bg-slate-50 px-1.5 py-0.5 border border-slate-100 rounded text-[11px]" title="Fasoha">
                            F: <strong className="text-slate-700 font-bold">{record.scores.fasoha}</strong>
                          </span>
                          <span className="bg-slate-50 px-1.5 py-0.5 border border-slate-100 rounded text-[11px]" title="Tajwid">
                            T: <strong className="text-slate-700 font-bold">{record.scores.tajwid}</strong>
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-center font-bold text-sm text-slate-800 font-mono">
                        {record.averageScore}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full ${getGradeColor(record.grade)}`}>
                          {record.grade}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-mono text-slate-400 flex items-center gap-1.5 self-center">
                        <Calendar className="w-3.5 h-3.5 mt-0.5" />
                        {record.date}
                      </td>
                      <td className="py-3.5 px-5 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedRecord(record)}
                            className="bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold py-1.5 px-3 border border-slate-200 rounded-lg transition-colors cursor-pointer text-[11px]"
                          >
                            Rincian
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Ulangi? Tindakan ini akan menghapus catatan penilaian terpilih secara permanen.')) {
                                onDeleteAssessment(record.id);
                              }
                            }}
                            className="p-1.5 text-slate-450 hover:text-rose-600 rounded-lg border border-transparent hover:border-rose-100 hover:bg-rose-50/20 transition-colors cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Assessment card pop up modal with custom mistake ledger */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-xl border border-slate-100 w-full max-w-xl overflow-hidden"
            >
              <div className="flex justify-between items-center bg-slate-50 p-5 border-b border-slate-150">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-slate-800">KARTU EVALUASI SETORAN TAHFIDZ</h3>
                </div>
                <button 
                  onClick={() => setSelectedRecord(null)}
                  className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Printable Content Block */}
              <div id="printable-evaluation-card" className="p-6 space-y-5">
                
                {/* Visual Card Heading for print quality */}
                <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block">Identitas Santri</span>
                    <h4 className="text-base font-extrabold text-slate-800 mt-0.5">
                      {getStudent(selectedRecord.studentId)?.name || 'Siswa Terhapus'}
                    </h4>
                    <p className="text-xs text-slate-500 font-semibold font-mono mt-0.5">
                      Kelas: {getStudent(selectedRecord.studentId)?.classGroup || '-'} 
                      {getStudent(selectedRecord.studentId)?.nis ? ` | NISN: ${getStudent(selectedRecord.studentId)?.nis}` : ''}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block">Sesi Penyetoran</span>
                    <span className="text-xs font-extrabold text-slate-700 bg-slate-50 border border-slate-150 py-1 px-2.5 rounded-lg inline-block mt-1 font-mono uppercase tracking-wider">
                      {selectedRecord.type}
                    </span>
                  </div>
                </div>

                {/* Surah Detail Header */}
                <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-3xl flex justify-between items-center">
                  <div>
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-semibold">Dokumentasi Materi</span>
                    <h5 className="text-sm font-extrabold text-slate-800 mt-1">
                      {getSurahName(selectedRecord.surahNumber)}
                    </h5>
                    <p className="text-xs font-semibold text-emerald-600 mt-0.5">Ayat {selectedRecord.startVerse} - {selectedRecord.endVerse}</p>
                  </div>
                  
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-semibold">Predikat</span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border inline-block mt-1 ${getGradeColor(selectedRecord.grade)}`}>
                      {selectedRecord.grade}
                    </span>
                  </div>
                </div>

                {/* Score parameters criteria breakdown */}
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-2">Rincian Nilai Kriteria Khusus</span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-emerald-50/20 border border-emerald-100 p-3 rounded-xl text-center">
                      <span className="block text-[10px] font-bold text-emerald-800 uppercase tracking-widest mb-1">Hafalan</span>
                      <span className="text-lg font-black text-slate-750 font-mono">{selectedRecord.scores.hafal}</span>
                    </div>

                    <div className="bg-teal-50/20 border border-teal-100 p-3 rounded-xl text-center">
                      <span className="block text-[10px] font-bold text-teal-800 uppercase tracking-widest mb-1">Fasoha</span>
                      <span className="text-lg font-black text-slate-750 font-mono">{selectedRecord.scores.fasoha}</span>
                    </div>

                    <div className="bg-sky-50/20 border border-sky-100 p-3 rounded-xl text-center">
                      <span className="block text-[10px] font-bold text-sky-800 uppercase tracking-widest mb-1">Tajwid</span>
                      <span className="text-lg font-black text-slate-750 font-mono">{selectedRecord.scores.tajwid}</span>
                    </div>
                  </div>
                  
                  {/* Total aggregated average line */}
                  <div className="mt-3 bg-slate-50 border border-slate-150 rounded-xl p-3 flex justify-between items-center text-xs font-bold text-slate-700">
                    <span>Skor Rata-rata Kumulatif:</span>
                    <span className="text-sm font-extrabold text-slate-800 font-mono bg-white border border-slate-150 px-2.5 py-0.5 rounded">
                      {selectedRecord.averageScore} / 100
                    </span>
                  </div>
                </div>

                {/* Mistakes Checklists Details */}
                {((selectedRecord.errors.hafal && selectedRecord.errors.hafal.length > 0) || 
                  (selectedRecord.errors.fasoha && selectedRecord.errors.fasoha.length > 0) || 
                  (selectedRecord.errors.tajwid && selectedRecord.errors.tajwid.length > 0)) && (
                  <div className="space-y-2 p-3.5 bg-slate-50 rounded-3xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4 text-slate-400 shrink-0" />
                      Detail Catatan Kesulitan / Kesalahan:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs leading-relaxed border-t border-slate-150 pt-2.5 mt-1.5">
                      {selectedRecord.errors.hafal && selectedRecord.errors.hafal.length > 0 && (
                        <div>
                          <strong className="text-amber-800 block uppercase text-[9px] tracking-wider font-extrabold">Hafal:</strong>
                          <ul className="list-disc list-inside text-slate-500 space-y-0.5 text-[11px] mt-1">
                            {selectedRecord.errors.hafal.map((err, i) => <li key={i}>{err}</li>)}
                          </ul>
                        </div>
                      )}
                      {selectedRecord.errors.fasoha && selectedRecord.errors.fasoha.length > 0 && (
                        <div>
                          <strong className="text-teal-800 block uppercase text-[9px] tracking-wider font-extrabold">Fasoha:</strong>
                          <ul className="list-disc list-inside text-slate-500 space-y-0.5 text-[11px] mt-1">
                            {selectedRecord.errors.fasoha.map((err, i) => <li key={i}>{err}</li>)}
                          </ul>
                        </div>
                      )}
                      {selectedRecord.errors.tajwid && selectedRecord.errors.tajwid.length > 0 && (
                        <div>
                          <strong className="text-sky-800 block uppercase text-[9px] tracking-wider font-extrabold">Tajwid:</strong>
                          <ul className="list-disc list-inside text-slate-500 space-y-0.5 text-[11px] mt-1">
                            {selectedRecord.errors.tajwid.map((err, i) => <li key={i}>{err}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Additional notes/Teacher block */}
                <div className="p-4 border border-dashed border-slate-200 rounded-xl space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-semibold col-span-1">Catatan Evaluator</span>
                    <p className="text-slate-600 mt-1 italic leading-relaxed">
                      {selectedRecord.notes ? `"${selectedRecord.notes}"` : 'Tidak ada catatan tambahan tertulis.'}
                    </p>
                  </div>
                  
                  <div className="flex justify-between items-center text-[10px] text-slate-450 font-mono border-t border-dashed border-slate-100 pt-2">
                    <span>Penguji: {selectedRecord.teacherName}</span>
                    <span>Tanggal: {selectedRecord.date}</span>
                  </div>
                </div>

              </div>

              {/* Action operations printable */}
              <div className="p-5 bg-slate-50 border-t border-slate-150 flex gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-white hover:bg-slate-50 text-slate-700 font-bold py-2 px-5 border border-slate-250 rounded-xl transition-colors cursor-pointer text-xs flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-4.5 h-4.5 text-slate-500" />
                  Cetak Kartu
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-6 rounded-xl transition-colors cursor-pointer text-xs"
                >
                  Selesai
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
