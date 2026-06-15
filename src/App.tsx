import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { Menu, X, Scissors, Phone, MapPin, Instagram, Clock, ChevronRight, AlertCircle, ExternalLink, Globe } from 'lucide-react';
import { cn } from './lib/utils';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { ChatBot } from './components/ChatBot';
import { VirtualMirror } from './components/VirtualMirror';
import { useLanguage, Language } from './context/LanguageContext';

// --- Google Maps Configuration ---
const MAPS_API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidMapsKey = Boolean(MAPS_API_KEY) && MAPS_API_KEY !== 'YOUR_API_KEY_HERE';

const STUDIO_LOCATION = { lat: 55.7567, lng: 37.6046 };

// --- Components ---

const MapsSplashScreen = () => (
  <div className="flex items-center justify-center h-full bg-rich-black border border-gold/20 p-8 text-center">
    <div className="max-w-md">
      <AlertCircle className="w-12 h-12 text-gold mx-auto mb-6" />
      <h3 className="text-2xl mb-4 italic text-white">Google Maps API Key Required</h3>
      <p className="text-slate-400 text-sm mb-6 leading-relaxed">
        Для отображения интерактивной карты необходимо добавить API ключ в секреты проекта.
      </p>
      <div className="space-y-4 text-left bg-charcoal p-6 border border-white/5">
        <p className="text-[10px] uppercase tracking-widest text-gold font-bold">Инструкция:</p>
        <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
          <li>Получите ключ в <a href="https://console.cloud.google.com/google/maps-apis/start" target="_blank" rel="noopener" className="text-gold hover:underline inline-flex items-center gap-1">Google Cloud Console <ExternalLink size={10}/></a></li>
          <li>Откройте <strong>Settings</strong> (⚙️ сверху справа)</li>
          <li>Выберите <strong>Secrets</strong></li>
          <li>Добавьте <code>GOOGLE_MAPS_PLATFORM_KEY</code></li>
          <li>Вставьте ваш ключ и сохраните</li>
        </ol>
      </div>
    </div>
  </div>
);

const Navbar = ({ onOpenBooking }: { onOpenBooking: () => void }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: t('nav.services'), href: '#services' },
    { name: t('nav.about'), href: '#about' },
    { name: t('nav.gallery'), href: '#gallery' },
    { name: t('nav.contacts'), href: '#location' },
  ];

  return (
    <nav className={cn(
      "fixed top-0 w-full z-50 transition-all duration-500 py-6 px-6 lg:px-12 flex justify-between items-center",
      isScrolled ? "bg-rich-black/90 backdrop-blur-md border-b border-gold/10 py-4" : "bg-transparent"
    )}>
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-2"
      >
        <Scissors className="text-gold w-8 h-8 rotate-45" />
        <span className="font-serif text-2xl font-bold tracking-widest text-white">MOW<span className="text-gold">.</span>STUDIO</span>
      </motion.div>

      <div className="hidden md:flex items-center gap-10">
        <div className="flex items-center gap-4 mr-6 border-r border-white/10 pr-6">
          {(['ru', 'en', 'ky'] as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={cn(
                "text-[10px] font-bold uppercase tracking-widest transition-colors",
                language === lang ? "text-gold" : "text-slate-500 hover:text-white"
              )}
            >
              {lang}
            </button>
          ))}
        </div>
        {navLinks.map((link) => (
          <a 
            key={link.name}
            href={link.href}
            className="text-sm uppercase tracking-[0.2em] font-medium text-slate-300 hover:text-gold transition-colors"
          >
            {link.name}
          </a>
        ))}
        <button onClick={onOpenBooking} className="px-8 py-3 bg-gold hover:bg-gold-muted text-rich-black font-bold uppercase tracking-widest text-xs transition-all transform hover:scale-105">
          {t('nav.book')}
        </button>
      </div>

      <div className="md:hidden">
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-white">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-rich-black border-b border-gold/20 p-8 flex flex-col gap-6 md:hidden"
          >
            <div className="flex items-center gap-6 mb-4 border-b border-white/5 pb-6">
              {(['ru', 'en', 'ky'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={cn(
                    "text-xs font-bold uppercase tracking-widest transition-colors",
                    language === lang ? "text-gold" : "text-slate-500 hover:text-white"
                  )}
                >
                  {lang}
                </button>
              ))}
            </div>
            {navLinks.map((link) => (
              <a 
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-xl font-serif text-white px-2"
              >
                {link.name}
              </a>
            ))}
            <button onClick={() => { onOpenBooking(); setIsMobileMenuOpen(false); }} className="w-full py-4 bg-gold text-rich-black font-bold uppercase tracking-widest">
              {t('nav.book')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  const { t } = useLanguage();
  return (
    <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=2070" 
          alt="Barbershop Atmosphere" 
          className="w-full h-full object-cover grayscale-[20%] scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-rich-black via-rich-black/40 to-transparent" />
        <div className="absolute inset-0 bg-rich-black/40" />
      </div>

      <div className="relative z-10 text-center px-4 max-w-5xl">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
        >
          <span className="text-gold uppercase tracking-[0.4em] text-xs md:text-sm font-semibold mb-6 block">{t('hero.location')}</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl mb-8 gold-glow">
            {t('hero.title1')} <br />
            <span className="italic font-normal">{t('hero.title2')}</span>
          </h1>
          <p className="text-slate-300 text-lg md:text-xl max-w-2xl mx-auto mb-10 font-light leading-relaxed">
            {t('hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button className="px-10 py-5 bg-gold hover:bg-white text-rich-black font-bold uppercase tracking-widest text-sm transition-all flex items-center gap-3">
              {t('hero.bookBtn')} <ChevronRight size={18} />
            </button>
            <button className="px-10 py-5 border border-white/20 hover:border-gold text-white font-bold uppercase tracking-widest text-sm transition-all">
              {t('hero.mastersBtn')}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Decorative vertical rails */}
      <div className="absolute bottom-12 left-12 hidden lg:flex flex-col gap-4">
        <div className="w-[1px] h-32 bg-gold/30 mx-auto" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-gold/60 [writing-mode:vertical-rl] rotate-180">{t('hero.est')}</span>
      </div>

      <div className="absolute bottom-12 right-12 hidden lg:flex flex-col items-end gap-6 text-white/40">
        <Instagram className="cursor-pointer hover:text-gold transition-colors" />
        <Phone className="cursor-pointer hover:text-gold transition-colors" />
        <div className="w-[1px] h-32 bg-gold/30 mx-auto" />
      </div>
    </section>
  );
};

const Services = () => {
  const { t } = useLanguage();
  const servicesList = t('services.list') as any[];

  return (
    <section id="services" className="py-24 lg:py-40 bg-rich-black px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-gold uppercase tracking-[0.3em] text-xs font-semibold mb-4 block">{t('services.label')}</span>
            <h2 className="text-5xl md:text-6xl mb-8 italic">{t('services.title')}</h2>
            <p className="text-slate-400 max-w-md mb-12">
              {t('services.desc')}
            </p>
            <div className="relative aspect-[4/5] overflow-hidden hidden md:block">
              <img 
                src="https://images.unsplash.com/photo-1599351431247-f13b3828e1a8?q=80&w=1974" 
                alt="Craftsmanship" 
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 ring-1 ring-gold/20 ring-inset m-4 pointer-events-none" />
            </div>
          </motion.div>

          <div className="grid gap-10">
            {servicesList.map((service, index) => (
              <motion.div 
                key={service.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="text-2xl mb-2 group-hover:text-gold transition-colors">{service.name}</h3>
                  <p className="text-slate-500 text-sm italic">{service.desc}</p>
                </div>
                <div className="text-gold text-xl font-serif">{service.price}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const About = () => {
  const { t } = useLanguage();
  return (
    <section id="about" className="relative py-24 lg:py-40 bg-charcoal overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-20 items-center">
        <div className="relative order-2 md:order-1">
          <div className="relative z-10 border border-gold/20 p-2">
            <img 
              src="https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=2070" 
              alt="Lounge" 
              className="w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -top-10 -left-10 w-40 h-40 border-l border-t border-gold/40 z-0" />
          <div className="absolute -bottom-10 -right-10 w-40 h-40 border-r border-b border-gold/40 z-0" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="order-1 md:order-2"
        >
          <span className="text-gold uppercase tracking-[0.3em] text-xs font-semibold mb-4 block">{t('about.label')}</span>
          <h2 className="text-5xl md:text-6xl mb-10 leading-tight whitespace-pre-line">{t('about.title')}</h2>
          <div className="space-y-6 text-slate-400 leading-relaxed font-light">
            <p>
              {t('about.p1')}
            </p>
            <p>
              {t('about.p2')}
            </p>
            <div className="grid grid-cols-2 gap-8 pt-6">
              <div>
                <div className="text-3xl text-white font-serif mb-1">12+</div>
                <div className="text-xs uppercase tracking-widest text-gold font-bold">{t('about.stat1')}</div>
              </div>
              <div>
                <div className="text-3xl text-white font-serif mb-1">1500+</div>
                <div className="text-xs uppercase tracking-widest text-gold font-bold">{t('about.stat2')}</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Gallery = () => {
  const { t } = useLanguage();
  const images = [
    "https://images.unsplash.com/photo-1593702288056-78486007a39d?w=800&q=80",
    "https://images.unsplash.com/photo-1512690118274-bc4878a6669f?w=800&q=80",
    "https://images.unsplash.com/photo-1533038590840-1cde6e668a91?w=800&q=80",
    "https://images.unsplash.com/photo-1532710093739-9470acff0bb9?w=800&q=80",
  ];

  return (
    <section id="gallery" className="py-24 bg-rich-black overflow-hidden px-6">
      <div className="max-w-7xl mx-auto mb-16 flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <span className="text-gold uppercase tracking-[0.3em] text-xs font-semibold mb-4 block">{t('gallery.label')}</span>
          <h2 className="text-5xl md:text-6xl">{t('gallery.title')}</h2>
        </div>
        <p className="text-slate-500 max-w-sm italic">{t('gallery.desc')}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {images.map((src, i) => (
          <motion.div 
            key={i}
            whileHover={{ scale: 0.98 }}
            className="aspect-[4/5] overflow-hidden"
          >
            <img 
              src={src} 
              alt="Work" 
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" 
              referrerPolicy="no-referrer"
            />
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const Location = () => {
  const { t } = useLanguage();
  return (
    <section id="location" className="py-24 lg:py-40 bg-charcoal px-6">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20">
        <div>
          <span className="text-gold uppercase tracking-[0.3em] text-xs font-semibold mb-4 block">{t('location.label')}</span>
          <h2 className="text-5xl md:text-6xl mb-12">{t('location.title')}</h2>
          
          <div className="space-y-12">
            <div className="flex gap-6">
               <MapPin className="text-gold shrink-0" size={32} />
               <div>
                  <h4 className="text-xl mb-2 italic">{t('location.addressTitle')}</h4>
                  <p className="text-slate-400 whitespace-pre-line">{t('location.address')}</p>
               </div>
            </div>

            <div className="flex gap-6">
               <Clock className="text-gold shrink-0" size={32} />
               <div>
                  <h4 className="text-xl mb-2 italic">{t('location.hoursTitle')}</h4>
                  <p className="text-slate-400 whitespace-pre-line">{t('location.hours')}</p>
               </div>
            </div>

            <div className="flex gap-6">
               <Phone className="text-gold shrink-0" size={32} />
               <div>
                  <h4 className="text-xl mb-2 italic">{t('location.contactTitle')}</h4>
                  <p className="text-slate-400 whitespace-pre-line">{t('location.contact')}</p>
               </div>
            </div>
            
            <button className="w-full md:w-auto px-12 py-5 border border-gold text-gold font-bold uppercase tracking-widest text-sm hover:bg-gold hover:text-rich-black transition-all">
              {t('location.routeBtn')}
            </button>
          </div>
        </div>

        <div className="relative h-[500px] lg:h-full min-h-[400px] border border-gold/10 overflow-hidden">
          <iframe
            title="MOW Studio Map"
            width="100%"
            height="100%"
            style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%) grayscale(100%)' }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2245.197!2d37.6024!3d55.7567!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x46b54a5a5a5a5a5a%3A0x5a5a5a5a5a5a5a5a!2z0JHQvtC70YzRiNCw0Y8g0J3QuNC60LjRgtGB0LrQsNGPINGD0LsuLCAyNCwg0JzQvtGB0LrQstCwLCAxMjEwNjk!5e0!3m2!1sru!2sru!4v1715372000000!5m2!1sru!2sru"
          ></iframe>
          <div className="absolute inset-0 pointer-events-none border-[1px] border-gold/10" />
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const { t } = useLanguage();
  return (
    <footer className="bg-rich-black border-t border-white/5 py-16 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
        <div className="flex flex-col items-center md:items-start gap-4">
          <div className="flex items-center gap-2">
            <Scissors className="text-gold w-6 h-6 rotate-45" />
            <span className="font-serif text-xl font-bold tracking-widest text-white">MOW<span className="text-gold">.</span>STUDIO</span>
          </div>
          <p className="text-xs text-slate-600 uppercase tracking-widest">© 2024 Все права защищены</p>
        </div>

        <div className="flex gap-8 text-slate-400 items-center">
          <Instagram size={20} className="hover:text-gold cursor-pointer transition-colors" />
          <span className="text-xs uppercase tracking-widest cursor-pointer hover:text-gold transition-colors">Facebook</span>
          <span className="text-xs uppercase tracking-widest cursor-pointer hover:text-gold transition-colors">Telegram</span>
        </div>

        <div className="text-center md:text-right">
          <p className="text-xs text-slate-600 uppercase tracking-widest mb-2">{t('footer.tagline') || 'Premium Grooming Experience'}</p>
          <p className="text-[10px] text-slate-800 uppercase tracking-widest">Moscow, Bolshaya Nikitskaya 24</p>
        </div>
      </div>
    </footer>
  );
};

const BookingModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const { t } = useLanguage();
  
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center px-4"
        >
          <div className="absolute inset-0 bg-rich-black/90 backdrop-blur-sm" onClick={onClose} />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-charcoal border border-gold/30 p-8 md:p-12 max-w-lg w-full shadow-2xl"
          >
            <button onClick={onClose} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors">
              <X size={24} />
            </button>
            <h2 className="text-4xl mb-6 italic">{t('booking.title')}</h2>
            <p className="text-slate-400 mb-8 font-light">{t('booking.desc')}</p>
            
            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert(t('booking.success')); onClose(); }}>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-gold font-bold mb-2">{t('booking.name')}</label>
                <input type="text" required className="w-full bg-rich-black border border-white/10 p-4 text-white focus:border-gold outline-none transition-colors" placeholder={t('booking.placeholderName')} />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-gold font-bold mb-2">{t('booking.phone')}</label>
                <input type="tel" required className="w-full bg-rich-black border border-white/10 p-4 text-white focus:border-gold outline-none transition-colors" placeholder="+7 (___) ___-__-__" />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-gold font-bold mb-2">{t('booking.service')}</label>
                <select className="w-full bg-rich-black border border-white/10 p-4 text-white focus:border-gold outline-none transition-colors appearance-none">
                  {(t('booking.options') as string[]).map(opt => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full py-5 bg-gold text-rich-black font-bold uppercase tracking-widest hover:bg-white transition-all mt-4">
                {t('booking.submit')}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// --- Main App Component ---

export default function App() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <div className="selection:bg-gold selection:text-rich-black">
      <Navbar onOpenBooking={() => setIsBookingOpen(true)} />
      <Hero />
      <Services />
      <About />
      <section className="py-24 bg-rich-black px-6">
        <div className="max-w-7xl mx-auto mb-16 text-center">
          <span className="text-gold uppercase tracking-[0.3em] text-xs font-semibold mb-4 block underline underline-offset-8 decoration-gold/30">AI Experience</span>
          <h2 className="text-5xl md:text-6xl italic">Innovating Tradition</h2>
        </div>
        <VirtualMirror />
      </section>
      <Gallery />
      <Location />
      <Footer />
      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />
      <ChatBot />
    </div>
  );
}
