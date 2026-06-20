import React, { useState, useEffect } from 'react';
import { Student, AssessmentRecord, AppUser } from './types';
import { INITIAL_STUDENTS, INITIAL_ASSESSMENTS } from './mockData';
import Dashboard from './components/Dashboard';
import StudentList from './components/StudentList';
import StudentDetails from './components/StudentDetails';
import AssessmentForm from './components/AssessmentForm';
import AssessmentHistory from './components/AssessmentHistory';
import Settings from './components/Settings';
import Login from './components/Login';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  History, 
  Menu, 
  X,
  Sparkles,
  BookMarked,
  Settings as SettingsIcon,
  Printer,
  LogOut
} from 'lucide-react';
import { SURAH_DATABASE } from './surahs';
import { motion, AnimatePresence } from 'motion/react';


export default function App() {
  // --- Core Persistent State Engine ---
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('tahfidz_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [assessments, setAssessments] = useState<AssessmentRecord[]>(() => {
    const saved = localStorage.getItem('tahfidz_assessments');
    return saved ? JSON.parse(saved) : INITIAL_ASSESSMENTS;
  });

  // Save changes to localstorage when modified
  useEffect(() => {
    localStorage.setItem('tahfidz_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('tahfidz_assessments', JSON.stringify(assessments));
  }, [assessments]);

  // --- User & Role Management States ---
  const [users, setUsers] = useState<AppUser[]>(() => {
    const saved = localStorage.getItem('tahfidz_users');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Robust mapping to ensure all loaded users have a password field
          return parsed.map((u: any) => ({
            ...u,
            password: u.password || (u.username === 'ahmad_muzakki' ? 'admin123' : u.username === 'aminah_saj' ? 'ustadz123' : '123456')
          }));
        }
      } catch (e) {}
    }
    return [
      {
        id: 'u-1',
        name: 'Ust. Ahmad Muzakki, Lc.',
        username: 'ahmad_muzakki',
        password: 'admin123',
        role: 'admin_pusat',
        createdAt: '2026-06-09'
      },
      {
        id: 'u-2',
        name: 'Ustadzah Aminah, S.Ag.',
        username: 'aminah_saj',
        password: 'ustadz123',
        role: 'ustadz',
        createdAt: '2026-06-09'
      }
    ];
  });

  const [activeUser, setActiveUser] = useState<AppUser>(() => {
    const savedActive = localStorage.getItem('tahfidz_active_user');
    if (savedActive) {
      try {
        const parsed = JSON.parse(savedActive);
        // Find if user still exists inside currently loaded states
        const savedUsersStr = localStorage.getItem('tahfidz_users');
        const currentUsers = savedUsersStr ? JSON.parse(savedUsersStr) : [];
        const exists = currentUsers.find((u: any) => u.id === parsed.id);
        if (exists) {
          return {
            ...exists,
            password: exists.password || (exists.username === 'ahmad_muzakki' ? 'admin123' : exists.username === 'aminah_saj' ? 'ustadz123' : '123456')
          };
        }
      } catch (e) {}
    }
    return {
      id: 'u-1',
      name: 'Ust. Ahmad Muzakki, Lc.',
      username: 'ahmad_muzakki',
      password: 'admin123',
      role: 'admin_pusat',
      createdAt: '2026-06-09'
    };
  });

  // Keep state synced to localStorage
  useEffect(() => {
    localStorage.setItem('tahfidz_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('tahfidz_active_user', JSON.stringify(activeUser));
    // When active user swaps, update the examiner name dynamically
    setSettings(prev => ({
      ...prev,
      teacherName: activeUser.name
    }));
  }, [activeUser]);

  // --- Login State Engine ---
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('tahfidz_is_logged_in') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('tahfidz_is_logged_in', isLoggedIn ? 'true' : 'false');
  }, [isLoggedIn]);

  // --- Settings & Metadata State ---
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('tahfidz_settings');
    const parsed = saved ? JSON.parse(saved) : {
      teacherName: 'Ust. Ahmad Muzakki, Lc.',
      institutionName: 'Lembaga Tahfidz Al-Ikhlas'
    };
    return {
      ...parsed,
      teacherName: activeUser?.name || parsed.teacherName
    };
  });

  useEffect(() => {
    localStorage.setItem('tahfidz_settings', JSON.stringify(settings));
  }, [settings]);

  // --- Dark Mode State ---
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('tahfidz_dark_mode') === 'true';
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tahfidz_dark_mode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tahfidz_dark_mode', 'false');
    }
  }, [darkMode]);

  // --- Printing State Trigger ---
  const [printStudentId, setPrintStudentId] = useState<string | null>(null);

  useEffect(() => {
    if (printStudentId !== null) {
      const timer = setTimeout(() => {
        window.print();
        setPrintStudentId(null);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [printStudentId]);

  // --- Router & Nav States ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'siswa' | 'penilaian' | 'riwayat' | 'pengaturan'>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Auto Scroll to top when tab/student changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, selectedStudentId]);


  // --- Action Handlers ---
  const handleAddStudent = (newS: Omit<Student, 'id' | 'createdAt'>) => {
    const freshStudent: Student = {
      ...newS,
      id: `s-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setStudents(prev => [...prev, freshStudent]);
  };

  const handleAddStudentsBulk = (newStudentsList: Omit<Student, 'id' | 'createdAt'>[]) => {
    const freshStudents: Student[] = newStudentsList.map((s, idx) => ({
      ...s,
      id: `s-${Date.now()}-${idx}`,
      createdAt: new Date().toISOString().split('T')[0]
    }));
    setStudents(prev => [...prev, ...freshStudents]);
  };


  const handleEditStudent = (id: string, updated: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
  };

  const handleDeleteStudent = (id: string) => {
    // Cascade delete student and all their assessments
    setStudents(prev => prev.filter(s => s.id !== id));
    setAssessments(prev => prev.filter(a => a.studentId !== id));
    if (selectedStudentId === id) {
      setSelectedStudentId(null);
    }
  };

  const handleSaveAssessment = (newA: Omit<AssessmentRecord, 'id' | 'createdAt'>) => {
    const freshAssessment: AssessmentRecord = {
      ...newA,
      id: `a-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setAssessments(prev => [...prev, freshAssessment]);
    // Navigate to history to inspect results
    setActiveTab('riwayat');
    setSelectedStudentId(null);
  };

  const handleDeleteAssessment = (id: string) => {
    setAssessments(prev => prev.filter(a => a.id !== id));
  };

  // Merge external databases on import
  const handleImportBackup = (importedStudents: Student[], importedAssessments: AssessmentRecord[]) => {
    setStudents(prev => {
      const existingIds = new Set(prev.map(s => s.id));
      const filteredNew = importedStudents.filter(s => !existingIds.has(s.id));
      return [...prev, ...filteredNew];
    });

    setAssessments(prev => {
      const existingIds = new Set(prev.map(a => a.id));
      const filteredNew = importedAssessments.filter(a => !existingIds.has(a.id));
      return [...prev, ...filteredNew];
    });
  };

  // Helper trigger to launch preselected student assessment
  const handleLaunchNewAssessment = (studentId: string) => {
    setSelectedStudentId(studentId);
    setActiveTab('penilaian');
  };

  // --- User & Role Management Handlers ---
  const handleAddUser = (name: string, username: string, role: 'admin_pusat' | 'ustadz', password?: string) => {
    const freshUser: AppUser = {
      id: `u-${Date.now()}`,
      name,
      username,
      password: password || '123456',
      role,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setUsers(prev => [...prev, freshUser]);
  };

  const handleUpdateUser = (id: string, name: string, username: string, role: 'admin_pusat' | 'ustadz', password?: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const updated: AppUser = {
          ...u,
          name,
          username,
          password: password || u.password,
          role
        };
        // Update active user state immediately if editing ourselves
        if (activeUser.id === id) {
          setActiveUser(updated);
        }
        return updated;
      }
      return u;
    }));
  };

  const handleDeleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const handleSwitchUser = (id: string) => {
    const target = users.find(u => u.id === id);
    if (target) {
      setActiveUser(target);
    }
  };

  // Sleek theme header details generator
  const getHeaderDetails = () => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateStr = today.toLocaleDateString('id-ID', options);
    
    switch (activeTab) {
      case 'dashboard':
        return {
          title: 'Ikhtisar & Statistik Tahfidz',
          desc: `${dateStr} • Ringkasan Akumulatif`
        };
      case 'siswa':
        return {
          title: selectedStudentId ? 'Rincian Pekan Evaluasi' : 'Daftar & Database Santri',
          desc: `${dateStr} • Manajemen Santri`
        };
      case 'penilaian':
        return {
          title: 'Penilaian Tahfidz Harian',
          desc: `${dateStr} • Input Evaluasi Santri`
        };
      case 'riwayat':
        return {
          title: 'Ledger Riwayat Evaluasi',
          desc: `${dateStr} • Rekaman Hasil Penilaian`
        };
      case 'pengaturan':
        return {
          title: 'Pengaturan Sistem Tahfidz',
          desc: `${dateStr} • Konfigurasi Lembaga & Ustadz`
        };
      default:
        return {
          title: 'TahfidzMaster',
          desc: `${dateStr} • Sesi Aktif`
        };
    }
  };

  const printableStudent = printStudentId ? students.find(s => s.id === printStudentId) : null;
  const printableAssessments = printableStudent 
    ? assessments.filter(a => a.studentId === printableStudent.id).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    : [];

  const { title: headerTitle, desc: headerDesc } = getHeaderDetails();

  if (!isLoggedIn) {
    return (
      <Login 
        users={users}
        onLogin={(user) => {
          setActiveUser(user);
          setIsLoggedIn(true);
        }}
        darkMode={darkMode}
        onToggleDarkMode={setDarkMode}
        institutionName={settings.institutionName}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 flex flex-col md:flex-row antialiased transition-all">
      
      {/* 1. SIDEBAR: Desktop Only */}
      <aside className="hidden md:flex flex-col w-68 bg-emerald-950 border-r border-emerald-900 text-white shrink-0 h-screen sticky top-0 shadow-lg justify-between select-none">
        
        <div>
          {/* Sidebar Top: Logo section */}
          <div className="p-6 flex items-center gap-3 border-b border-emerald-900 bg-emerald-950">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-xl font-bold text-white shadow-md shadow-emerald-950/20 shrink-0">
              <BookMarked className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-widest text-white leading-none">TAFHIDZ MASTER</h1>
              <span className="text-[10px] text-emerald-400 font-bold tracking-widest block mt-1 uppercase">Sistem Evaluasi</span>
            </div>
          </div>

          {/* Navigation Links inside Sidebar */}
          <nav className="px-4 py-6 space-y-1.5">
            {[
              { tab: 'dashboard', label: 'Ringkasan', icon: TrendingUp },
              { tab: 'siswa', label: 'Daftar Santri', icon: Users },
              { tab: 'penilaian', label: 'Input Nilai', icon: BookOpen },
              { tab: 'riwayat', label: 'Ledger Riwayat', icon: History },
              { tab: 'pengaturan', label: 'Pengaturan', icon: SettingsIcon }
            ].map(item => {
              const isActive = activeTab === item.tab;
              return (
                <button
                  key={item.tab}
                  onClick={() => {
                    setActiveTab(item.tab as any);
                    setSelectedStudentId(null);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-xs font-bold uppercase tracking-wider text-left border cursor-pointer ${
                    isActive 
                      ? 'bg-emerald-950/40 text-emerald-100 border-emerald-800 shadow-md'
                      : 'text-emerald-100/70 border-transparent hover:text-white hover:bg-emerald-900/40'
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-emerald-500'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Status */}
        <div className="p-6">
          <div className="bg-emerald-950/40 border border-emerald-900 p-4 rounded-2xl text-xs shadow-inner">
            <span className="opacity-75 text-[10px] uppercase font-bold tracking-wider text-emerald-400 block font-mono">Ustadz Penguji</span>
            <p className="font-extrabold text-white mt-1.5 flex items-center gap-1.5 truncate" title={settings.teacherName}>
              <span className="w-2 h-2 rounded-full bg-emerald-400 block animate-pulse select-none" />
              {settings.teacherName}
            </p>
          </div>
          
          <button
            onClick={() => setIsLoggedIn(false)}
            className="w-full mt-3 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-rose-900/60 hover:bg-rose-950/35 text-[10px] font-bold uppercase tracking-wider text-rose-350 hover:text-rose-200 transition-all cursor-pointer whitespace-nowrap"
            title="Kunci aplikasi & kembali ke login"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Sesi
          </button>
        </div>

      </aside>

      {/* 2. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        
        {/* Sleek Dynamic Header / Navbar (Adapts to Mobile and Desktop styles) */}
        <header className="sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 z-40 transition-all">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Header Content Wrapper */}
            <div className="flex justify-between items-center h-20">
              
              {/* DESKTOP CONTENT: Displays high-info context (No raw logo or navigation list) */}
              <div className="hidden md:block">
                <h2 className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight">{headerTitle}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">{headerDesc}</p>
              </div>

              {/* MOBILE CONTENT: Logo & Title shown only on screens smaller than md */}
              <div 
                onClick={() => {
                  setActiveTab('dashboard');
                  setSelectedStudentId(null);
                }}
                className="flex items-center gap-2 group cursor-pointer md:hidden"
              >
                <div className="p-2 bg-emerald-600 rounded-xl text-white shadow-md shadow-emerald-950/10 group-hover:scale-105 transition-transform">
                  <BookMarked className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-black text-slate-850 dark:text-white text-xs tracking-wider block uppercase leading-none">TAFHIDZ MASTER</span>
                  <span className="text-[9px] text-emerald-650 dark:text-emerald-400 font-bold tracking-widest block mt-0.5 uppercase">EVALUASI</span>
                </div>
              </div>

              {/* DESKTOP RIGHT: Quick context / User Indicator */}
              <div className="hidden md:flex items-center gap-4">
                <div className="bg-slate-100/80 dark:bg-slate-800/80 px-4 py-2 rounded-full text-xs font-bold text-slate-650 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${activeUser.role === 'admin_pusat' ? 'bg-amber-500 animate-pulse' : 'bg-sky-500'}`} />
                  {activeUser.role === 'admin_pusat' ? '🛡️ Admin' : '👤 Ustadz'}
                </div>
                <button 
                  onClick={() => {
                    setActiveTab('pengaturan');
                    setSelectedStudentId(null);
                  }}
                  title={`Ubah Profil: ${activeUser.name}`}
                  className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 hover:opacity-90 flex items-center justify-center text-xs font-black text-white shadow-sm border border-emerald-700 transition-all cursor-pointer transform hover:scale-105"
                >
                  {activeUser.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </button>
              </div>

              {/* MOBILE HAMBURGER: Menu toggle trigger */}
              <div className="flex md:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-250 transition-colors cursor-pointer"
                >
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>

            </div>
          </div>

          {/* MOBILE NAVIGATION DRAWER */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-lg"
              >
                <div className="p-4 space-y-2 text-xs font-bold uppercase tracking-wider text-left">
                  {[
                    { tab: 'dashboard', label: 'Ringkasan', icon: TrendingUp },
                    { tab: 'siswa', label: 'Daftar Santri', icon: Users },
                    { tab: 'penilaian', label: 'Input Nilai', icon: BookOpen },
                    { tab: 'riwayat', label: 'Ledger Riwayat', icon: History },
                    { tab: 'pengaturan', label: 'Pengaturan', icon: SettingsIcon }
                  ].map(item => {
                    const isActive = activeTab === item.tab;
                    return (
                      <button
                        key={item.tab}
                        onClick={() => {
                          setActiveTab(item.tab as any);
                          setSelectedStudentId(null);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`flex items-center gap-3.5 w-full p-3 rounded-xl transition-all border text-left cursor-pointer ${
                          isActive 
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-150 dark:border-emerald-900/50' 
                            : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <item.icon className="w-4.5 h-4.5 text-emerald-600" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

      {/* Main Sandbox Workspace Outer container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pb-20">
        
        {/* Dynamic Route View Switching */}
        <div className="transition-all duration-300">
          {activeTab === 'dashboard' && (
            <Dashboard 
              students={students}
              assessments={assessments}
              onNavigate={(tab) => {
                setActiveTab(tab);
                setSelectedStudentId(null);
              }}
              onSelectStudent={(id) => {
                setSelectedStudentId(id);
                setActiveTab('siswa');
              }}
            />
          )}

          {activeTab === 'siswa' && (
            selectedStudentId ? (
              <StudentDetails 
                student={students.find(s => s.id === selectedStudentId) || students[0]}
                assessments={assessments}
                onBack={() => setSelectedStudentId(null)}
                onNewAssessment={handleLaunchNewAssessment}
                onPrintReport={(studentId) => setPrintStudentId(studentId)}
              />
            ) : (
              <StudentList 
                students={students}
                assessments={assessments}
                onAddStudent={handleAddStudent}
                onAddStudentsBulk={handleAddStudentsBulk}
                onEditStudent={handleEditStudent}
                onDeleteStudent={handleDeleteStudent}
                onSelectStudent={setSelectedStudentId}
              />
            )
          )}

          {activeTab === 'penilaian' && (
            <AssessmentForm 
              students={students}
              initialStudentId={selectedStudentId || undefined}
              onSaveAssessment={handleSaveAssessment}
              onCancel={() => {
                setActiveTab('siswa');
                setSelectedStudentId(null);
              }}
              activeUser={activeUser}
            />
          )}

          {activeTab === 'riwayat' && (
            <AssessmentHistory 
              students={students}
              assessments={assessments}
              onDeleteAssessment={handleDeleteAssessment}
              onImportData={handleImportBackup}
            />
          )}

          {activeTab === 'pengaturan' && (
            <Settings 
              teacherName={settings.teacherName}
              institutionName={settings.institutionName}
              darkMode={darkMode}
              onSaveSettings={(tName, instName) => {
                setSettings({ teacherName: tName, institutionName: instName });
              }}
              onToggleDarkMode={setDarkMode}
              users={users}
              activeUser={activeUser}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              onSwitchUser={handleSwitchUser}
            />
          )}
        </div>
      </main>

      {/* Mobile Friendly Bottom Tab Navigation rail */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-150 dark:border-slate-800 p-2 py-2 flex justify-around items-center z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        {[
          { tab: 'dashboard', label: 'Ringkasan', icon: TrendingUp },
          { tab: 'siswa', label: 'Siswa', icon: Users },
          { tab: 'penilaian', label: 'Input', icon: BookOpen },
          { tab: 'riwayat', label: 'Ledger', icon: History },
          { tab: 'pengaturan', label: 'Setelan', icon: SettingsIcon }
        ].map(item => {
          const isActive = activeTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => {
                setActiveTab(item.tab as any);
                setSelectedStudentId(null);
              }}
              className="flex flex-col items-center justify-center p-1 cursor-pointer"
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'text-emerald-600 dark:text-emerald-400 scale-110' : 'text-slate-400 dark:text-slate-550'}`} />
              <span className={`text-[9px] font-bold mt-1 uppercase ${isActive ? 'text-emerald-700 dark:text-emerald-400 font-extrabold' : 'text-slate-400 dark:text-slate-500'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. PRINT ONLY PORTRAIT SHEET (For crisp PDF exports) */}
      {printableStudent && (
        <div id="printable-report-sheet" className="print-only hidden p-8 bg-white text-black font-sans">
          
          {/* Institutional Kop Surat */}
          <div className="text-center border-b-[3px] border-double border-black pb-4 mb-6">
            <h1 className="text-xl font-extrabold tracking-wider uppercase text-stone-900">{settings.institutionName}</h1>
            <p className="text-[11px] font-bold tracking-wide text-stone-700 uppercase mt-0.5">Sistem Laporan Evaluasi Harian & Perkembangan Program Tahfidzul Quran</p>
            <p className="text-[10px] text-stone-550 italic mt-0.5">Kompleks Pendidikan Quran • Terdaftar Resmi • Surat Keputusan Kementerian Agama RI</p>
          </div>

          <div className="text-center mb-6">
            <h2 className="text-base font-extrabold tracking-wider uppercase border-b border-stone-250 pb-1.5 inline-block px-4">Laporan Hasil Evaluasi Santri (Rapor)</h2>
          </div>

          {/* Student details details board */}
          <div className="grid grid-cols-2 gap-4 text-[11px] mb-6 leading-relaxed border border-stone-200 p-4 rounded-xl">
            <div className="space-y-1">
              <table>
                <tbody>
                  <tr>
                    <td className="font-bold text-stone-500 py-0.5 pr-2 w-28 uppercase">Nama Lengkap</td>
                    <td className="font-extrabold text-stone-900">: {printableStudent.name}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-stone-500 py-0.5 pr-2 w-28 uppercase">Nomor Induk (NIS)</td>
                    <td className="font-mono font-bold text-stone-900">: {printableStudent.nis || '-'}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-stone-500 py-0.5 pr-2 w-28 uppercase">Jenis Kelamin</td>
                    <td className="font-bold text-stone-900">: {printableStudent.gender === 'L' ? 'Ikhwan (Laki-laki)' : 'Akhwat (Perempuan)'}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-1 pl-4">
              <table>
                <tbody>
                  <tr>
                    <td className="font-bold text-stone-500 py-0.5 pr-2 w-28 uppercase">Kelas / Halaqah</td>
                    <td className="font-bold text-stone-900">: {printableStudent.classGroup}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-stone-500 py-0.5 pr-2 w-28 uppercase">Ustadz Penguji</td>
                    <td className="font-bold text-stone-900">: {settings.teacherName}</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-stone-500 py-0.5 pr-2 w-28 uppercase">Tanggal Cetak</td>
                    <td className="font-bold text-stone-900">: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Academic Stats board */}
          <div className="grid grid-cols-3 gap-2 text-center mb-6 border border-stone-300 rounded-xl p-3 bg-stone-50/50">
            <div>
              <span className="text-[9px] uppercase font-bold text-stone-400 block tracking-wider">Total Setoran / Riwayat</span>
              <span className="text-base font-extrabold text-stone-800">{printableAssessments.length} Sesi Evaluasi</span>
            </div>
            <div>
              <span className="text-[9px] uppercase font-bold text-stone-400 block tracking-wider">Akumulatif Rata-Rata</span>
              <span className="text-base font-extrabold text-stone-800">
                {printableAssessments.length > 0
                  ? (printableAssessments.reduce((sum, a) => sum + a.averageScore, 0) / printableAssessments.length).toFixed(1)
                  : '0.0'}
              </span>
            </div>
            <div>
              <span className="text-[9px] uppercase font-bold text-stone-400 block tracking-wider">Predikat Akhir</span>
              <span className="text-base font-extrabold text-emerald-800 uppercase tracking-wide">
                {printableAssessments.length > 0
                  ? (() => {
                      const score = parseFloat((printableAssessments.reduce((sum, a) => sum + a.averageScore, 0) / printableAssessments.length).toFixed(1));
                      if (score >= 91) return 'Mumtaz';
                      if (score >= 81) return 'Jayyid Jiddan';
                      if (score >= 71) return 'Jayyid';
                      if (score >= 61) return 'Maqbul';
                      return 'Rasib';
                    })()
                  : '-'}
              </span>
            </div>
          </div>

          {/* Evaluation Ledger History Table */}
          <h3 className="text-[10px] font-extrabold text-stone-500 uppercase tracking-widest mb-2 font-mono">I. Catatan Riwayat Lengkap Evaluasi Setoran</h3>
          {printableAssessments.length === 0 ? (
            <p className="text-xs text-stone-400 italic text-center py-6 border border-dashed border-stone-250 rounded-lg">Belum memiliki rekaman setoran evaluasi.</p>
          ) : (
            <table className="w-full text-left text-[10px] border border-stone-300 border-collapse mb-8 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-stone-100 text-stone-700 font-extrabold uppercase border-b border-stone-300">
                  <th className="py-2 px-2.5 border-r border-stone-250 w-8 text-center">No</th>
                  <th className="py-2 px-2.5 border-r border-stone-250 w-24">Tanggal</th>
                  <th className="py-2 px-2.5 border-r border-stone-250 w-20 uppercase">Model</th>
                  <th className="py-2 px-2.5 border-r border-stone-250">Surah - Ayat</th>
                  <th className="py-2 px-2.5 border-r border-stone-250 text-center w-12 text-teal-700">Hafal</th>
                  <th className="py-2 px-2.5 border-r border-stone-250 text-center w-12 text-cyan-700">Fasoha</th>
                  <th className="py-2 px-2.5 border-r border-stone-250 text-center w-12 text-indigo-700">Tajwid</th>
                  <th className="py-2 px-2.5 border-r border-stone-250 text-center w-14">Rata</th>
                  <th className="py-2 px-2.5 text-center w-24 uppercase">Predikat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-300">
                {printableAssessments.map((rec, rIdx) => {
                  const surahInfo = SURAH_DATABASE.find(s => s.number === rec.surahNumber);
                  const surahLabel = surahInfo ? `${surahInfo.number}. ${surahInfo.name}` : `Surah ${rec.surahNumber}`;
                  return (
                    <tr key={rec.id} className="align-middle justify-center">
                      <td className="py-2 px-2.5 text-center border-r border-stone-300 font-mono">{rIdx + 1}</td>
                      <td className="py-2 px-2.5 border-r border-stone-300 font-mono">{rec.date}</td>
                      <td className="py-2 px-2.5 border-r border-stone-300 font-bold uppercase text-[9px]">{rec.type}</td>
                      <td className="py-2 px-2.5 border-r border-stone-300 font-semibold text-stone-800">{surahLabel} (Ayat {rec.startVerse} - {rec.endVerse})</td>
                      <td className="py-2 px-2.5 text-center border-r border-stone-300 font-mono font-bold">{rec.scores.hafal}</td>
                      <td className="py-2 px-2.5 text-center border-r border-stone-300 font-mono font-bold">{rec.scores.fasoha}</td>
                      <td className="py-2 px-2.5 text-center border-r border-stone-300 font-mono font-bold">{rec.scores.tajwid}</td>
                      <td className="py-2 px-2.5 text-center border-r border-stone-300 font-extrabold font-mono text-stone-900">{rec.averageScore}</td>
                      <td className="py-2 px-2.5 text-center font-bold text-stone-700">{rec.grade}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* Signature lines boxes layout */}
          <div className="grid grid-cols-2 gap-8 text-[11px] pt-8 leading-relaxed mt-16 shrink-0">
            <div className="text-center">
              <p>Mengetahui,</p>
              <p className="font-bold underline uppercase mt-0.5">{settings.institutionName}</p>
              <div className="h-16"></div>
              <p className="font-bold">( ............................................ )</p>
              <p className="text-[10px] text-stone-550">Kepala Lembaga Tahfidz</p>
            </div>

            <div className="text-center">
              <p>Tanggal, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="font-bold mt-0.5">Ustadz Penguji Lapangan</p>
              <div className="h-16 flex items-center justify-center">
                <span className="text-[8px] text-stone-300 border border-stone-200 border-dashed rounded px-2.5 py-0.5 font-mono select-none">STEMPEL RESMI LEMBAGA</span>
              </div>
              <p className="font-bold underline uppercase">( {settings.teacherName} )</p>
              <p className="text-[10px] text-stone-550 font-mono">Evaluator Utama</p>
            </div>
          </div>

        </div>
      )}

    </div>
  </div>
  );
}
