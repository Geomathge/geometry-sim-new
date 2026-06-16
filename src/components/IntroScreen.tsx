import React from 'react';
import { motion } from 'motion/react';
import { 
  Ruler, 
  History, 
  Trophy, 
  Zap, 
  DraftingCompass, 
  Clock, 
  Monitor, 
  Smartphone, 
  ChevronRight 
} from 'lucide-react';
import { ToolId, DeviceMode } from '../types';

interface IntroScreenProps {
  onNavigate: (id: ToolId) => void;
  deviceMode: DeviceMode;
  setDeviceMode: (m: DeviceMode) => void;
  key?: any;
}

export default function IntroScreen({ onNavigate, deviceMode, setDeviceMode }: IntroScreenProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12"
    >
      <div className="bg-[#fdf8f1] text-slate-900 p-12 lg:p-20 rounded-[4rem] shadow-[0_20px_50px_rgba(200,180,150,0.15)] relative overflow-hidden text-center border border-[#e8dfc9]/30">
        <div className="relative z-10 max-w-2xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative inline-block mb-10"
          >
            <div className="p-8 bg-amber-500 rounded-[3rem] shadow-2xl shadow-amber-500/30 relative z-10 flex flex-col items-center gap-4">
              <div className="flex items-center gap-6">
                <Ruler size={28} className="text-white/40 -rotate-45" />
                <DraftingCompass size={56} className="text-white" />
                <Clock size={28} className="text-white/40 rotate-12" />
              </div>
            </div>
            
            {/* Subtle Glow */}
            <div className="absolute inset-0 bg-amber-400 blur-3xl opacity-20 -z-10 scale-150" />
          </motion.div>
          
          <h1 className="text-6xl lg:text-7xl font-black mb-2 leading-tight tracking-tighter text-slate-900 uppercase">
            გეომეტრია
          </h1>
          <p className="text-slate-400 text-[10px] lg:text-[11px] font-black mb-12 opacity-80 max-w-xl mx-auto px-4 uppercase tracking-[0.25em] italic">
            ვისწავლოთ გეომეტრიის საფუძვლები ინტერაქტიული სიმულაციებით
          </p>

          {/* Device Mode Selector */}
          <div className="flex flex-col items-center gap-6 mb-16">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] leading-none px-6 py-2.5 bg-slate-100 rounded-full">აირჩიეთ რეჟიმი:</h2>
            <div className="bg-slate-200/50 backdrop-blur-xl p-1.5 rounded-[2.5rem] flex gap-2 w-full max-w-sm border border-slate-200 shadow-inner">
              <button 
                onClick={() => setDeviceMode('computer')}
                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[2rem] font-black transition-all ${deviceMode === 'computer' ? 'bg-white text-slate-900 shadow-xl scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Monitor className="w-5 h-5" />
                <span className="text-sm">კომპიუტერი</span>
              </button>
              <button 
                onClick={() => setDeviceMode('mobile')}
                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[2rem] font-black transition-all ${deviceMode === 'mobile' ? 'bg-white text-slate-900 shadow-xl scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Smartphone className="w-5 h-5" />
                <span className="text-sm">მობილური</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
            {[
              { id: 'segments', label: 'მონაკვეთი', color: 'bg-white text-sky-600 border border-sky-100 shadow-sky-500/5 hover:bg-sky-50' },
              { id: 'rays', label: 'სხივი', color: 'bg-white text-emerald-600 border border-emerald-100 shadow-emerald-500/5 hover:bg-emerald-50' },
              { id: 'angles', label: 'კუთხე', color: 'bg-white text-amber-600 border border-amber-100 shadow-amber-500/5 hover:bg-amber-50' },
              { id: 'lines', label: 'წრფეები', color: 'bg-white text-fuchsia-600 border border-fuchsia-100 shadow-fuchsia-500/5 hover:bg-fuchsia-50' },
              { id: 'flat_shapes', label: 'ბრტყელი ფიგურები', color: 'bg-white text-slate-700 border border-slate-200 shadow-slate-500/5 hover:bg-slate-50' },
              { id: 'spatial_shapes', label: 'სივრცული ფიგურები', color: 'bg-white text-indigo-600 border border-indigo-100 shadow-indigo-500/5 hover:bg-indigo-50' },
            ].map(btn => (
              <button 
                key={btn.id}
                onClick={() => onNavigate(btn.id as ToolId)}
                className={`py-4 px-5 ${btn.color} rounded-3xl font-black transition-all shadow-lg active:scale-95 flex items-center justify-between group text-[11px] relative overflow-hidden`}
              >
                <div className="flex flex-col items-start gap-0.5 text-left z-10">
                  <span>{btn.label}</span>
                </div>
                <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:scale-110 transition-transform z-10 shadow-sm">
                  <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>
        
        {/* Abstract Shapes */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-amber-400/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-400/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl" />
        
        {/* Decorative Geometric Elements */}
        <motion.div 
          animate={{ rotate: [0, 360] }} 
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute top-20 right-20 w-48 h-48 border-[2px] border-amber-500/10 rounded-[3rem] pointer-events-none" 
        />
        <motion.div 
          animate={{ y: [0, -40, 0], rotate: [0, 15, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 left-10 w-32 h-32 border-[2px] border-sky-400/10 pointer-events-none opacity-60" 
          style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} 
        />
        <motion.div 
          animate={{ scale: [1, 1.3, 1], rotate: [45, 60, 45] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-10 w-44 h-44 border-[1px] border-emerald-400/20 rotate-45 pointer-events-none" 
        />
        <motion.div 
          animate={{ rotate: [-5, 5, -5], scale: [1, 1.05, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 right-32 w-80 h-20 border-[1px] border-slate-900/5 -rotate-6 rounded-full pointer-events-none" 
        />
        
        {/* Scattered Organic Geometry */}
        <div className="absolute top-1/3 right-1/4 w-16 h-16 border-2 border-fuchsia-400/10 rounded-full pointer-events-none blur-[2px]" />
        <div className="absolute bottom-1/3 left-1/3 w-20 h-20 border-2 border-amber-400/10 pointer-events-none skew-x-12 blur-[1px]" />
        <div className="absolute top-10 right-1/2 w-6 h-6 bg-sky-400/10 rounded-full pointer-events-none" />
        <div className="absolute bottom-40 right-10 w-10 h-10 bg-amber-400/10 rotate-12 pointer-events-none" />
        <div className="absolute top-1/2 right-10 w-12 h-12 border border-slate-900/5 rounded-lg rotate-45 pointer-events-none" />
        
        {/* Hexagon Pattern Overlay */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12">
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/10 transition-all hover:shadow-2xl hover:-translate-y-1">
          <div className="w-14 h-14 bg-sky-50 rounded-2xl flex items-center justify-center mb-6">
            <Zap className="text-sky-500" size={24} />
          </div>
          <h4 className="font-black text-xl mb-3 text-slate-900">სწრაფი სწავლება</h4>
          <p className="text-slate-500 text-sm leading-relaxed font-medium">ვიზუალიზაცია და ინტერაქცია მათემატიკის შესწავლის ყველაზე ეფექტური გზაა.</p>
        </div>
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/10 transition-all hover:shadow-2xl hover:-translate-y-1">
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6">
            <History className="text-emerald-500" size={24} />
          </div>
          <h4 className="font-black text-xl mb-3 text-slate-900">ნაბიჯ-ნაბიჯ</h4>
          <p className="text-slate-500 text-sm leading-relaxed font-medium">სიმულაციები საშუალებას გაძლევს ნელ-ნელა ააგო რთული ფიგურები მარტივი ელემენტებით.</p>
        </div>
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/10 transition-all hover:shadow-2xl hover:-translate-y-1">
          <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mb-6">
            <Trophy className="text-amber-500" size={24} />
          </div>
          <h4 className="font-black text-xl mb-3 text-slate-900">შედეგი</h4>
          <p className="text-slate-500 text-sm leading-relaxed font-medium">გეომეტრიის საფუძვლების ცოდნა გზას გიხსნის არქიტექტურისა და ინჟინერიისაკენ.</p>
        </div>
      </div>
    </motion.div>
  );
}
