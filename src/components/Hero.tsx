import { Search, MapPin, Calendar, Users } from 'lucide-react';
import { motion } from 'motion/react';

export default function Hero({ onStartBooking }: { onStartBooking: () => void }) {
  return (
    <section className="relative min-h-[80vh] flex items-center pt-20 pb-12 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10 bg-[#0b0e11]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl bg-[radial-gradient(circle_at_50%_50%,rgba(36,99,235,0.08),transparent_70%)]" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-start"
          >
            <span className="inline-block px-4 py-1 rounded bg-primary/10 text-primary font-bold text-xs mb-6 uppercase tracking-widest">
              Smart Train Egypt
            </span>
            <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
              سافر بذكاء <br />
              <span className="text-primary">بلمسة واحدة</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              المنصة الأسرع والأكثر أماناً لحجز تذاكر القطارات في مصر. تكنولوجيا متطورة لخدمة راحتك.
            </p>
            <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
              <button onClick={onStartBooking} className="btn-hero text-lg px-10">ابدأ الآن</button>
              <button className="px-10 py-3 rounded border border-border font-bold text-white hover:bg-white/5 transition-colors">
                عرض الرحلات
              </button>
            </div>
          </motion.div>

          {/* Search Form */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-[#1a1d21] p-8 rounded-lg shadow-2xl border border-[#2a2e35] relative"
          >
            <div className="absolute -top-4 right-8 bg-secondary text-white px-4 py-1 rounded text-xs font-bold uppercase tracking-wider">
              Search
            </div>
            
            <div className="space-y-6 mt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-primary" /> From
                  </label>
                  <select className="w-full p-3 rounded border border-border bg-[#0b0e11] text-white focus:border-primary outline-none appearance-none font-bold">
                    <option>القاهرة</option>
                    <option>الإسكندرية</option>
                    <option>الأقصر</option>
                    <option>أسوان</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-secondary" /> To
                  </label>
                  <select className="w-full p-3 rounded border border-border bg-[#0b0e11] text-white focus:border-primary outline-none appearance-none font-bold">
                    <option>الإسكندرية</option>
                    <option>القاهرة</option>
                    <option>أسوان</option>
                    <option>الأقصر</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-3 h-3 text-primary" /> Date
                  </label>
                  <input type="date" className="w-full p-3 rounded border border-border bg-[#0b0e11] text-white focus:border-primary outline-none font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-3 h-3 text-primary" /> Passengers
                  </label>
                  <select className="w-full p-3 rounded border border-border bg-[#0b0e11] text-white focus:border-primary outline-none appearance-none font-bold">
                    <option>1 Adult</option>
                    <option>2 Adults</option>
                    <option>3 Adults</option>
                    <option>Family</option>
                  </select>
                </div>
              </div>

              <button className="w-full btn-hero flex items-center justify-center gap-2 py-4 text-lg">
                <Search className="w-5 h-5" />
                Find Tickets
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
