import { Train, Facebook, Twitter, Instagram, Youtube, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0b0e11] text-white pt-16 pb-8 border-t border-[#2a2e35]">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary rounded flex items-center justify-center shadow-lg">
                <Train className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-black tracking-tight">
                SMART<span className="text-secondary">TRAIN</span>
              </span>
            </div>
            <p className="text-muted-foreground leading-relaxed text-sm">
              سمارت ترين هي المنصة الرائدة لحجز تذاكر القطارات في مصر، نسعى لتوفير تجربة سفر مريحة وآمنة لجميع المواطنين.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-8 h-8 rounded bg-white/5 flex items-center justify-center hover:bg-primary transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded bg-white/5 flex items-center justify-center hover:bg-primary transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded bg-white/5 flex items-center justify-center hover:bg-primary transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded bg-white/5 flex items-center justify-center hover:bg-primary transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-black mb-6 text-secondary uppercase tracking-widest">Quick Links</h4>
            <ul className="space-y-4 text-muted-foreground text-sm font-bold">
              <li><a href="#" className="hover:text-white transition-colors">الرئيسية</a></li>
              <li><a href="#" className="hover:text-white transition-colors">حجز التذاكر</a></li>
              <li><a href="#" className="hover:text-white transition-colors">جدول المواعيد</a></li>
              <li><a href="#" className="hover:text-white transition-colors">الأسئلة الشائعة</a></li>
              <li><a href="#" className="hover:text-white transition-colors">سياسة الخصوصية</a></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xs font-black mb-6 text-secondary uppercase tracking-widest">Services</h4>
            <ul className="space-y-4 text-muted-foreground text-sm font-bold">
              <li><a href="#" className="hover:text-white transition-colors">قطارات التالجو</a></li>
              <li><a href="#" className="hover:text-white transition-colors">القطارات المكيفة</a></li>
              <li><a href="#" className="hover:text-white transition-colors">قطارات النوم</a></li>
              <li><a href="#" className="hover:text-white transition-colors">اشتراكات الطلبة</a></li>
              <li><a href="#" className="hover:text-white transition-colors">خدمات الشحن</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-black mb-6 text-secondary uppercase tracking-widest">Contact Us</h4>
            <ul className="space-y-4 text-muted-foreground text-sm font-bold">
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary" />
                <span>19000 (الخط الساخن)</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary" />
                <span>support@smarttrain.eg</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-primary" />
                <span>القاهرة، مصر - محطة رمسيس</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#2a2e35] text-center text-muted-foreground/40 text-[10px] font-bold uppercase tracking-widest">
          <p>© {new Date().getFullYear()} SMART TRAIN EGYPT. ALL RIGHTS RESERVED.</p>
        </div>
      </div>
    </footer>
  );
}
