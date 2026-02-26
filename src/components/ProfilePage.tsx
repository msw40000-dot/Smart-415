import React, { useState, useEffect } from 'react';
import { User, IdCard, Calendar, MapPin, Briefcase, History, Train, ArrowRight, Loader2, LogOut } from 'lucide-react';
import { motion } from 'motion/react';

interface UserData {
  fullName: string;
  nationalId: string;
  address: string;
  job: string;
  birthDate: string;
  gender: string;
  selfieImage: string;
  expiryDate: string;
  issuingOffice: string;
}

interface Booking {
  id: number;
  trainName: string;
  fromStation: string;
  toStation: string;
  departureTime: string;
  arrivalTime: string;
  price: string;
  status: string;
  bookingDate: string;
}

export default function ProfilePage({ nationalId, onLogout }: { nationalId: string; onLogout: () => void }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, bookingsRes] = await Promise.all([
          fetch(`/api/users/${nationalId}`),
          fetch(`/api/bookings/${nationalId}`)
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          setUser(userData);
        }

        if (bookingsRes.ok) {
          const bookingsData = await bookingsRes.json();
          setBookings(bookingsData);
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [nationalId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">عذراً، لم يتم العثور على بيانات المستخدم</h2>
        <button onClick={onLogout} className="btn-hero">العودة للرئيسية</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0e11] pt-24 pb-12">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Sidebar: User Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#1a1d21] rounded-lg p-8 border border-[#2a2e35] shadow-2xl text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-24 bg-primary/5" />
              <div className="relative z-10">
                <div className="w-32 h-32 rounded border-4 border-[#1a1d21] overflow-hidden shadow-2xl mx-auto mb-4 bg-[#0b0e11]">
                  <img src={user.selfieImage} className="w-full h-full object-cover" alt="Profile" />
                </div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-1">{user.fullName}</h2>
                <p className="text-primary font-black text-xs flex items-center justify-center gap-2 uppercase tracking-widest">
                  <IdCard className="w-4 h-4" />
                  {user.nationalId}
                </p>
              </div>

              <div className="mt-8 space-y-4 text-right">
                <InfoItem icon={<Calendar className="w-3 h-3" />} label="Birth Date" value={user.birthDate} />
                <InfoItem icon={<User className="w-3 h-3" />} label="Gender" value={user.gender} />
                <InfoItem icon={<Briefcase className="w-3 h-3" />} label="Job" value={user.job} />
                <InfoItem icon={<MapPin className="w-3 h-3" />} label="Address" value={user.address} />
              </div>

              <button 
                onClick={onLogout}
                className="w-full mt-8 flex items-center justify-center gap-2 py-3 rounded bg-destructive/10 text-destructive font-black uppercase tracking-widest text-xs hover:bg-destructive/20 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>

            <div className="bg-[#1a1d21] rounded-lg p-6 border border-[#2a2e35] shadow-lg">
              <h3 className="text-[10px] font-black mb-4 flex items-center gap-2 uppercase tracking-widest text-secondary">
                <IdCard className="w-4 h-4" />
                Verification Status
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold">
                  <span className="text-muted-foreground">Expiry Date</span>
                  <span className="text-white">{user.expiryDate}</span>
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold">
                  <span className="text-muted-foreground">Issuing Office</span>
                  <span className="text-white">{user.issuingOffice}</span>
                </div>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-secondary/10 text-secondary text-[9px] font-black uppercase tracking-widest rounded">
                    <History className="w-3 h-3" />
                    Fully Verified
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content: Booking History */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black text-white flex items-center gap-3 uppercase tracking-tight">
                <History className="w-8 h-8 text-primary" />
                Booking History
              </h2>
              <span className="bg-primary/10 text-primary px-4 py-1 rounded text-[10px] font-black uppercase tracking-widest">
                {bookings.length} Trips
              </span>
            </div>

            {bookings.length > 0 ? (
              <div className="space-y-4">
                {bookings.map((booking, index) => (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-[#1a1d21] rounded-lg p-6 border border-[#2a2e35] shadow-lg hover:border-primary/30 transition-all"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded flex items-center justify-center">
                          <Train className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <div className="font-black text-lg text-white uppercase tracking-tight">{booking.trainName}</div>
                          <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Booking ID: #{booking.id}123</div>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${booking.status === 'مؤكد' ? 'bg-secondary/10 text-secondary' : 'bg-muted text-muted-foreground'}`}>
                        {booking.status}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 items-center gap-4 my-6">
                      <div className="text-center">
                        <div className="text-2xl font-black text-white">{booking.departureTime}</div>
                        <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{booking.fromStation}</div>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-full h-[1px] bg-[#2a2e35] relative">
                          <div className="absolute top-1/2 left-0 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
                          <div className="absolute top-1/2 right-0 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-secondary" />
                        </div>
                        <ArrowRight className="w-3 h-3 text-muted-foreground rtl:rotate-180" />
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-black text-white">{booking.arrivalTime}</div>
                        <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{booking.toStation}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-[#2a2e35]">
                      <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                        Date: {new Date(booking.bookingDate).toLocaleDateString('en-US')}
                      </div>
                      <div className="text-xl font-black text-primary">
                        {booking.price} <span className="text-xs font-normal opacity-60">EGP</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="bg-[#1a1d21] rounded-lg p-20 border border-dashed border-[#2a2e35] text-center space-y-4">
                <div className="w-20 h-20 bg-[#0b0e11] rounded flex items-center justify-center mx-auto">
                  <Train className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">No Bookings Yet</h3>
                <p className="text-muted-foreground text-sm font-bold">Start your first journey with us today and book your ticket easily.</p>
                <button className="btn-hero px-10">Book Now</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-xs font-bold">{label}</span>
      </div>
      <span className="text-sm font-bold text-foreground">{value}</span>
    </div>
  );
}
