import { Users, Train, Map, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const stats = [
  {
    icon: <Users className="w-8 h-8 text-primary" />,
    value: "+500K",
    label: "مسافر شهرياً",
  },
  {
    icon: <Train className="w-8 h-8 text-secondary" />,
    value: "120",
    label: "قطار حديث",
  },
  {
    icon: <Map className="w-8 h-8 text-primary" />,
    value: "24",
    label: "محافظة نغطيها",
  },
  {
    icon: <ShieldCheck className="w-8 h-8 text-secondary" />,
    value: "100%",
    label: "أمان وموثوقية",
  },
];

export default function StatsSection() {
  return (
    <section className="py-20 bg-[#0b0e11] border-y border-[#2a2e35]">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center space-y-4"
            >
              <div className="w-14 h-14 bg-[#1a1d21] rounded border border-[#2a2e35] flex items-center justify-center mx-auto shadow-lg">
                {stat.icon}
              </div>
              <div>
                <div className="text-3xl font-black text-white">{stat.value}</div>
                <div className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
