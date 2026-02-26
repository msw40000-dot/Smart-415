import { Clock, Train, ArrowRight, Star } from 'lucide-react';

interface TicketProps {
  from: string;
  to: string;
  departure: string;
  arrival: string;
  price: string;
  type: string;
  duration: string;
  rating: number;
}

export default function TicketCard({ from, to, departure, arrival, price, type, duration, rating }: TicketProps) {
  return (
    <div className="ticket-card p-6 flex flex-col gap-6 bg-[#1a1d21] border-[#2a2e35]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 px-2 py-1 rounded bg-primary/10 text-primary text-[10px] font-black uppercase tracking-wider">
          <Train className="w-3 h-3" />
          {type}
        </div>
        <div className="flex items-center gap-1 text-secondary">
          <Star className="w-3 h-3 fill-current" />
          <span className="text-xs font-black">{rating}</span>
        </div>
      </div>

      {/* Route */}
      <div className="flex items-center justify-between gap-4">
        <div className="text-center">
          <div className="text-2xl font-black text-white">{departure}</div>
          <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{from}</div>
        </div>
        
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.2em]">{duration}</div>
          <div className="w-full h-[1px] bg-[#2a2e35] relative">
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(36,99,235,0.5)]" />
            <div className="absolute top-1/2 right-0 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_8px_rgba(0,192,118,0.5)]" />
          </div>
          <ArrowRight className="w-3 h-3 text-muted-foreground rtl:rotate-180" />
        </div>

        <div className="text-center">
          <div className="text-2xl font-black text-white">{arrival}</div>
          <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{to}</div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-[#2a2e35]">
        <div className="flex flex-col">
          <span className="text-[10px] text-muted-foreground uppercase font-bold">Starts from</span>
          <span className="text-xl font-black text-primary">{price} <span className="text-xs font-normal opacity-60">EGP</span></span>
        </div>
        <button className="px-6 py-2 bg-secondary text-white rounded font-bold hover:bg-[#00a365] transition-colors shadow-lg active:scale-95">
          Book
        </button>
      </div>
    </div>
  );
}
