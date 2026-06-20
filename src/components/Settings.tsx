import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Home, 
  Moon, 
  Sun, 
  Sparkles, 
  Save, 
  CheckCircle2, 
  ShieldCheck,
  Users,
  UserPlus,
  Trash2,
  Lock,
  UserCheck,
  ShieldAlert,
  Pencil,
  X
} from 'lucide-react';
import { AppUser } from '../types';

interface SettingsProps {
  teacherName: string;
  institutionName: string;
  darkMode: boolean;
  onSaveSettings: (teacherName: string, institutionName: string) => void;
  onToggleDarkMode: (enabled: boolean) => void;
  
  // Custom User Management System Props
  users: AppUser[];
  activeUser: AppUser;
  onAddUser: (name: string, username: string, role: 'admin_pusat' | 'ustadz', password?: string) => void;
  onUpdateUser: (id: string, name: string, username: string, role: 'admin_pusat' | 'ustadz', password?: string) => void;
  onDeleteUser: (userId: string) => void;
  onSwitchUser: (userId: string) => void;
}

export default function Settings({
  teacherName: currentTeacher,
  institutionName: currentInstitution,
  darkMode,
  onSaveSettings,
  onToggleDarkMode,
  users,
  activeUser,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onSwitchUser
}: SettingsProps) {
  // Input states for Institution General Settings
  const [institution, setInstitution] = useState(currentInstitution);
  const [successMsg, setSuccessMsg] = useState(false);

  // New User Form States
  const [newUserName, setNewUserName] = useState('');
  const [newUserUsername, setNewUserUsername] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin_pusat' | 'ustadz'>('ustadz');
  const [userSuccessMsg, setUserSuccessMsg] = useState(false);
  const [userErrorMsg, setUserErrorMsg] = useState('');

  // Support user modifications
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);

  const isAdmin = activeUser.role === 'admin_pusat';

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    // Save general settings (the current examiner name is handled by the active user name)
    onSaveSettings(activeUser.name, institution);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
    }, 3000);
  };

  const handleCreateOrUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Authorization check: Admin can manage anything. Non-admin can only edit their own account details.
    if (editingUser) {
      if (!isAdmin && editingUser.id !== activeUser.id) {
        setUserErrorMsg('Anda hanya diperbolehkan menyunting profil Anda sendiri.');
        return;
      }
    } else {
      if (!isAdmin) {
        setUserErrorMsg('Hanya Admin Pusat yang berhak mendaftarkan akun baru.');
        return;
      }
    }

    if (!newUserName.trim() || !newUserUsername.trim() || !newUserPassword.trim()) {
      setUserErrorMsg('Nama, Username, dan Password harus diisi lengkap.');
      return;
    }

    if (newUserPassword.trim().length < 4) {
      setUserErrorMsg('Kata sandi harus minimal memiliki 4 karakter.');
      return;
    }

    // Check duplicate username if username has changed
    const usernameChanged = editingUser 
      ? newUserUsername.trim().toLowerCase() !== editingUser.username.toLowerCase()
      : true;

    if (usernameChanged) {
      const exists = users.some(u => u.username.toLowerCase() === newUserUsername.trim().toLowerCase());
      if (exists) {
        setUserErrorMsg('Username sudah terdaftar.');
        return;
      }
    }

    // Protect last Admin role
    if (editingUser && editingUser.role === 'admin_pusat' && newUserRole !== 'admin_pusat') {
      const adminCount = users.filter(u => u.role === 'admin_pusat').length;
      if (adminCount <= 1) {
        setUserErrorMsg('Harus tersisa minimal satu user dengan peran Admin Pusat di sistem.');
        return;
      }
    }

    if (editingUser) {
      // Modify existing account card
      onUpdateUser(editingUser.id, newUserName.trim(), newUserUsername.trim().toLowerCase(), newUserRole, newUserPassword.trim());
      setEditingUser(null);
      setUserSuccessMsg(true);
      setNewUserName('');
      setNewUserUsername('');
      setNewUserPassword('');
      setNewUserRole('ustadz');
    } else {
      // Add new account card
      onAddUser(newUserName.trim(), newUserUsername.trim().toLowerCase(), newUserRole, newUserPassword.trim());
      setUserSuccessMsg(true);
      setNewUserName('');
      setNewUserUsername('');
      setNewUserPassword('');
      setNewUserRole('ustadz');
    }

    setUserErrorMsg('');
    setTimeout(() => {
      setUserSuccessMsg(false);
    }, 3000);
  };

  const handleStartEdit = (user: AppUser) => {
    setEditingUser(user);
    setNewUserName(user.name);
    setNewUserUsername(user.username);
    setNewUserPassword(user.password || '123456');
    setNewUserRole(user.role);
    setUserErrorMsg('');
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setNewUserName('');
    setNewUserUsername('');
    setNewUserPassword('');
    setNewUserRole('ustadz');
    setUserErrorMsg('');
  };

  const handleDeleteUserClick = (id: string) => {
    if (!isAdmin) return;
    if (id === activeUser.id) {
      alert('Anda tidak dapat menghapus akun yang sedang Anda gunakan saat ini.');
      return;
    }
    
    // Count Admin Pusat
    const adminCount = users.filter(u => u.role === 'admin_pusat').length;
    const targetUser = users.find(u => u.id === id);
    if (targetUser?.role === 'admin_pusat' && adminCount <= 1) {
      alert('Harus tersisa minimal satu user dengan peran Admin Pusat di sistem.');
      return;
    }

    if (confirm(`Apakah Anda yakin ingin menghapus user "${targetUser?.name}" dari sistem?`)) {
      onDeleteUser(id);
    }
  };

  return (
    <div id="settings-view" className="space-y-6 max-w-6xl mx-auto">
      
      {/* Title */}
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl text-emerald-600 dark:text-emerald-400 shadow-sm shrink-0">
          <SettingsIcon className="w-5.5 h-5.5" />
        </div>
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Pengaturan & Otoritas Role</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Menejemen Pengguna (Admin vs Ustadz) & Identitas Lembaga</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ==========================================
            LEFT COLUMN: THEME & GENERAL INST. PROFILE (4 cols)
           ========================================== */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Active User Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white p-5 rounded-3xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-2 mb-4">
              <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Sesi Akun Aktif</span>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-extrabold text-base flex items-center justify-center shadow-md shadow-emerald-950/40">
                {activeUser.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full inline-block mb-1 ${
                  isAdmin 
                    ? 'bg-amber-400/10 text-amber-300 border border-amber-400/30' 
                    : 'bg-sky-400/10 text-sky-300 border border-sky-400/30'
                }`}>
                  {isAdmin ? '🛡️ Admin Pusat' : '👤 User / Ustadz'}
                </span>
                <p className="font-extrabold text-xs md:text-sm text-white truncate leading-snug">{activeUser.name}</p>
                <p className="text-[10px] text-slate-450 font-mono mt-0.5">@{activeUser.username}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-medium">Beralih Akun (Ubah Evaluator)</span>
              <span className="text-[10px] text-emerald-400 font-mono font-bold">Aktif</span>
            </div>

            {/* Switch User Selection dropdown inside card */}
            <div className="mt-2.5">
              <select
                value={activeUser.id}
                onChange={(e) => onSwitchUser(e.target.value)}
                className="w-full bg-slate-800 hover:bg-slate-750 text-xs text-slate-200 border border-slate-750 rounded-xl px-3 py-2 font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id} className="text-slate-800 bg-white font-medium">
                    {u.name} ({u.role === 'admin_pusat' ? 'Admin' : 'Ustadz'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Stats/Identity indicator cards */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-750 p-5 rounded-3xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">Status Sistem</span>
            </div>
            
            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-slate-400 dark:text-slate-500 text-[10px] block uppercase font-bold">Kop Lembaga</span>
                <p className="font-extrabold text-slate-800 dark:text-slate-205 mt-0.5 truncate">{currentInstitution}</p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-750 flex items-center justify-between">
                <span className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold">Total Akun Terdaftar</span>
                <span className="font-mono font-bold bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-700 px-2 py-0.5 rounded text-[11px] text-slate-700 dark:text-slate-350">{users.length} Akun</span>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold font-mono text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                SISTEM OFFLINE-LOCAL SECURE
              </div>
            </div>
          </div>

          {/* Theme card */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-750 p-5 rounded-3xl shadow-sm flex flex-col justify-between">
            <div className="space-y-1.5">
              <span className="text-[10px] block uppercase font-bold text-slate-400 dark:text-slate-500 font-mono">Mode Tema Visual</span>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">Beralih tema gelap atau terang sesuai kenyamanan pandangan mata Anda.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mt-4">
              <button
                type="button"
                onClick={() => onToggleDarkMode(false)}
                className={`py-2 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-left cursor-pointer ${
                  !darkMode 
                    ? 'bg-emerald-50 dark:bg-slate-700/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900 shadow-sm' 
                    : 'bg-slate-50 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 border-slate-150 dark:border-slate-800 hover:bg-slate-100'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-500" />
                Terang
              </button>
              
              <button
                type="button"
                onClick={() => onToggleDarkMode(true)}
                className={`py-2 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-left cursor-pointer ${
                  darkMode 
                    ? 'bg-emerald-50 dark:bg-slate-700/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900 shadow-sm' 
                    : 'bg-slate-50 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 border-slate-155 hover:bg-slate-100'
                }`}
              >
                <Moon className="w-4 h-4 text-sky-500" />
                Gelap
              </button>
            </div>
          </div>

        </div>

        {/* ==========================================
            RIGHT COLUMN: INSTITUTION NAME AND USERS LIST (8 cols)
           ========================================== */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Institution Editor Card */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-750 p-6 md:p-7 rounded-3xl shadow-sm">
            <form onSubmit={handleSaveGeneral} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-750 pb-3">
                <h3 className="font-sans font-bold text-slate-850 dark:text-white text-sm uppercase tracking-wider block">
                  Identitas Lembaga Pendidikan
                </h3>
                {!isAdmin && (
                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-900 text-slate-500 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" /> Hanya Admin
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Home className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Nama Lembaga Tahfidz
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    disabled={!isAdmin}
                    placeholder="Contoh: Lembaga Tahfidz Al-Ikhlas..."
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-205 dark:border-slate-700 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 dark:focus:ring-emerald-950/20 text-xs md:text-sm font-semibold text-slate-850 dark:text-slate-100 outline-none transition-all disabled:opacity-65 disabled:bg-slate-100/30 disabled:cursor-not-allowed"
                  />
                </div>
                {!isAdmin ? (
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Hanya pengguna dengan peran "Admin Pusat" yang dapat mengubah nama lembaga.
                  </p>
                ) : (
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Nama ini akan diletakkan pada kepala (Kop Surat) setiap berkas Rapor PDF santri.</span>
                )}
              </div>

              {isAdmin && (
                <div className="flex justify-end pt-2">
                  <div className="flex items-center gap-3">
                    {successMsg && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 animate-fade-in">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tersimpan!
                      </span>
                    )}
                    <button
                      type="submit"
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs py-2.5 px-5 rounded-xl transition-all shadow-md shadow-emerald-950/10 hover:shadow-emerald-950/20 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Save className="w-4 h-4 text-emerald-100" />
                      Simpan Identitas
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* User & Role Management Board */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-750 p-6 md:p-7 rounded-3xl shadow-sm">
            <div className="border-b border-slate-100 dark:border-slate-750 pb-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-sans font-bold text-slate-850 dark:text-white text-sm uppercase tracking-wider block">
                  🛡️ Manajemen Pengguna & Akun Evaluator
                </h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">Kelola seluruh ustadz penilai serta tingkatan otorasinya</p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-bold font-mono uppercase bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                {users.length} Akun Terdaftar
              </span>
            </div>

            {/* Subgrid: Form Add User and User List */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Box 1: Form Tambah User (Left) */}
              <div className="md:col-span-5 space-y-4">
                <div className="bg-slate-50 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-150 dark:border-slate-755">
                  <h4 className="font-bold text-xs text-slate-755 dark:text-white uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                    {editingUser ? (
                      <>
                        <Pencil className="w-4 h-4 text-amber-500 animate-pulse" />
                        <span>Sunting Profil {editingUser.id === activeUser.id ? '(Anda)' : ''}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                        <span>Tambah Akun Baru</span>
                      </>
                    )}
                  </h4>

                  {isAdmin || (editingUser && editingUser.id === activeUser.id) ? (
                    <form onSubmit={handleCreateOrUpdateUser} className="space-y-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest block mb-1">Nama Lengkap</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Ust. Hilman, S.Pd."
                          value={newUserName}
                          onChange={(e) => setNewUserName(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-205 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl outline-none focus:border-emerald-500 font-bold text-slate-750 dark:text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest block mb-1">Username Unik</label>
                        <input
                          type="text"
                          required
                          placeholder="hilman_tahfidz"
                          value={newUserUsername}
                          onChange={(e) => setNewUserUsername(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-205 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl outline-none focus:border-emerald-500 font-mono text-slate-750 dark:text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest block mb-1">Kata Sandi / Password</label>
                        <input
                          type="password"
                          required
                          placeholder="Masukkan password baru"
                          value={newUserPassword}
                          onChange={(e) => setNewUserPassword(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-205 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl outline-none focus:border-emerald-500 font-bold text-slate-750 dark:text-slate-100"
                        />
                      </div>

                      {isAdmin && (
                        <div>
                          <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest block mb-1">Pilih Tingkatan Role</label>
                          <div className="grid grid-cols-2 gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() => setNewUserRole('ustadz')}
                              className={`py-1.5 text-[10px] font-extrabold rounded-lg block cursor-pointer transition-all ${
                                newUserRole === 'ustadz' 
                                  ? 'bg-sky-50 dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-sm border border-slate-200/50 dark:border-slate-600' 
                                  : 'text-slate-450 hover:text-slate-600'
                              }`}
                            >
                              User / Ustadz
                            </button>
                            <button
                              type="button"
                              onClick={() => setNewUserRole('admin_pusat')}
                              className={`py-1.5 text-[10px] font-extrabold rounded-lg block cursor-pointer transition-all ${
                                newUserRole === 'admin_pusat' 
                                  ? 'bg-amber-50 dark:bg-slate-700 text-amber-700 dark:text-amber-300 shadow-sm border border-slate-200/50 dark:border-slate-600' 
                                  : 'text-slate-450 hover:text-slate-600'
                              }`}
                            >
                              Admin Pusat
                            </button>
                          </div>
                        </div>
                      )}

                      {userErrorMsg && (
                        <p className="text-[10px] text-rose-600 dark:text-rose-455 font-bold">{userErrorMsg}</p>
                      )}

                      {userSuccessMsg && (
                        <p className="text-[10px] text-emerald-650 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {editingUser ? 'Perubahan berhasil disimpan!' : 'Akun baru berhasil didaftarkan!'}
                        </p>
                      )}

                      {editingUser ? (
                        <div className="flex gap-2 pt-2">
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="w-1/3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-extrabold text-xs py-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1"
                          >
                            <X className="w-3.5 h-3.5" />
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="w-2/3 bg-emerald-600 hover:bg-emerald-500 font-extrabold text-white text-xs py-2.5 rounded-xl cursor-pointer transition-all shadow-md shadow-emerald-950/10 hover:shadow-emerald-950/20 flex items-center justify-center gap-1"
                          >
                            <Save className="w-3.5 h-3.5 text-emerald-100" />
                            Simpan
                          </button>
                        </div>
                      ) : (
                        <button
                          type="submit"
                          className="w-full mt-2 bg-sky-600 hover:bg-sky-500 font-extrabold text-white text-xs py-2.5 rounded-xl cursor-pointer transition-all shadow-md shadow-sky-950/10 hover:shadow-sky-950/20 flex items-center justify-center gap-1.5"
                        >
                          <UserPlus className="w-4 h-4 text-sky-100" />
                          Daftarkan Pengguna
                        </button>
                      )}
                    </form>
                  ) : (
                    <div className="text-center py-6 px-4 bg-slate-100/50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-750 rounded-2xl">
                      <Lock className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                      <p className="text-[11px] font-bold text-slate-700 dark:text-slate-350 leading-snug">Tambah Pengguna Dinonaktifkan</p>
                      <p className="text-[10px] text-slate-450 mt-1">Anda masuk sebagai peran "User/Ustadz". Hanya level Admin Pusat yang berhak meregistrasi ustadz baru ke dalam sistem.</p>
                      <p className="text-[10px] text-slate-450 mt-1">Namun, Anda dapat menyunting nama lengkap & info login akun aktif Anda menggunakan tomboh ubah (Pensil ✏️) di daftar kanan.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Box 2: Users List Table (Right) */}
              <div className="md:col-span-7 space-y-3">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">Daftar Pengguna Aktif & Keamanan</span>
                
                <div className="border border-slate-105 dark:border-slate-750 bg-slate-50 dark:bg-slate-900/10 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 uppercase font-black text-[9px] tracking-wider border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="py-2.5 px-3">Nama</th>
                        <th className="py-2.5 px-3">Kata Sandi</th>
                        <th className="py-2.5 px-3">Peran / Otoritas</th>
                        <th className="py-2.5 px-3 text-center">Menu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-755 text-slate-650 dark:text-slate-300">
                      {users.map((u) => {
                        const isThisActive = u.id === activeUser.id;
                        const canEditThisRecord = isAdmin || isThisActive;
                        return (
                          <tr key={u.id} className={`hover:bg-slate-100/40 dark:hover:bg-slate-800/20 ${isThisActive ? 'bg-emerald-50/20 dark:bg-emerald-950/10' : ''}`}>
                            <td className="py-3 px-3">
                              <div className="min-w-0">
                                <p className="font-bold text-slate-850 dark:text-slate-100 flex items-center gap-1.5 truncate">
                                  {u.name}
                                  {isThisActive && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" title="Sedang Anda pakai" />
                                  )}
                                </p>
                                <p className="text-[10px] text-slate-400 font-mono">@{u.username}</p>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-mono font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-700 dark:text-slate-300 select-all" title="Klik ganda untuk menyalin">
                                {u.password || '123456'}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase inline-block ${
                                u.role === 'admin_pusat' 
                                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40' 
                                  : 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border border-sky-100/60 dark:border-sky-900/40'
                              }`}>
                                {u.role === 'admin_pusat' ? 'Admin Pusat' : 'User (Ustadz)'}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                {canEditThisRecord && (
                                  <button
                                    type="button"
                                    onClick={() => handleStartEdit(u)}
                                    className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-700 text-amber-600 hover:text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors cursor-pointer shadow-sm"
                                    title="Sunting profil akun ini"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {isAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteUserClick(u.id)}
                                    disabled={isThisActive}
                                    className={`p-1.5 rounded-lg border text-red-650 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors ${
                                      isThisActive 
                                        ? 'opacity-25 cursor-not-allowed border-transparent text-slate-350' 
                                        : 'border-slate-100 dark:border-slate-700 text-rose-500 hover:text-rose-600 dark:text-rose-400 cursor-pointer shadow-sm'
                                    }`}
                                    title={isThisActive ? 'Tidak dapat menghapus diri sendiri' : 'Hapus akun dari sistem'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
