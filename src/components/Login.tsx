import React, { useState } from 'react';
import { IdCard, Lock, ArrowLeft, Loader2, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginProps {
  onBack: () => void;
  onLoginSuccess: (nationalId: string) => void;
}

export default function Login({ onBack, onLoginSuccess }: LoginProps) {
  const [nationalId, setNationalId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveredPassword, setRecoveredPassword] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nationalId.length < 14) {
      setError("يرجى إدخال رقم قومي صحيح مكون من 14 رقم");
      return;
    }
    if (password.length !== 6) {
      setError("كلمة المرور يجب أن تكون 6 أرقام");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nationalId, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "فشل تسجيل الدخول");
      }

      const data = await response.json();
      onLoginSuccess(data.nationalId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nationalId.length < 14) {
      setError("يرجى إدخال الرقم القومي للبحث عن كلمة المرور");
      return;
    }

    setLoading(true);
    setError(null);
    setRecoveredPassword(null);

    try {
      const response = await fetch(`/api/recover-password/${nationalId}`);
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "الرقم القومي غير مسجل");
      }
      const data = await response.json();
      setRecoveredPassword(data.password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0e11] pt-24 pb-12 flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-[#1a1d21] border border-[#2a2e35] rounded-lg p-8 shadow-2xl space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded mb-4">
            {recoveryMode ? <AlertCircle className="w-8 h-8 text-primary" /> : <Lock className="w-8 h-8 text-primary" />}
          </div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">
            {recoveryMode ? "استعادة كلمة المرور" : "تسجيل الدخول"}
          </h2>
          <p className="text-muted-foreground text-sm font-bold">
            {recoveryMode 
              ? "أدخل رقمك القومي لاسترجاع كلمة المرور الخاصة بك" 
              : "أهلاً بك مجدداً! يرجى إدخال بياناتك للمتابعة"}
          </p>
        </div>

        {error && (
          <div className="p-4 bg-destructive/10 text-destructive rounded border border-destructive/20 text-xs font-black uppercase tracking-wider flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {recoveredPassword && (
          <div className="p-6 bg-secondary/10 text-secondary rounded border border-secondary/20 space-y-4 text-center">
            <div className="flex items-center justify-center gap-2 font-black uppercase tracking-widest text-xs">
              <CheckCircle2 className="w-4 h-4" />
              Password Found
            </div>
            <div className="text-4xl font-black tracking-[0.3em] font-mono text-white">
              {recoveredPassword}
            </div>
            <p className="text-[10px] opacity-80 font-bold uppercase">يرجى الاحتفاظ بها جيداً واستخدامها لتسجيل الدخول</p>
            <button 
              onClick={() => {
                setRecoveryMode(false);
                setPassword(recoveredPassword);
                setRecoveredPassword(null);
              }}
              className="text-xs underline font-black uppercase tracking-widest hover:text-white transition-colors"
            >
              Go to Login
            </button>
          </div>
        )}

        <form onSubmit={recoveryMode ? handleRecover : handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mr-1">National ID</label>
              <div className="relative">
                <IdCard className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="text"
                  placeholder="14 Digits"
                  value={nationalId}
                  onChange={(e) => setNationalId(e.target.value.replace(/\D/g, '').slice(0, 14))}
                  className="w-full pr-12 pl-4 py-4 bg-[#0b0e11] border border-[#2a2e35] rounded text-white focus:border-primary outline-none font-black tracking-widest"
                  required
                />
              </div>
            </div>

            {!recoveryMode && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mr-1">Password</label>
                <div className="relative">
                  <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="6 Digits"
                    value={password}
                    onChange={(e) => setPassword(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full pr-12 pl-12 py-4 bg-[#0b0e11] border border-[#2a2e35] rounded text-white focus:border-primary outline-none font-black tracking-[0.5em]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {!recoveryMode && (
            <div className="flex justify-end">
              <button 
                type="button"
                onClick={() => {
                  setRecoveryMode(true);
                  setError(null);
                  setRecoveredPassword(null);
                }}
                className="text-[10px] text-primary font-black uppercase tracking-widest hover:text-white transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <div className="space-y-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-hero flex items-center justify-center gap-2 py-4 text-lg uppercase tracking-widest"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (recoveryMode ? "Recover" : "Login")}
              {!loading && <ArrowLeft className="w-5 h-5" />}
            </button>
            
            <button
              type="button"
              onClick={recoveryMode ? () => setRecoveryMode(false) : onBack}
              className="w-full py-2 text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] hover:text-white transition-colors"
            >
              {recoveryMode ? "Back to Login" : "Back to Home"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
