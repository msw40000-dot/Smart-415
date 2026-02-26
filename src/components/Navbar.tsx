import { Train, User, UserPlus, Menu, X, Globe, Moon, Sun, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onRegister: () => void;
  onLogin: () => void;
  onHome: () => void;
  onProfile: () => void;
  onLogout: () => void;
  isLoggedIn: boolean;
}

export default function Navbar({ onRegister, onLogin, onHome, onProfile, onLogout, isLoggedIn }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check system preference or saved preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const toggleLang = () => {
    const newLang = lang === 'ar' ? 'en' : 'ar';
    setLang(newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  };

  const navLinks = [
    { name: lang === 'ar' ? 'الرئيسية' : 'Home', onClick: onHome },
    { name: lang === 'ar' ? 'حجز التذاكر' : 'Book Tickets', onClick: isLoggedIn ? onProfile : onRegister },
    ...(isLoggedIn ? [{ name: lang === 'ar' ? 'حسابي' : 'Profile', onClick: onProfile }] : []),
    { name: lang === 'ar' ? 'جدول المواعيد' : 'Schedules', onClick: () => {} },
    { name: lang === 'ar' ? 'عن سمارت ترين' : 'About Us', onClick: () => {} },
  ];

  return (
    <nav className="sticky top-0 z-50 glass-effect border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <button onClick={onHome} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-glow">
              <Train className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-primary tracking-tight">
              SMART<span className="text-secondary">TRAIN</span>
            </span>
          </button>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={link.onClick}
                className="text-foreground/80 hover:text-primary font-medium transition-colors"
              >
                {link.name}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-muted transition-colors text-foreground/80"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={toggleLang}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-muted transition-colors text-sm font-medium"
            >
              <Globe className="w-4 h-4" />
              {lang === 'ar' ? 'English' : 'العربية'}
            </button>
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <button 
                  onClick={onProfile}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded font-bold hover:opacity-90 transition-opacity"
                >
                  <User className="w-4 h-4" />
                  {lang === 'ar' ? 'حسابي' : 'My Profile'}
                </button>
                <button 
                  onClick={onLogout}
                  className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                  title={lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button 
                  onClick={onLogin}
                  className="px-4 py-2 text-foreground font-bold hover:text-primary transition-colors"
                >
                  {lang === 'ar' ? 'تسجيل الدخول' : 'Login'}
                </button>
                <button 
                  onClick={onRegister}
                  className="flex items-center gap-2 px-4 py-2 bg-secondary text-white rounded font-bold hover:opacity-90 transition-opacity"
                >
                  <UserPlus className="w-4 h-4" />
                  {lang === 'ar' ? 'إنشاء حساب' : 'Register'}
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-muted transition-colors text-foreground/80"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              className="p-2 text-foreground"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-card border-t border-border overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-4">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  className="text-right text-lg font-medium text-foreground/80 hover:text-primary"
                  onClick={() => {
                    link.onClick();
                    setIsOpen(false);
                  }}
                >
                  {link.name}
                </button>
              ))}
              <hr className="border-border" />
              <div className="flex flex-col gap-3">
                <button
                  onClick={toggleLang}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-muted font-medium"
                >
                  <Globe className="w-5 h-5" />
                  {lang === 'ar' ? 'English' : 'العربية'}
                </button>
                {isLoggedIn ? (
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => { onProfile(); setIsOpen(false); }}
                      className="flex items-center justify-center gap-2 w-full py-3 bg-primary text-white rounded font-bold"
                    >
                      <User className="w-5 h-5" />
                      {lang === 'ar' ? 'حسابي' : 'My Profile'}
                    </button>
                    <button 
                      onClick={() => { onLogout(); setIsOpen(false); }}
                      className="flex items-center justify-center gap-2 w-full py-3 bg-destructive/10 text-destructive rounded font-bold"
                    >
                      <LogOut className="w-5 h-5" />
                      {lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => { onLogin(); setIsOpen(false); }}
                      className="flex items-center justify-center gap-2 w-full py-3 bg-muted text-foreground rounded font-bold"
                    >
                      <User className="w-5 h-5" />
                      {lang === 'ar' ? 'تسجيل الدخول' : 'Login'}
                    </button>
                    <button 
                      onClick={() => { onRegister(); setIsOpen(false); }}
                      className="flex items-center justify-center gap-2 w-full py-3 bg-secondary text-white rounded font-bold"
                    >
                      <UserPlus className="w-5 h-5" />
                      {lang === 'ar' ? 'إنشاء حساب' : 'Register'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
