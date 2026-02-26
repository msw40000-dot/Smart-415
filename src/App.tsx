import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TicketCard from './components/TicketCard';
import StatsSection from './components/StatsSection';
import Footer from './components/Footer';
import Register from './components/Register';
import ProfilePage from './components/ProfilePage';
import Login from './components/Login';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

const featuredTrips = [
// ...
  {
    from: 'القاهرة',
    to: 'الإسكندرية',
    departure: '08:00',
    arrival: '10:30',
    duration: '2س 30د',
    price: '150',
    type: 'تالجو - درجة أولى',
    rating: 4.9,
  },
  {
    from: 'القاهرة',
    to: 'أسوان',
    departure: '20:00',
    arrival: '08:00',
    duration: '12س 00د',
    price: '450',
    type: 'قطار نوم - فاخر',
    rating: 4.7,
  },
  {
    from: 'الإسكندرية',
    to: 'الأقصر',
    departure: '15:30',
    arrival: '04:15',
    duration: '12س 45د',
    price: '320',
    type: 'مكيف - درجة ثانية',
    rating: 4.5,
  },
];

export default function App() {
  const [view, setView] = useState<'home' | 'register' | 'profile' | 'login'>('home');
  const [userNationalId, setUserNationalId] = useState<string | null>(null);

  useEffect(() => {
    const savedId = localStorage.getItem('userNationalId');
    if (savedId) {
      setUserNationalId(savedId);
    }
  }, []);

  const handleLogin = (nationalId: string) => {
    setUserNationalId(nationalId);
    localStorage.setItem('userNationalId', nationalId);
    setView('profile');
  };

  const handleLogout = () => {
    setUserNationalId(null);
    localStorage.removeItem('userNationalId');
    setView('home');
  };

  return (
    <div className="min-h-screen flex flex-col" dir="rtl">
      <Navbar 
        onRegister={() => setView('register')} 
        onLogin={() => setView('login')}
        onHome={() => setView('home')} 
        onProfile={() => setView('profile')}
        onLogout={handleLogout}
        isLoggedIn={!!userNationalId}
      />
      
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {view === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Hero onStartBooking={() => userNationalId ? setView('profile') : setView('register')} />
// ...

              {/* Featured Trips Section */}
              <section className="py-20 container mx-auto px-4">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-extrabold text-foreground">الرحلات الأكثر طلباً</h2>
                    <p className="text-muted-foreground font-medium">اختر من بين أفضل الرحلات المتاحة اليوم بأفضل الأسعار</p>
                  </div>
                  <button className="text-primary font-bold flex items-center gap-2 hover:underline">
                    عرض جميع الرحلات
                  </button>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {featuredTrips.map((trip, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <TicketCard {...trip} />
                    </motion.div>
                  ))}
                </div>
              </section>

              <StatsSection />

              {/* Mobile App CTA */}
              <section className="py-20 container mx-auto px-4">
                <div className="bg-primary rounded-[2rem] p-8 md:p-16 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                  <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
                  
                  <div className="grid lg:grid-cols-2 gap-12 items-center relative z-10">
                    <div className="text-white space-y-6">
                      <h2 className="text-4xl md:text-5xl font-extrabold leading-tight">حمل تطبيق سمارت ترين <br /> وسافر بكل سهولة</h2>
                      <p className="text-white/80 text-lg">احصل على تنبيهات فورية بمواعيد القطارات، وخصومات حصرية لمستخدمي التطبيق، وإمكانية تتبع القطار لحظة بلحظة.</p>
                      <div className="flex flex-wrap gap-4">
                        <button className="bg-white text-primary px-8 py-3 rounded-xl font-bold hover:bg-white/90 transition-colors flex items-center gap-2">
                          App Store
                        </button>
                        <button className="bg-secondary text-white px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-amber">
                          Google Play
                        </button>
                      </div>
                    </div>
                    <div className="hidden lg:flex justify-center">
                      <div className="w-64 h-[500px] bg-white/10 rounded-[3rem] border-4 border-white/20 backdrop-blur-md flex items-center justify-center">
                        <div className="text-white/20 font-bold text-xl">App Preview</div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          ) : view === 'register' ? (
            <motion.div
              key="register"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
            >
              <Register onBack={() => setView('home')} onComplete={handleLogin} />
            </motion.div>
          ) : view === 'profile' ? (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ProfilePage nationalId={userNationalId!} onLogout={handleLogout} />
            </motion.div>
          ) : (
            <motion.div
              key="login"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Login onBack={() => setView('home')} onLoginSuccess={handleLogin} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
