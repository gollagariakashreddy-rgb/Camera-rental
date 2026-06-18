import React from "react";
import { ArrowRight, ShieldCheck, Zap, Heart, Sparkles, Clock, CirclePercent, Headset, Camera as CameraIcon } from "lucide-react";

export default function HomeHero({ onBrowse }: { onBrowse: () => void }) {
  return (
    <div className="relative bg-slate-950/25 text-white overflow-hidden py-16 px-4 sm:px-6 lg:px-8 border-b border-white/10">
      
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/3 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        
        {/* Left Side Content */}
        <div className="lg:col-span-7 space-y-7">
          <div className="inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 px-4 py-2 rounded-full text-xs font-bold text-blue-400 tracking-wider uppercase backdrop-blur-sm shadow-sm">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-blue-400" />
            <span className="font-mono">Premium Cine Gear Rental</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-display tracking-tight text-white leading-[1.12]">
            Rent the Best Cameras <br />
            for <span className="bg-gradient-to-r from-blue-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent drop-shadow-sm">Every Vision</span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl font-normal opacity-90">
            High quality production cameras, cinema glass, and stabilizer kits ready for action. Affordable daily rates, flexible schedules, and verified secure depost refunds.
          </p>

          <div className="flex flex-wrap items-center gap-4.5 pt-2">
            <button
              onClick={onBrowse}
              className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-full font-bold flex items-center gap-2.5 transition-all transform hover:scale-[1.02] hover:-translate-y-0.5 active:scale-95 shadow-xl shadow-blue-500/10 hover:shadow-blue-500/25 cursor-pointer text-xs uppercase tracking-wider font-mono font-bold"
            >
              Browse Equipment
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
            <div className="flex items-center gap-4 text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono">
              <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4 text-blue-400" /> Insured Gear</span>
              <span className="flex items-center gap-1"><Zap className="h-4 w-4 text-amber-500" /> Instant Book</span>
            </div>
          </div>

          {/* Quick stats counter */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/5 max-w-lg">
            <div>
              <span className="block text-2xl font-black text-white">50+</span>
              <span className="text-xs text-slate-400 font-medium">Pro Cameras</span>
            </div>
            <div>
              <span className="block text-2xl font-black text-white">1,200+</span>
              <span className="text-xs text-slate-400 font-medium">Completed Bookings</span>
            </div>
            <div>
              <span className="block text-2xl font-black text-white">99.8%</span>
              <span className="text-xs text-slate-400 font-medium">Customer Smile</span>
            </div>
          </div>
        </div>

        {/* Right Side Image Layer */}
        <div className="lg:col-span-5 relative flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent z-10 pointer-events-none" />
          
          {/* Subtle Watermark Canon Background Text */}
          <div className="absolute text-[120px] font-black text-slate-800/10 select-none pointer-events-none leading-none -top-10">
            EOS R5
          </div>

          <div className="relative group">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600 to-indigo-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition-opacity duration-1000" />
            <img 
              src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop" 
              alt="Canon EOS R5 Flagship Camera"
              className="relative rounded-2xl border border-white/5 shadow-2xl max-w-full h-80 object-cover transform hover:scale-[1.01] transition-transform duration-500 p-2 bg-slate-950/90"
            />
          </div>

          {/* Floating tag */}
          <div className="absolute bottom-4 left-4 bg-slate-950/85 backdrop-blur-md border border-white/10 rounded-xl p-3 shadow-2xl flex items-center gap-2.5 z-20">
            <div className="bg-blue-600/20 p-2 rounded-lg text-blue-400">
              <CameraIcon className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-400">Featured Gear</span>
              <span className="text-sm font-bold text-white">Canon EOS R5 Flagship</span>
            </div>
          </div>
        </div>

      </div>

      {/* Trust banners footer row with elegant icons */}
      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="flex items-start gap-3">
          <div className="bg-white/5 backdrop-blur-md border border-white/5 p-2.5 rounded-xl text-blue-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Flexible Rental</h4>
            <p className="text-xs text-slate-400">Hourly, Daily & Weekly rentals built for your budget.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="bg-white/5 backdrop-blur-md border border-white/5 p-2.5 rounded-xl text-blue-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Secure & Safe</h4>
            <p className="text-xs text-slate-400">100% Insured, thoroughly sanitized & inspected gear.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="bg-white/5 backdrop-blur-md border border-white/5 p-2.5 rounded-xl text-blue-400">
            <CirclePercent className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Best Prices Guaranteed</h4>
            <p className="text-xs text-slate-400">Affordable upfront prices. Absolutely zero hidden fees.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="bg-white/5 backdrop-blur-md border border-white/5 p-2.5 rounded-xl text-blue-400">
            <Headset className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">24/7 Support</h4>
            <p className="text-xs text-slate-400">Our senior technicians are ready to guide you anytime.</p>
          </div>
        </div>
      </div>

    </div>
  );
}
