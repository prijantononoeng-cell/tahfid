import React, { useState } from 'react';
import { AppUser } from '../types';
import { 
  Lock, 
  User, 
  ShieldCheck, 
  ChevronRight, 
  BookMarked, 
  Info,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Key
} from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  users: AppUser[];
  onLogin: (user: AppUser) => void;
  darkMode: boolean;
  onToggleDarkMode: (enabled: boolean) => void;
  institutionName: string;
}

export default function Login({
  users,
  onLogin,
  darkMode,
  onToggleDarkMode,
  institutionName
}: LoginProps) {
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');
  const [usernameInput, setUsernameInput] = useState<string>(users[0]?.username || '');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const currentSelectedUser = users.find(u => u.id === selectedUserId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!usernameInput.trim()) {
      setErrorMsg('Silakan masukkan username.');
      return;
    }

    if (!passwordInput.trim()) {
      setErrorMsg('Silakan masukkan kata sandi.');
      return;
    }

    // Find user matching the entered username (case-insensitive)
    const matchedUser = users.find(
      u => u.username.toLowerCase() === usernameInput.trim().toLowerCase()
    );

    if (!matchedUser) {
      setErrorMsg('Username tidak terdaftar di sistem.');
      return;
    }

    // Retrieve corresponding password
    const correctPassword = matchedUser.password || (matchedUser.username === 'ahmad_muzakki' ? 'admin123' : matchedUser.username === 'aminah_saj' ? 'ustadz123' : '123456');

    if (passwordInput.trim() !== correctPassword) {
      setErrorMsg('Kata sandi salah. Silakan periksa kembali.');
      return;
    }

    // Success login!
    onLogin(matchedUser);
  };

  const handleQuickLogin = (user: AppUser) => {
    setSelectedUserId(user.id);
    setUsernameInput(user.username);
    setPasswordInput('');
    setErrorMsg('');
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between transition-all duration-300 relative overflow-hidden px-4 py-8 ${
      darkMode 
        ? 'bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-950 text-white' 
        : 'bg-gradient-to-br from-emerald-50 via-slate-50 to-emerald-100/60 text-slate-800'
    }`}>
      {/* Absolute Ambient Background Blobs */}
      <div className={`absolute top-[-10%] left-[-20%] w-[60%] h-[70vh] rounded-full blur-[120px] pointer-events-none transition-all duration-500 ${
        darkMode ? 'bg-emerald-500/10' : 'bg-emerald-200/40'
      }`} />
      <div className={`absolute bottom-[-10%] right-[-10%] w-[50%] h-[60vh] rounded-full blur-[120px] pointer-events-none transition-all duration-500 ${
        darkMode ? 'bg-teal-500/10' : 'bg-emerald-300/30'
      }`} />

      {/* Top Header Row */}
      <div className="w-full max-w-lg mx-auto flex justify-between items-center z-10 select-none">
        <div className="flex items-center gap-2">
          <BookMarked className={`w-6 h-6 ${darkMode ? 'text-emerald-450' : 'text-emerald-600'}`} />
          <div>
            <span className={`text-[10px] font-bold tracking-widest block uppercase font-mono ${darkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>TahfidzMaster v2.1</span>
            <span className={`text-xs font-extrabold tracking-wide ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{institutionName}</span>
          </div>
        </div>

        {/* Theme mode button */}
        <button
          onClick={() => onToggleDarkMode(!darkMode)}
          className={`p-2.5 rounded-xl transition-all border cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
            darkMode 
              ? 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10' 
              : 'bg-white hover:bg-emerald-50 text-slate-700 border-slate-250/80 shadow-sm'
          }`}
          title="Ubah mode layar"
        >
          {darkMode ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
              <span>Tema Terang</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-sky-600" />
              <span>Tema Gelap</span>
            </>
          )}
        </button>
      </div>

      {/* Main Login Card Panel */}
      <div className="w-full max-w-lg mx-auto my-auto z-10 pt-6 pb-8">
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className={`p-6 md:p-8 rounded-[2.5rem] shadow-2xl relative border transition-all duration-350 ${
            darkMode 
              ? 'bg-slate-900/80 backdrop-blur-xl border-slate-850' 
              : 'bg-white/95 backdrop-blur-xl border-slate-200/80'
          }`}
        >
          {/* Lock Icon badge */}
          <div className={`w-14 h-14 rounded-2.5xl font-extrabold text-base flex items-center justify-center shadow-lg absolute -top-7 left-1/2 -translate-x-1/2 border transition-all ${
            darkMode 
              ? 'bg-gradient-to-tr from-emerald-600 to-emerald-400 text-slate-950 border-slate-900 shadow-emerald-950/40' 
              : 'bg-gradient-to-tr from-emerald-600 to-emerald-555 text-white border-white shadow-emerald-500/20'
          }`}>
            <Lock className="w-6 h-6 text-white" />
          </div>

          <div className="text-center mt-6 mb-7">
            <h2 className={`text-xl md:text-2xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>Portal Rumah Tahfidz</h2>
            <p className={`text-xs font-semibold uppercase tracking-wider mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Sistem Evaluasi Al-Quran & Ledger Riwayat</p>
          </div>

          {/* Quick Access Account Selection Carousel / Grid */}
          <div className="mb-6">
            <span className={`text-[10px] Richmond uppercase font-bold tracking-widest block mb-3 font-mono ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Daftar Akun Penguji:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {users.map(u => {
                const isActive = u.username.toLowerCase() === usernameInput.trim().toLowerCase();
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickLogin(u)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 relative ${
                      isActive 
                        ? (darkMode 
                            ? 'bg-emerald-950/50 border-emerald-450 text-white shadow-md' 
                            : 'bg-emerald-50/80 border-emerald-250 text-emerald-900 shadow-sm'
                          )
                        : (darkMode 
                            ? 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:text-white' 
                            : 'bg-slate-50 border-slate-150 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                          )
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${
                      isActive 
                        ? 'bg-emerald-600 text-white' 
                        : (darkMode ? 'bg-slate-850 text-slate-350' : 'bg-slate-200 text-slate-650')
                    }`}>
                      {u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    
                    <div className="min-w-0 flex-1">
                      <p className={`font-bold text-xs truncate leading-snug ${isActive && !darkMode ? 'text-emerald-950 font-extrabold' : ''}`}>{u.name}</p>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded mt-1 inline-block ${
                        u.role === 'admin_pusat' 
                          ? (darkMode ? 'bg-amber-400/10 text-amber-300' : 'bg-amber-100 text-amber-800') 
                          : (darkMode ? 'bg-sky-450/10 text-sky-300' : 'bg-sky-100 text-sky-850')
                      }`}>
                        {u.role === 'admin_pusat' ? '🛡️ Admin' : '👤 Ustadz'}
                      </span>
                    </div>

                    {isActive && (
                      <span className="w-3 h-3 bg-emerald-500 rounded-full border border-slate-900 absolute top-1.5 right-1.5 flex items-center justify-center">
                        <span className="w-1 h-1 bg-white rounded-full" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Action Box */}
          <form onSubmit={handleSubmit} className={`space-y-4 pt-4 border-t ${darkMode ? 'border-slate-800/60' : 'border-slate-150'}`}>
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 font-mono ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                <User className={`w-3.5 h-3.5 ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`} />
                Username Penguji
              </label>
              <input
                type="text"
                required
                placeholder="Masukkan username anda"
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(e.target.value);
                  setErrorMsg('');
                }}
                className={`w-full px-4 py-3 border rounded-xl outline-none font-bold text-xs md:text-sm tracking-wide transition-all ${
                  darkMode 
                    ? 'bg-slate-950/70 text-slate-100 border-slate-800 focus:border-emerald-500' 
                    : 'bg-slate-50 text-slate-850 border-slate-250 focus:border-emerald-500 focus:bg-white'
                }`}
              />
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 font-mono ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                <Key className={`w-3.5 h-3.5 ${darkMode ? 'text-emerald-450' : 'text-emerald-600'}`} />
                Kata Sandi / Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Masukkan password..."
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setErrorMsg('');
                  }}
                  className={`w-full pl-4 pr-11 py-3 border rounded-xl outline-none font-bold text-xs md:text-sm tracking-wide transition-all ${
                    darkMode 
                      ? 'bg-slate-950/70 text-slate-100 border-slate-800 focus:border-emerald-500' 
                      : 'bg-slate-50 text-slate-850 border-slate-250 focus:border-emerald-500 focus:bg-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-slate-800/25 cursor-pointer text-slate-450 hover:text-slate-300 transition-colors shrink-0`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className={`text-xs font-bold border p-2.5 rounded-xl flex items-center gap-1.5 leading-snug ${
                darkMode 
                  ? 'text-rose-400 bg-rose-955/20 border-rose-900' 
                  : 'text-rose-700 bg-rose-50 border-rose-200'
              }`}>
                <Info className="w-4 h-4 shrink-0" />
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className={`w-full py-3.5 rounded-2xl font-black tracking-wider text-xs uppercase shadow-lg transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 cursor-pointer ${
                darkMode 
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:opacity-95 text-slate-950 shadow-emerald-950/20' 
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-600/10'
              }`}
            >
              <span>Verifikasi & Masuk Dashboard</span>
              <ChevronRight className="w-4.5 h-4.5" />
            </button>
          </form>

          {/* Guidelines info */}
          <div className={`mt-5 flex items-start gap-2 border p-3.5 rounded-2xl text-[10px] ${
            darkMode 
              ? 'bg-slate-950/40 border-slate-850 text-slate-400' 
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}>
            <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <div className="space-y-1 leading-relaxed">
              <span className={`font-bold uppercase block ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>PETUNJUK AKUN PENGECEK:</span>
              <p>Untuk login simulasi awal, gunakan kredensial berikut:</p>
              <ul className="list-disc pl-4 space-y-0.5 font-mono">
                <li>Admin: <strong className={darkMode ? 'text-emerald-300' : 'text-emerald-700'}>ahmad_muzakki</strong> • Sandi: <strong className={darkMode ? 'text-emerald-300' : 'text-emerald-700'}>admin123</strong></li>
                <li>Ustadz: <strong className={darkMode ? 'text-emerald-300' : 'text-emerald-700'}>aminah_saj</strong> • Sandi: <strong className={darkMode ? 'text-emerald-300' : 'text-emerald-700'}>ustadz123</strong></li>
              </ul>
              <p className="text-[9px] mt-1 italic">Daftarkan akun baru dengan password bebas di menu <strong>Setelan</strong> setelah masuk sebagai Admin.</p>
            </div>
          </div>

        </motion.div>
      </div>

      {/* Footer copyright section */}
      <div className={`w-full text-center text-[10px] z-10 space-y-1 select-none ${darkMode ? 'text-slate-550' : 'text-slate-450'}`}>
        <p className="font-bold uppercase tracking-widest">Sistem Evaluasi Komprehensif • Rumah Tahfidzul Quran</p>
        <p className="font-mono">Copyright © 2026 Admin Pusat Al-Ikhlas. All Rights Reserved.</p>
      </div>

    </div>
  );
}
