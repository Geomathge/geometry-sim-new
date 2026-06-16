import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Ruler, 
  MoveRight, 
  Divide, 
  RotateCcw, 
  Info, 
  Clock,
  Menu, 
  X,
  Eye,
  Target,
  ChevronUp,
  ChevronDown,
  GripHorizontal,
  Zap,
  DraftingCompass,
  Square,
  Slash,
  Type
} from 'lucide-react';
import { DeviceMode } from '../types';

interface AngleToolProps {
  deviceMode: DeviceMode;
  globalGrid: boolean;
  onToggleMenu?: () => void;
  key?: any;
}

export default function AngleTool({ deviceMode, globalGrid, onToggleMenu }: AngleToolProps) {
  const [degrees, setDegrees] = useState(45);
  const [baseRotation, setBaseRotation] = useState(0); 
  const [mode, setMode] = useState<'basic' | 'protractor' | 'clock' | 'perpendicular' | 'parallel'>('basic');
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [showGrid, setShowGrid] = useState(globalGrid);
  
  const [constructionShapes, setConstructionShapes] = useState<{
    id: number;
    type: 'rtriangle' | 'segment' | 'ray';
    p1: { x: number; y: number };
    p2: { x: number; y: number };
    color: string;
  }[]>([]);
  const [activeConstructionMode, setActiveConstructionMode] = useState<'none' | 'rtriangle' | 'segment' | 'ray' | 'eraser'>('none');
  const [drawingStart, setDrawingStart] = useState<{ x: number, y: number } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeColor, setActiveColor] = useState('#3b82f6');
  
  useEffect(() => {
    setShowGrid(globalGrid);
  }, [globalGrid]);
  
  const [parallelType, setParallelType] = useState<'horizontal' | 'vertical' | 'slanted'>('horizontal');
  const [showHint, setShowHint] = useState(true);
  const [subRays, setSubRays] = useState<number[]>([]);
  const [showDegrees, setShowDegrees] = useState(true);
  const [visibleSectors, setVisibleSectors] = useState<number[]>([0, 1, 2, 3, 4]); 
  const [visibleLabels, setVisibleLabels] = useState<string[]>(['vertex', 'base', 'main', 'sub0', 'sub1', 'sub2', 'sub3']);
  const [protractorRotation, setProtractorRotation] = useState(0);
  const [protractorPos, setProtractorPos] = useState({ x: 100, y: 100 });
  const [dragMode, setDragMode] = useState<'none' | 'base' | 'main' | 'protractor' | 'protractor-move'>('none');
  const [rotationOffset, setRotationOffset] = useState(0);
  const [showArcArrow, setShowArcArrow] = useState(true);
  const [labels, setLabels] = useState<{
    vertex: string;
    base: string;
    main: string;
    sub: string[];
  }>({
    vertex: 'O',
    base: 'A',
    main: 'B',
    sub: ['C', 'D', 'E', 'F']
  });

  const updateSubLabel = (idx: number, val: string) => {
    const newSub = [...labels.sub];
    newSub[idx] = val;
    setLabels({ ...labels, sub: newSub });
  };

  const toggleSectorVisibility = (idx: number) => {
    setVisibleSectors(prev => 
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  const toggleLabelVisibility = (id: string) => {
    setVisibleLabels(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleAllSectors = () => {
    const allSectorIndices = Array.from({ length: subRays.length + 1 }, (_, i) => i);
    const allLabelIds = ['vertex', 'base', 'main', ...subRays.map((_, i) => `sub${i}`)];
    
    if (visibleSectors.length > 0 || visibleLabels.length > 0) {
      setVisibleSectors([]);
      setVisibleLabels([]);
    } else {
      setVisibleSectors(allSectorIndices);
      setVisibleLabels(allLabelIds);
    }
  };

  const addSubRay = () => {
    if (subRays.length >= 4) return;
    const newRay = Math.round(degrees / 2);
    setSubRays([...subRays, newRay].sort((a, b) => a - b));
  };

  const removeSubRay = (index: number) => {
    setSubRays(subRays.filter((_, i) => i !== index));
  };

  useEffect(() => {
    setSubRays(prev => prev.map(r => Math.min(r, degrees)));
  }, [degrees]);

  useEffect(() => {
    let timer: number;
    const startCycle = () => {
      setShowHint(true);
      timer = window.setTimeout(() => {
        setShowHint(false);
        timer = window.setTimeout(startCycle, 10000);
      }, 5000);
    };

    startCycle();
    return () => clearTimeout(timer);
  }, []);

  const getAngleType = (d: number) => {
    if (d === 0) return 'ნულოვანი';
    if (d < 90) return 'მახვილი';
    if (d === 90) return 'მართი';
    if (d < 180) return 'ბლაგვი';
    if (d === 180) return 'გაშლილი';
    if (d < 360) return 'ჩაზნექილი';
    return 'სრული';
  };

  const getAngleDescription = (d: number) => {
    if (d === 0) return 'ნულოვანი - 0°';
    if (d < 90) return 'მახვილი - 90°-ზე ნაკლები';
    if (d === 90) return 'მართი - ზუსტად 90°';
    if (d < 180) return 'ბლაგვი - 90°-ზე მეტი, 180°-ზე ნაკლები';
    if (d === 180) return 'გაშლილი - ზუსტად 180°';
    if (d < 360) return 'ჩაზნექილი - 180°-ზე მეტი, 360°-ზე ნაკლები';
    return 'სრული - ზუსტად 360°';
  };

  const angleType = getAngleType(degrees);
  const angleDescription = getAngleDescription(degrees);
  const svgRef = useRef<SVGSVGElement>(null);

  const getPos = (e: React.PointerEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (globalGrid) {
      const gridSize = 25;
      return {
        x: Math.round(x / gridSize) * gridSize,
        y: Math.round(y / gridSize) * gridSize
      };
    }
    return { x, y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragMode === 'none' && activeConstructionMode === 'none') return;
    if (!svgRef.current) return;
    
    const rect = svgRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const xRaw = e.clientX - centerX;
    const yRaw = e.clientY - centerY;
    
    const pagePos = getPos(e);
    setMousePos(pagePos);

    if (activeConstructionMode !== 'none' && dragMode === 'none') {
       if (drawingStart) return; 
    }
    
    let pointerAngle = Math.atan2(-yRaw, xRaw) * (180 / Math.PI);
    if (pointerAngle < 0) pointerAngle += 360;
    
    if (dragMode === 'base') {
      const oldBase = baseRotation;
      const newBase = Math.round(pointerAngle);
      const diff = newBase - oldBase;
      
      const absoluteMain = (baseRotation + degrees) % 360;
      let newDegrees = absoluteMain - newBase;
      while (newDegrees < 0) newDegrees += 360;
      if (newDegrees < 2 || newDegrees > 358) {
          newDegrees = degrees > 180 ? 360 : 0;
      }
      
      setSubRays(prev => prev.map(r => {
        let nr = r - diff;
        while (nr < 0) nr += 360;
        while (nr >= 360) nr -= 360;
        return nr;
      }));
      
      setBaseRotation(newBase);
      setDegrees(newDegrees);
    } else if (dragMode === 'main') {
      let d = Math.round(pointerAngle - baseRotation);
      while (d < 0) d += 360;
      
      if (degrees > 350 && d < 10) d = 360;
      if (degrees < 10 && d > 350) d = 0;
      
      setDegrees(d);
    } else if (dragMode === 'protractor') {
      const px = e.clientX - rect.left - protractorPos.x;
      const py = e.clientY - rect.top - protractorPos.y;
      let pAngle = Math.atan2(-py, px) * (180 / Math.PI);
      if (pAngle < 0) pAngle += 360;
      setProtractorRotation(Math.round(pAngle - rotationOffset));
    } else if (dragMode === 'protractor-move') {
      setProtractorPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (drawingStart && activeConstructionMode !== 'none' && activeConstructionMode !== 'eraser') {
      const { x, y } = getPos(e);
      if (Math.hypot(x - drawingStart.x, y - drawingStart.y) > 5) {
        setConstructionShapes([...constructionShapes, {
          id: Date.now(),
          type: activeConstructionMode as any,
          p1: drawingStart,
          p2: { x, y },
          color: activeColor
        }]);
      }
    }
    setDragMode('none');
    setDrawingStart(null);
  };

  const handlePointerDownSVG = (e: React.PointerEvent) => {
    if (activeConstructionMode !== 'none' && activeConstructionMode !== 'eraser') {
      setDrawingStart(getPos(e));
    }
  };

  const presets = mode === 'perpendicular' 
    ? [{ label: 'მართი', val: 90 }] 
    : mode === 'clock'
    ? [
        { label: '3 სთ', val: 90 },
        { label: '6 სთ', val: 180 },
        { label: '9 სთ', val: 270 },
        { label: 'სრული', val: 360 },
      ]
    : [
        { label: 'მახვილი', val: 45 },
        { label: 'მართი', val: 90 },
        { label: 'ბლაგვი', val: 135 },
        { label: 'გაშლილი', val: 180 },
        { label: 'ჩაზნექილი', val: 270 },
        { label: 'სრული', val: 360 },
      ];

  return (
    <div className="flex-1 flex flex-col min-h-0 animate-in fade-in duration-700 bg-slate-50/50">
      {/* Top Tool Panel */}
      <div className="bg-white border-b border-slate-200 p-4 sticky top-0 z-50 shadow-sm overflow-x-auto no-scrollbar">
        <div className="max-w-[1600px] mx-auto flex items-center gap-6 px-2">
          
          <div className="flex items-center gap-3 pr-6 border-r border-slate-100">
            <button 
              onClick={onToggleMenu}
              className="lg:hidden p-3 bg-slate-900 text-white rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <Menu size={20} />
            </button>
            <button 
              onClick={() => window.location.reload()} 
              className="hidden lg:flex items-center gap-2 p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-all group"
            >
              <Menu size={20} className="group-hover:text-slate-600" />
            </button>
          </div>
          
          {/* Main Angle Logic & Slider Panel */}
          <div className="flex items-center gap-6 pr-6 border-r border-slate-100 shrink-0">
            <div className="flex items-center gap-2">
              {presets.map((p) => (
                <button
                  key={p.label}
                  onClick={() => setDegrees(p.val)}
                  className={`flex items-center justify-center w-20 h-14 rounded-xl transition-all border shrink-0 px-2 text-center ${degrees === p.val ? 'bg-amber-500 text-white border-amber-400 shadow-lg shadow-amber-100' : 'bg-white text-slate-500 border-slate-200 hover:border-amber-200 hover:bg-amber-50'}`}
                >
                  <span className="text-[11px] font-black uppercase tracking-tighter leading-tight">{p.label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-col justify-center gap-2 h-14 min-w-[280px] px-6 bg-slate-50/80 rounded-xl border border-slate-100 relative group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">კუთხე</span>
                  <div className="relative">
                    <input 
                      type="number" 
                      value={degrees}
                      onChange={(e) => setDegrees(Math.max(0, Math.min(360, (parseInt(e.target.value) || 0))))}
                      className="w-16 bg-white border border-slate-200 rounded-lg text-center font-black text-amber-600 outline-none text-sm py-0.5 focus:border-amber-400 transition-all"
                    />
                    <span className="absolute -right-3 top-0 text-amber-500 font-black text-xs">°</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setDegrees(d => Math.max(0, d - 1))} className="p-1 px-2 bg-white border border-slate-200 rounded-lg text-slate-600 text-[10px] font-black hover:bg-slate-50 active:scale-95 transition-all">-</button>
                  <button onClick={() => setDegrees(d => Math.min(360, d + 1))} className="p-1 px-2 bg-white border border-slate-200 rounded-lg text-slate-600 text-[10px] font-black hover:bg-slate-50 active:scale-95 transition-all">+</button>
                </div>
              </div>
              <div className="relative w-full">
                <input 
                  type="range" min="0" max="360" step="1" value={degrees}
                  onChange={(e) => setDegrees(parseInt(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                />
              </div>
            </div>

            {subRays.length > 0 && (
              <div className="flex items-center gap-2 pl-6 border-l border-slate-100 animate-in fade-in duration-300">
                {subRays.map((ray, i) => (
                  <div key={i} className="flex flex-col justify-center gap-2 h-14 min-w-[140px] px-4 bg-emerald-50 rounded-xl border border-emerald-100">
                    <div className="flex items-center justify-between text-[9px] font-black uppercase text-emerald-600 tracking-tighter">
                      <span>სხივი {i+1}: {ray}°</span>
                      <button onClick={() => removeSubRay(i)} className="text-emerald-400 hover:text-red-500 transition-colors"><X size={12} /></button>
                    </div>
                    <input 
                      type="range" min="0" max={degrees} step="1" value={ray}
                      onChange={(e) => {
                        const newRays = [...subRays];
                        newRays[i] = parseInt(e.target.value);
                        setSubRays(newRays.sort((a, b) => a - b));
                      }}
                      className="w-full accent-emerald-500 cursor-pointer h-1 bg-emerald-100 rounded-lg appearance-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
               onClick={() => setMode(mode === 'protractor' ? 'basic' : 'protractor')}
               className={`flex flex-col items-center justify-center w-24 h-14 rounded-xl transition-all border shrink-0 gap-1 ${mode === 'protractor' ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-200' : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-200 hover:bg-slate-50'}`}
            >
              <div className={`${mode === 'protractor' ? 'text-white' : 'text-indigo-500'}`}><DraftingCompass size={20} /></div>
              <span className="text-[10px] font-black uppercase tracking-tighter">ტრანსპორტ.</span>
            </button>
            
            <button
               onClick={() => setMode(mode === 'clock' ? 'basic' : 'clock')}
               className={`flex flex-col items-center justify-center w-24 h-14 rounded-xl transition-all border shrink-0 gap-1 ${mode === 'clock' ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-200' : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-200 hover:bg-slate-50'}`}
            >
              <div className={`${mode === 'clock' ? 'text-white' : 'text-indigo-500'}`}><Clock size={20} /></div>
              <span className="text-[10px] font-black uppercase tracking-tighter">საათი</span>
            </button>

            <div className="w-[1px] h-10 bg-slate-100 mx-2" />

            <button
               onClick={addSubRay}
               disabled={subRays.length >= 4}
               className="flex flex-col items-center justify-center w-24 h-14 rounded-xl transition-all border shrink-0 gap-1 bg-white text-slate-500 border-slate-100 hover:border-emerald-200 hover:bg-emerald-50 disabled:opacity-30 group"
            >
              <div className="text-emerald-500 group-hover:scale-110 transition-transform"><Divide size={20} /></div>
              <span className="text-[10px] font-black uppercase tracking-tighter">სხივი +</span>
            </button>
          </div>

        </div>
      </div>

      <div className="flex flex-col lg:flex-row-reverse gap-6 flex-1 min-h-0 p-4 lg:p-8 overflow-hidden">
        <div className="lg:w-80 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 space-y-6 overflow-y-auto shrink-0 flex flex-col no-scrollbar">
          <div className="space-y-3 pt-4">
            {mode === 'protractor' && (
              <button 
                onClick={() => setProtractorPos({ x: 200, y: 200 })}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-black text-xs hover:bg-indigo-700 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Target size={14} />
                წვეროზე დასმა (Snap)
              </button>
            )}

            {subRays.length > 0 && (
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">დამახსოვრებული სხივები</label>
                <div className="grid grid-cols-1 gap-2">
                  {subRays.map((ray, i) => (
                    <div key={i} className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="flex-1 px-4 font-black text-slate-800 text-sm">{ray}°</span>
                      <button 
                        onClick={() => removeSubRay(i)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-1 gap-2 mt-4">
               {[
                { id: 'clock', label: 'საათის რეჟიმი', icon: <Clock size={16} /> },
                { id: 'basic', label: 'სტანდარტული', icon: <RotateCcw size={16} /> },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as any)}
                  className={`flex items-center justify-center py-3 rounded-xl font-black text-xs transition-all border gap-2 ${mode === m.id ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm' : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-white'}`}
                >
                  <div className="text-indigo-500">{m.icon}</div>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-6 border-t border-slate-100">
            {mode === 'protractor' && (
              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-[11px] font-bold text-indigo-600 leading-relaxed shadow-sm">
                <GripHorizontal size={14} className="inline mr-1 mb-1 text-indigo-500" />
                ტრანსპორტირის გადასაადგილებლად გამოიყენეთ ცენტრალური წერტილი, ხოლო დასატრიალებლად - რკალი.
              </div>
            )}
            {mode === 'clock' && (
              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-[11px] font-bold text-blue-600 leading-relaxed">
                <Info size={14} className="inline mr-1 mb-1" />
                საათი დაყოფილია 12 თანაბარ ნაწილად. ყოველი საათი 30°-ს შეესაბამება. წუთის და საათის ისრები სხვადასხვა კუთხეებს ქმნიან.
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between px-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ზომები</label>
                <button 
                  onClick={() => setShowDegrees(!showDegrees)}
                  className={`px-3 py-1 rounded-full text-[10px] font-black transition-all ${showDegrees ? 'bg-emerald-500 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}
                >
                  {showDegrees ? 'ჩართულია' : 'გამორთულია'}
                </button>
              </div>
              <div className="flex items-center justify-between px-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ბადე</label>
                <button 
                  onClick={() => setShowGrid(!showGrid)}
                  className={`px-3 py-1 rounded-full text-[10px] font-black transition-all ${showGrid ? 'bg-emerald-500 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}
                >
                  {showGrid ? 'ჩართულია' : 'გამორთულია'}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">კუთხეების ჩამონათვალი</label>
            <div className={`grid gap-2 ${deviceMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-3'}`}>
               <button
                  onClick={() => setDegrees(0)}
                  className={`flex items-center justify-center py-4 rounded-2xl font-black text-[11px] transition-all border ${degrees === 0 ? 'bg-amber-500 text-white border-amber-400 shadow-lg' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-amber-50 hover:text-amber-600'}`}
                >
                  ნულოვანი
                </button>
              {presets.map(p => {
                const isExact = degrees === p.val;
                return (
                  <button
                    key={p.val}
                    onClick={() => setDegrees(p.val)}
                    className={`flex items-center justify-center py-4 rounded-2xl font-black text-[11px] transition-all border ${isExact ? 'bg-amber-500 text-white border-amber-400 shadow-lg' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-amber-50 hover:text-amber-600'}`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={`flex-1 bg-slate-50 rounded-[3rem] border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden transition-all ${deviceMode === 'mobile' ? 'p-2 min-h-[400px]' : 'p-4 lg:p-10 min-h-[500px]'}`}>
          <div className={`relative w-full h-full flex flex-col items-center justify-center ${deviceMode === 'mobile' ? 'gap-2' : 'gap-4'}`}>
             <div className="z-20 text-center space-y-1">
               <motion.div 
                 key={angleType}
                 initial={{ scale: 1, color: "#1e293b" }}
                 animate={{ 
                   scale: [1, 1.1, 1],
                   color: ["#1e293b", "#059669", "#1e293b"] 
                 }}
                 transition={{ duration: 0.5 }}
                 className={`${deviceMode === 'mobile' ? 'text-lg' : 'text-2xl lg:text-3xl'} font-black tracking-tight`}
               >
                 {angleType}
               </motion.div>
               <p className={`${deviceMode === 'mobile' ? 'text-[10px]' : 'text-sm'} font-bold text-slate-500`}>{angleDescription}</p>
             </div>
             
             <svg 
              ref={svgRef}
              width={deviceMode === 'mobile' ? "300" : "400"} 
              height={deviceMode === 'mobile' ? "300" : "400"} 
              viewBox="0 0 400 400" 
              className={`drop-shadow-2xl overflow-visible touch-none ${dragMode !== 'none' ? 'cursor-grabbing' : 'cursor-crosshair'}`}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerDownSVG}
              onPointerUp={handlePointerUp}
              onPointerLeave={() => setDragMode('none')}
             >
               <defs>
                <pattern id="angleGrid" width="25" height="25" patternUnits="userSpaceOnUse">
                   <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.4" />
                 </pattern>
               </defs>
               
               {showGrid && <rect width="100%" height="100%" fill="url(#angleGrid)" />}

                {/* Clock Model Background */}
                {mode === 'clock' && (
                  <g>
                    <circle cx="200" cy="200" r="185" fill="white" stroke="#e2e8f0" strokeWidth="4" />
                    <circle cx="200" cy="200" r="170" fill="none" stroke="#f1f5f9" strokeWidth="1" />
                    {Array.from({ length: 12 }).map((_, i) => {
                      const h = i + 1;
                      const angle = ((h * 30 - 90) * Math.PI) / 180;
                      const r = 150;
                      return (
                        <text 
                          key={h}
                          x={200 + r * Math.cos(angle)} 
                          y={200 + r * Math.sin(angle)} 
                          textAnchor="middle" 
                          alignmentBaseline="middle"
                          className="text-[20px] font-black fill-slate-400"
                        >
                          {h}
                        </text>
                      );
                    })}
                    {Array.from({ length: 60 }).map((_, i) => {
                      const angle = ((i * 6 - 90) * Math.PI) / 180;
                      const isHour = i % 5 === 0;
                      const r1 = 185;
                      const r2 = isHour ? 170 : 178;
                      return (
                        <line 
                          key={i}
                          x1={200 + r1 * Math.cos(angle)} y1={200 + r1 * Math.sin(angle)}
                          x2={200 + r2 * Math.cos(angle)} y2={200 + r2 * Math.sin(angle)}
                          stroke={isHour ? "#94a3b8" : "#cbd5e1"}
                          strokeWidth={isHour ? "3" : "1"}
                        />
                      );
                    })}
                  </g>
                )}

                {/* Protractor Scale */}
                {mode === 'protractor' && (
                  <motion.g 
                    animate={{ 
                      x: protractorPos.x,
                      y: protractorPos.y,
                      rotate: -protractorRotation 
                    }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="opacity-80 drop-shadow-xl"
                  >
                    <path 
                      d="M -180 0 A 180 180 0 0 1 180 0 Z" 
                      fill="white" 
                      fillOpacity="0.95" 
                      stroke="#94a3b8" 
                      strokeWidth="2" 
                      className="cursor-rotate active:cursor-grabbing"
                      onPointerDown={(e) => { 
                        e.stopPropagation(); 
                        const parentSvg = e.currentTarget.ownerSVGElement as SVGSVGElement;
                        const rect = parentSvg.getBoundingClientRect();
                        const px = e.clientX - rect.left - protractorPos.x;
                        const py = e.clientY - rect.top - protractorPos.y;
                        let pAngle = Math.atan2(-py, px) * (180 / Math.PI);
                        if (pAngle < 0) pAngle += 360;
                        setRotationOffset(pAngle - protractorRotation);
                        setDragMode('protractor'); 
                      }}
                    />
                    
                    {Array.from({ length: 19 }).map((_, i) => {
                      const deg = i * 10;
                      const rad = (deg * Math.PI) / 180;
                      const x1 = 180 * Math.cos(-rad);
                      const y1 = 180 * Math.sin(-rad);
                      const x2 = 165 * Math.cos(-rad);
                      const y2 = 165 * Math.sin(-rad);
                      return (
                        <g key={i}>
                          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth="2" />
                          <text 
                            x={150 * Math.cos(-rad)} 
                            y={150 * Math.sin(-rad)} 
                            fontSize="10" 
                            fontWeight="900"
                            textAnchor="middle" 
                            alignmentBaseline="middle"
                            fill="#475569"
                            transform={`rotate(${-deg + 90}, ${150 * Math.cos(-rad)}, ${150 * Math.sin(-rad)})`}
                          >
                            {deg}
                          </text>
                          <text 
                            x={135 * Math.cos(-rad)} 
                            y={135 * Math.sin(-rad)} 
                            fontSize="8" 
                            textAnchor="middle" 
                            alignmentBaseline="middle"
                            fill="#94a3b8"
                            transform={`rotate(${-deg + 90}, ${135 * Math.cos(-rad)}, ${135 * Math.sin(-rad)})`}
                          >
                            {180 - deg}
                          </text>
                        </g>
                      );
                    })}
                    
                    {Array.from({ length: 181 }).map((_, i) => (
                      <line 
                        key={i}
                        x1={180 * Math.cos((-i * Math.PI) / 180)}
                        y1={180 * Math.sin((-i * Math.PI) / 180)}
                        x2={172 * Math.cos((-i * Math.PI) / 180)}
                        y2={172 * Math.sin((-i * Math.PI) / 180)}
                        stroke="#cbd5e1"
                        strokeWidth="1"
                      />
                    ))}

                    <circle 
                      cx="0" cy="0" r="10" 
                      fill="#1e293b" 
                      className="cursor-move hover:scale-120 transition-transform" 
                      onPointerDown={(e) => { e.stopPropagation(); setDragMode('protractor-move'); }}
                    />
                    <circle cx="0" cy="0" r="3" fill="white" className="pointer-events-none" />
                  </motion.g>
                )}

                  <defs>
                    <marker id="arcArrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M 0 0 L 10 5 L 0 10 L 2 5 Z" fill="#1e293b" />
                    </marker>
                    <marker id="constructionRayArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                       <path d="M 0 0 L 10 5 L 0 10 Z" fill={activeColor} />
                    </marker>
                  </defs>

                {/* Construction Shapes */}
                {constructionShapes.map(s => {
                   if (s.type === 'segment') {
                     return <line key={s.id} x1={s.p1.x} y1={s.p1.y} x2={s.p2.x} y2={s.p2.y} stroke={s.color} strokeWidth="3" strokeLinecap="round" onClick={(e) => { if(activeConstructionMode === 'eraser') { e.stopPropagation(); setConstructionShapes(prev => prev.filter(sh => sh.id !== s.id)); } }} className="cursor-pointer hover:stroke-orange-400" />;
                   } else if (s.type === 'ray') {
                     return <line key={s.id} x1={s.p1.x} y1={s.p1.y} x2={s.p2.x} y2={s.p2.y} stroke={s.color} strokeWidth="3" markerEnd="url(#constructionRayArrow)" onClick={(e) => { if(activeConstructionMode === 'eraser') { e.stopPropagation(); setConstructionShapes(prev => prev.filter(sh => sh.id !== s.id)); } }} className="cursor-pointer hover:stroke-orange-400" />;
                   } else if (s.type === 'rtriangle') {
                     const pts = `${s.p1.x},${s.p1.y} ${s.p2.x},${s.p2.y} ${s.p1.x},${s.p2.y}`;
                     return (
                       <g key={s.id}>
                         <polygon points={pts} fill={`${s.color}20` } stroke={s.color} strokeWidth="3" onClick={(e) => { if(activeConstructionMode === 'eraser') { e.stopPropagation(); setConstructionShapes(prev => prev.filter(sh => sh.id !== s.id)); } }} className="cursor-pointer hover:stroke-orange-400" />
                         <path d={`M ${s.p1.x + Math.sign(s.p2.x - s.p1.x)*10} ${s.p2.y} L ${s.p1.x + Math.sign(s.p2.x - s.p1.x)*10} ${s.p2.y - Math.sign(s.p2.y - s.p1.y)*10} L ${s.p1.x} ${s.p2.y - Math.sign(s.p2.y - s.p1.y)*10}`} fill="none" stroke={s.color} strokeWidth="1.5" />
                       </g>
                     );
                   }
                   return null;
                })}

                {/* Construction Preview */}
                {drawingStart && (
                  <g opacity="0.5">
                    {activeConstructionMode === 'segment' && <line x1={drawingStart.x} y1={drawingStart.y} x2={mousePos.x} y2={mousePos.y} stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />}
                    {activeConstructionMode === 'ray' && <line x1={drawingStart.x} y1={drawingStart.y} x2={mousePos.x} y2={mousePos.y} stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />}
                    {activeConstructionMode === 'rtriangle' && <polygon points={`${drawingStart.x},${drawingStart.y} ${mousePos.x},${mousePos.y} ${drawingStart.x},${mousePos.y}`} fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />}
                  </g>
                )}

                {/* Shading Area with Wavy Boundary */}
                {degrees > 0 && (
                  <motion.path 
                    d={(() => {
                      const points = [];
                      const radius = 180;
                      const steps = Math.max(10, Math.ceil(degrees / 1));
                      for (let i = 0; i <= steps; i++) {
                        const currentDeg = (i / steps) * degrees;
                        const angle = (-(currentDeg + baseRotation) * Math.PI) / 180;
                        const wave = 6 * Math.sin(currentDeg * 0.15) * Math.cos(currentDeg * 0.08);
                        const r = radius + wave;
                        const x = 200 + r * Math.cos(angle);
                        const y = 200 + r * Math.sin(angle);
                        points.push(`${x},${y}`);
                      }
                      const bRad = (-baseRotation * Math.PI) / 180;
                      return `M 200,200 L ${200 + radius * Math.cos(bRad)},${200 + radius * Math.sin(bRad)} L ${points.join(' ')} Z`;
                    })()}
                    fill="#0ea5e9"
                    className="opacity-15 pointer-events-none"
                    animate={{ 
                      d: (() => {
                        const points = [];
                        const radius = 180;
                        const steps = Math.max(10, Math.ceil(degrees / 1));
                        for (let i = 0; i <= steps; i++) {
                          const currentDeg = (i / steps) * degrees;
                          const angle = (-(currentDeg + baseRotation) * Math.PI) / 180;
                          const wave = 6 * Math.sin(currentDeg * 0.15) * Math.cos(currentDeg * 0.08);
                          const r = radius + wave;
                          const x = 200 + r * Math.cos(angle);
                          const y = 200 + r * Math.sin(angle);
                          points.push(`${x},${y}`);
                        }
                        const bRad = (-baseRotation * Math.PI) / 180;
                        return `M 200,200 L ${200 + radius * Math.cos(bRad)},${200 + radius * Math.sin(bRad)} L ${points.join(' ')} Z`;
                      })() 
                    }}
                  />
                )}

                {/* Vertex Markers */}
                {(() => {
                  const pts = [0, ...subRays, degrees];
                  const sectors = [];
                  for (let i = 0; i < pts.length - 1; i++) {
                    sectors.push({ start: pts[i] + baseRotation, end: pts[i+1] + baseRotation, diff: pts[i+1] - pts[i] });
                  }

                  return sectors.map((s, i) => {
                    const isLast = i === sectors.length - 1;
                    const r = 40;
                    
                    if (s.diff === 90) {
                      return (
                        <rect
                          key={`sq-${i}`}
                          x="200" y="175" width="25" height="25"
                          fill="none" stroke="#1e293b" strokeWidth="2"
                          className="pointer-events-none"
                          transform={`rotate(${-s.start}, 200, 200)`}
                        />
                      );
                    } else if (s.diff > 0) {
                      const startX = 200 + r * Math.cos((-s.start * Math.PI) / 180);
                      const startY = 200 + r * Math.sin((-s.start * Math.PI) / 180);
                      const endX = 200 + r * Math.cos((-s.end * Math.PI) / 180);
                      const endY = 200 + r * Math.sin((-s.end * Math.PI) / 180);
                      
                      const isNearly360 = Math.abs(s.diff - 360) < 0.1;
                      if (isNearly360) return null;
                      
                      return (
                        <g key={`arc-group-${i}`}>
                          {s.diff === 180 && (
                            <motion.path 
                              animate={{
                                d: `M ${startX} ${startY} A ${r} ${r} 0 0 1 ${endX} ${endY}`
                              }}
                              fill="none"
                              stroke="#1e293b"
                              strokeWidth="1"
                              strokeDasharray="4 2"
                              className="opacity-30"
                            />
                          )}
                          
                          <motion.path 
                            d={`M ${startX} ${startY} A ${r} ${r} 0 ${s.diff > 180 ? 1 : 0} 0 ${endX} ${endY}`}
                            fill="none" 
                            stroke="#1e293b" 
                            strokeWidth="2" 
                            className="pointer-events-none"
                            markerEnd={isLast && showArcArrow ? "url(#arcArrow)" : ""}
                            animate={{ 
                               d: `M ${startX} ${startY} A ${r} ${r} 0 ${s.diff > 180 ? 1 : 0} 0 ${endX} ${endY}`
                            }}
                          />
                        </g>
                      );
                    }
                    return null;
                  });
                })()}

                 {/* Base Ray */}
                <motion.line 
                  x1="200" 
                  y1="200" 
                  animate={{ 
                    x2: 200 + 175 * Math.cos((-baseRotation * Math.PI) / 180),
                    y2: 200 + 175 * Math.sin((-baseRotation * Math.PI) / 180)
                  }}
                  stroke="#3b82f6" 
                  strokeWidth="8" 
                  strokeLinecap="round" 
                />

                {/* Base Arrowhead Handle A */}
                <motion.path 
                  animate={{ 
                    d: (() => {
                      const angle = (-baseRotation * Math.PI) / 180;
                      const x = 200 + 190 * Math.cos(angle);
                      const y = 200 + 190 * Math.sin(angle);
                      const arrowLen = 20;
                      const arrowWidth = 12;
                      
                      const x1 = x - arrowLen * Math.cos(angle) + arrowWidth * Math.sin(angle);
                      const y1 = y - arrowLen * Math.sin(angle) - arrowWidth * Math.cos(angle);
                      const x2 = x - arrowLen * Math.cos(angle) - arrowWidth * Math.sin(angle);
                      const y2 = y - arrowLen * Math.sin(angle) + arrowWidth * Math.cos(angle);
                      
                      return `M ${x} ${y} L ${x1} ${y1} L ${x2} ${y2} Z`;
                    })()
                  }}
                  fill="#3b82f6"
                  className="cursor-grab active:cursor-grabbing hover:opacity-80 transition-opacity"
                  onPointerDown={(e) => { e.stopPropagation(); setDragMode('base'); }}
                />

                {/* Rotating Ray */}
                <motion.line 
                  x1="200" 
                  y1="200" 
                  animate={{ 
                    x2: 200 + 175 * Math.cos((-(degrees + baseRotation) * Math.PI) / 180),
                    y2: 200 + 175 * Math.sin((-(degrees + baseRotation) * Math.PI) / 180)
                  }}
                  stroke="#3b82f6" 
                  strokeWidth="8" 
                  strokeLinecap="round" 
                  className="drop-shadow-lg"
                />

                {/* Sub Rays */}
                {subRays.map((rayAngle, i) => (
                  <g key={i}>
                    <motion.line
                      x1="200"
                      y1="200"
                      animate={{
                        x2: 200 + 175 * Math.cos((-(rayAngle + baseRotation) * Math.PI) / 180),
                        y2: 200 + 175 * Math.sin((-(rayAngle + baseRotation) * Math.PI) / 180)
                      }}
                      stroke="#10b981"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <motion.path
                       animate={{ 
                        d: (() => {
                          const angle = (-(rayAngle + baseRotation) * Math.PI) / 180;
                          const x = 200 + 185 * Math.cos(angle);
                          const y = 200 + 185 * Math.sin(angle);
                          const arrowLen = 14;
                          const arrowWidth = 8;
                          
                          const x1 = x - arrowLen * Math.cos(angle) + arrowWidth * Math.sin(angle);
                          const y1 = y - arrowLen * Math.sin(angle) - arrowWidth * Math.cos(angle);
                          const x2 = x - arrowLen * Math.cos(angle) - arrowWidth * Math.sin(angle);
                          const y2 = y - arrowLen * Math.sin(angle) + arrowWidth * Math.cos(angle);
                          
                          return `M ${x} ${y} L ${x1} ${y1} L ${x2} ${y2} Z`;
                        })()
                       }}
                       fill="#10b981"
                    />
                  </g>
                ))}

                {/* Angle Part Labels */}
                {showDegrees && (() => {
                  const points = [0, ...subRays, degrees];
                  return points.map((p, idx) => {
                    if (idx === points.length - 1) return null;
                    if (!visibleSectors.includes(idx)) return null; 
                    
                    const start = points[idx];
                    const end = points[idx+1];
                    const diff = end - start;
                    if (diff < 5) return null; 
                    const midAngle = (start + end) / 2 + baseRotation;
                    const r = 100;
                    
                    return (
                      <motion.text
                        key={`part-${idx}`}
                        animate={{ 
                          x: 200 + r * Math.cos((-midAngle * Math.PI) / 180),
                          y: 200 + r * Math.sin((-midAngle * Math.PI) / 180)
                        }}
                        textAnchor="middle"
                        alignmentBaseline="middle"
                        className="text-[16px] font-black fill-slate-900 pointer-events-none select-none"
                        stroke="white"
                        strokeWidth="2"
                        paintOrder="stroke"
                      >
                        {diff}°
                      </motion.text>
                    );
                  });
                })()}

                {/* Notations Points on Rays */}
                  <g>
                    {/* Vertex */}
                    {visibleLabels.includes('vertex') && (
                      <g>
                        <circle cx="200" cy="200" r="5" fill="#1e293b" />
                        <text x="200" y="222" textAnchor="middle" className="text-[18px] font-black fill-slate-800 pointer-events-none drop-shadow-sm" stroke="white" strokeWidth="4" paintOrder="stroke">{labels.vertex}</text>
                        <text x="200" y="222" textAnchor="middle" className="text-[18px] font-black fill-slate-800 pointer-events-none">{labels.vertex}</text>
                      </g>
                    )}

                    {/* Base Ray Point A */}
                    {visibleLabels.includes('base') && (() => {
                        const angle = (-baseRotation * Math.PI) / 180;
                        const pointR = 130; 
                        const x = 200 + pointR * Math.cos(angle);
                        const y = 200 + pointR * Math.sin(angle);
                        const lx = x + 20 * Math.sin(angle);
                        const ly = y + 20 * Math.abs(Math.cos(angle));
                        return (
                          <g>
                            <motion.circle animate={{ cx: x, cy: y }} r="5" fill="#1e293b" />
                            <motion.text 
                              animate={{ x: lx, y: ly }} 
                              textAnchor="middle" 
                              dy=".35em"
                              stroke="white" 
                              strokeWidth="4" 
                              paintOrder="stroke" 
                              className="text-[18px] font-black fill-slate-800 pointer-events-none drop-shadow-sm"
                            >
                              {labels.base}
                            </motion.text>
                            <motion.text 
                              animate={{ x: lx, y: ly }} 
                              textAnchor="middle" 
                              dy=".35em"
                              className="text-[18px] font-black fill-slate-800 pointer-events-none"
                            >
                              {labels.base}
                            </motion.text>
                          </g>
                        );
                    })()}

                    {/* Main Ray Point B */}
                    {visibleLabels.includes('main') && (
                      <g>
                        {(() => {
                          const angle = (-(degrees + baseRotation) * Math.PI) / 180;
                          const pointR = 130; 
                          const x = 200 + pointR * Math.cos(angle);
                          const y = 200 + pointR * Math.sin(angle);
                          const lx = x + 20 * Math.sin(angle);
                          const ly = y + 20 * Math.abs(Math.cos(angle));
                          
                          return (
                            <>
                              <motion.circle 
                                animate={{ cx: x, cy: y }}
                                r="5" 
                                fill="#1e293b" 
                              />
                              <motion.text 
                                animate={{ x: lx, y: ly }}
                                textAnchor="middle" 
                                dy=".35em"
                                stroke="white"
                                strokeWidth="4"
                                paintOrder="stroke"
                                className="text-[18px] font-black fill-slate-800 pointer-events-none drop-shadow-sm"
                              >
                                {labels.main}
                              </motion.text>
                              <motion.text 
                                animate={{ x: lx, y: ly }}
                                textAnchor="middle" 
                                dy=".35em"
                                className="text-[18px] font-black fill-slate-800 pointer-events-none"
                              >
                                {labels.main}
                              </motion.text>
                            </>
                          );
                        })()}
                      </g>
                    )}

                    {/* Sub Ray Points */}
                    {subRays.map((rayAngle, i) => {
                      if (!visibleLabels.includes(`sub${i}`)) return null;
                      const angle = (-(rayAngle + baseRotation) * Math.PI) / 180;
                      const pointR = 130;
                      const x = 200 + pointR * Math.cos(angle);
                      const y = 200 + pointR * Math.sin(angle);
                      
                      const lx = x + 20 * Math.sin(angle);
                      const ly = y + 20 * Math.abs(Math.cos(angle));

                      return (
                        <g key={`not-sub-${i}`}>
                          <motion.circle 
                            animate={{ cx: x, cy: y }}
                            r="5" 
                            fill="#1e293b" 
                          />
                          <motion.text 
                            animate={{ x: lx, y: ly }}
                            textAnchor="middle" 
                            dy=".35em"
                            stroke="white"
                            strokeWidth="4"
                            paintOrder="stroke"
                            className="text-[18px] font-black fill-slate-800 pointer-events-none drop-shadow-sm"
                          >
                            {labels.sub[i] || String.fromCharCode(67 + i)}
                          </motion.text>
                          <motion.text 
                            animate={{ x: lx, y: ly }}
                            textAnchor="middle" 
                            dy=".35em"
                            className="text-[18px] font-black fill-emerald-800 pointer-events-none"
                          >
                            {labels.sub[i] || String.fromCharCode(67 + i)}
                          </motion.text>
                        </g>
                      );
                    })}
                  </g>

                {/* Arrowhead Handle B */}
                <motion.path
                   animate={{ 
                    d: (() => {
                      const angle = (-(degrees + baseRotation) * Math.PI) / 180;
                      const x = 200 + 190 * Math.cos(angle);
                      const y = 200 + 190 * Math.sin(angle);
                      const arrowLen = 20;
                      const arrowWidth = 12;
                      
                      const x1 = x - arrowLen * Math.cos(angle) + arrowWidth * Math.sin(angle);
                      const y1 = y - arrowLen * Math.sin(angle) - arrowWidth * Math.cos(angle);
                      const x2 = x - arrowLen * Math.cos(angle) - arrowWidth * Math.sin(angle);
                      const y2 = y - arrowLen * Math.sin(angle) + arrowWidth * Math.cos(angle);
                      
                      return `M ${x} ${y} L ${x1} ${y1} L ${x2} ${y2} Z`;
                    })()
                   }}
                   fill="#3b82f6"
                   className="drop-shadow-md cursor-grab active:cursor-grabbing hover:opacity-80 transition-opacity"
                   onPointerDown={(e) => { e.stopPropagation(); setDragMode('main'); }}
                />

                {/* Hint Label */}
                {showHint && (
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.5, 1], scale: [0.95, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    className="pointer-events-none"
                  >
                    <rect 
                      x={200 + 150 * Math.cos((-baseRotation * Math.PI) / 180) - 50}
                      y={200 + 150 * Math.sin((-baseRotation * Math.PI) / 180) - 45}
                      width="110"
                      height="24"
                      rx="12"
                      fill="#1e293b"
                      className="drop-shadow-xl"
                    />
                    <text
                      x={200 + 150 * Math.cos((-baseRotation * Math.PI) / 180) + 5}
                      y={200 + 150 * Math.sin((-baseRotation * Math.PI) / 180) - 29}
                      textAnchor="middle"
                      className="text-[10px] font-black fill-white uppercase tracking-tighter"
                    >
                      ამოძრავე ორივე სხივი
                    </text>
                  </motion.g>
                )}
             </svg>

             {/* Degree Badge */}
             {showDegrees && (
               <div className="absolute bottom-6 right-6 bg-white px-4 py-1.5 rounded-xl shadow-lg border border-slate-100 flex items-center gap-2">
                  <span className="text-xl font-black text-slate-800">{degrees}°</span>
               </div>
             )}

             {/* Bottom Notations Panel */}
             <motion.div 
               drag="y"
               dragConstraints={{ top: -300, bottom: 150 }}
               dragElastic={0.1}
               dragMomentum={false}
               animate={{ 
                 y: panelCollapsed ? 30 : 0,
                 opacity: 1
               }}
               transition={{ type: 'spring', damping: 25, stiffness: 120 }}
               className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-800/95 backdrop-blur-md text-white px-5 py-2.5 rounded-[2rem] shadow-2xl flex items-center gap-4 border border-white/20 z-50 max-w-[95%] cursor-grab active:cursor-grabbing"
               style={{ touchAction: 'none' }}
             >
                <div className="flex items-center gap-3 pr-4 border-r border-white/10 shrink-0">
                  <button 
                    onClick={() => setPanelCollapsed(!panelCollapsed)}
                    className="flex flex-col items-center group shrink-0"
                  >
                    <div className={`p-1.5 rounded-lg transition-all ${panelCollapsed ? 'bg-indigo-500' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>
                      {panelCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </div>
                  </button>
                  
                  <div className="flex items-center gap-2">
                    <button onClick={toggleAllSectors} className="flex flex-col items-center group" title="ყველა ზომა">
                      <div className={`p-2 rounded-xl transition-all ${(visibleSectors.length > 0 || visibleLabels.length > 0) ? 'bg-amber-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                        <Eye size={16} />
                      </div>
                    </button>
                    <button onClick={() => setShowArcArrow(!showArcArrow)} className="flex flex-col items-center group" title="ისარი">
                      <div className={`p-2 rounded-xl transition-all ${showArcArrow ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                        <Zap size={16} />
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 border-l border-white/10 shrink-0">
                    <button 
                      onClick={() => setActiveConstructionMode(activeConstructionMode === 'rtriangle' ? 'none' : 'rtriangle')}
                      className={`p-2 rounded-xl transition-all ${activeConstructionMode === 'rtriangle' ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}
                      title="მართკუთხა სამკუთხედი"
                    >
                      <DraftingCompass size={16} />
                    </button>
                    <button 
                      onClick={() => setActiveConstructionMode(activeConstructionMode === 'segment' ? 'none' : 'segment')}
                      className={`p-2 rounded-xl transition-all ${activeConstructionMode === 'segment' ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}
                      title="მონაკვეთი"
                    >
                      <Slash size={16} />
                    </button>
                    <button 
                      onClick={() => setActiveConstructionMode(activeConstructionMode === 'ray' ? 'none' : 'ray')}
                      className={`p-2 rounded-xl transition-all ${activeConstructionMode === 'ray' ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}
                      title="სხივი"
                    >
                      <MoveRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-5 overflow-x-auto no-scrollbar scroll-smooth px-2">
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">სათავე</span>
                    <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-white/5">
                      <input type="text" maxLength={2} value={labels.vertex} onChange={(e) => setLabels({...labels, vertex: e.target.value})} className="w-10 bg-transparent text-center font-black text-xs outline-none" />
                      <button onClick={() => toggleLabelVisibility('vertex')} className={`p-1 rounded-lg transition-colors ${visibleLabels.includes('vertex') ? 'text-amber-400 bg-amber-900/40' : 'text-slate-500'}`}><Eye size={12} /></button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 border-l border-white/10 pl-4">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">სხივი 1</span>
                    <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-white/5">
                      <input type="text" maxLength={2} value={labels.base} onChange={(e) => setLabels({...labels, base: e.target.value})} className="w-10 bg-transparent text-center font-black text-xs outline-none" />
                      <button onClick={() => toggleLabelVisibility('base')} className={`p-1 rounded-lg transition-colors ${visibleLabels.includes('base') ? 'text-amber-400 bg-amber-900/40' : 'text-slate-500'}`}><Eye size={12} /></button>
                      <button onClick={() => toggleSectorVisibility(0)} className={`p-1 rounded-lg transition-colors ${visibleSectors.includes(0) ? 'text-amber-400 bg-amber-900/40' : 'text-slate-500'}`}><Zap size={12} /></button>
                    </div>
                  </div>

                  {subRays.map((_, i) => (
                    <div key={i} className="flex items-center gap-2 shrink-0 border-l border-white/10 pl-4">
                      <span className="text-[8px] font-black text-emerald-400/80 uppercase tracking-tighter">შიდა {i+1}</span>
                      <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-emerald-500/20">
                        <input type="text" maxLength={2} value={labels.sub[i] || ''} onChange={(e) => updateSubLabel(i, e.target.value)} className="w-10 bg-transparent text-center font-black text-xs outline-none" />
                        <button onClick={() => toggleLabelVisibility(`sub${i}`)} className={`p-1 rounded-lg transition-colors ${visibleLabels.includes(`sub${i}`) ? 'text-emerald-400 bg-emerald-900/40' : 'text-slate-500'}`}><Eye size={12} /></button>
                        <button onClick={() => toggleSectorVisibility(i + 1)} className={`p-1 rounded-lg transition-colors ${visibleSectors.includes(i + 1) ? 'text-emerald-400 bg-emerald-900/40' : 'text-slate-500'}`}><Zap size={12} /></button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center gap-2 shrink-0 border-l border-white/10 pl-4">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">სხივი 2</span>
                    <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-white/5">
                      <input type="text" maxLength={2} value={labels.main} onChange={(e) => setLabels({...labels, main: e.target.value})} className="w-10 bg-transparent text-center font-black text-xs outline-none" />
                      <button onClick={() => toggleLabelVisibility('main')} className={`p-1 rounded-lg transition-colors ${visibleLabels.includes('main') ? 'text-amber-400 bg-amber-900/40' : 'text-slate-500'}`}><Eye size={12} /></button>
                      {subRays.length > 0 && (
                        <button onClick={() => toggleSectorVisibility(subRays.length)} className={`p-1 rounded-lg transition-colors ${visibleSectors.includes(subRays.length) ? 'text-amber-400 bg-amber-900/40' : 'text-slate-500'}`}><Zap size={12} /></button>
                      )}
                    </div>
                  </div>
                </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
