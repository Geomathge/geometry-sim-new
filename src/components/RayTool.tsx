import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RotateCcw, 
  X, 
  ChevronRight, 
  Ruler, 
  Maximize2, 
  MoveRight, 
  Grid3X3, 
  Type 
} from 'lucide-react';

interface RayToolProps {
  globalGrid: boolean;
  onToggleMenu?: () => void;
  key?: any;
}

export default function RayTool({ globalGrid, onToggleMenu }: RayToolProps) {
  const [activeTab, setActiveTab] = useState<'ray' | 'number'>('number');
  const [angle, setAngle] = useState(0);
  const [orientation] = useState<'horizontal' | 'vertical'>('horizontal');
  const [startValue, setStartValue] = useState(0);
  const [stepValue, setStepValue] = useState(1);
  const [visibleSteps, setVisibleSteps] = useState(10);
  const [addedPoints, setAddedPoints] = useState<{ id: number; coord: number; label?: string }[]>([]);
  const [activeColor, setActiveColor] = useState('#3b82f6');
  const [showLabels, setShowLabels] = useState(true);
  const [newPointValue, setNewPointValue] = useState('');
  const [draggableCoord, setDraggableCoord] = useState(1);
  const [isDraggingCoord, setIsDraggingCoord] = useState(false);
  const [isResizingRay, setIsResizingRay] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [showGrid, setShowGrid] = useState(globalGrid);

  useEffect(() => {
    setShowGrid(globalGrid);
  }, [globalGrid]);
  
  const containerRef = useRef<HTMLDivElement>(null);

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

  const addPoint = () => {
    const val = parseFloat(newPointValue);
    if (!isNaN(val)) {
      setAddedPoints([...addedPoints, { 
        id: Date.now(), 
        coord: val, 
        label: String.fromCharCode(65 + (addedPoints.length % 26)) 
      }]);
      setNewPointValue('');
    }
  };

  const togglePointLabel = (id: number) => {
    setAddedPoints(addedPoints.map(p => {
      if (p.id === id) {
        return { ...p, label: p.label ? undefined : 'P' };
      }
      return p;
    }));
  };

  const handlePointerUp = () => {
    setIsRotating(false);
    setIsDraggingCoord(false);
    setIsResizingRay(false);
  };

  const pixelsPerStep = 60;

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    
    if (isRotating && activeTab === 'ray') {
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const newAngle = Math.atan2(dy, dx) * (180 / Math.PI);
      setAngle(newAngle);
    }

    const parent = containerRef.current;
    const rayLine = parent.querySelector('.number-ray-line');
    if (!rayLine) return;
    const rayRect = rayLine.getBoundingClientRect();

    if (isDraggingCoord && activeTab === 'number') {
      let newCoord = 0;
      if (orientation === 'horizontal') {
          const relX = e.clientX - rayRect.left;
          newCoord = (relX / pixelsPerStep) * stepValue + startValue;
      } else {
          const relY = rayRect.bottom - e.clientY;
          newCoord = (relY / pixelsPerStep) * stepValue + startValue;
      }
      setDraggableCoord(Math.max(startValue, parseFloat(newCoord.toFixed(1))));
    }

    if (isResizingRay && activeTab === 'number') {
      let newSteps = 0;
      if (orientation === 'horizontal') {
        const relX = e.clientX - rayRect.left;
        newSteps = Math.round(relX / pixelsPerStep);
      } else {
        const relY = rayRect.bottom - e.clientY;
        newSteps = Math.round(relY / pixelsPerStep);
      }
      setVisibleSteps(Math.max(1, Math.min(100, newSteps)));
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row-reverse gap-8 flex-1 min-h-0">
        <div className="lg:w-80 space-y-4 shrink-0 overflow-y-auto">
          <div className="bg-white p-2 rounded-[2rem] shadow-sm border border-slate-100 flex gap-2">
            <button 
              onClick={() => setActiveTab('ray')}
              className={`flex-1 py-3 rounded-[1.5rem] font-black text-sm transition-all ${activeTab === 'ray' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              სხივი
            </button>
            <button 
              onClick={() => setActiveTab('number')}
              className={`flex-1 py-3 rounded-[1.5rem] font-black text-sm transition-all ${activeTab === 'number' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              რიცხვითი სხივი
            </button>
          </div>

          <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 space-y-6">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">ფერი</label>
              <div className="flex flex-wrap gap-2">
                {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#000000'].map(c => (
                  <button
                    key={c}
                    onClick={() => setActiveColor(c)}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${activeColor === c ? 'scale-125 border-slate-300' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => setShowGrid(!showGrid)}
                className={`py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all ${showGrid ? 'bg-emerald-500 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}
              >
                {showGrid ? 'ბადე ჩართულია' : 'ბადე გამორთულია'}
              </button>
              <button
                onClick={() => setShowLabels(!showLabels)}
                className={`py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all ${showLabels ? 'bg-emerald-500 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}
              >
                {showLabels ? 'სახელები ჩართულია' : 'სახელები გამორთულია'}
              </button>
              <button 
                onClick={() => { setStartValue(0); setDraggableCoord(1); setVisibleSteps(10); setStepValue(1); setAddedPoints([]); }}
                className="py-4 bg-red-50 text-red-500 rounded-2xl font-black hover:bg-red-100 text-[11px] uppercase tracking-widest transition-all"
              >
                მონაცემების გასუფთავება
              </button>
            </div>
          </div>
        </div>

        <div 
          ref={containerRef}
          className="flex-1 bg-white p-6 lg:p-10 rounded-[3rem] border border-slate-200 flex flex-col items-center justify-center min-h-[500px] relative overflow-hidden"
          onPointerMove={handlePointerMove}
          onPointerDown={(e) => {
            if (activeTab === 'ray') {
              setIsRotating(true);
            }
          }}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <AnimatePresence mode="wait">
            {activeTab === 'ray' ? (
              <motion.div key="ray-view" className="w-full h-full flex items-center justify-center" style={{ touchAction: 'none' }}>
                <svg viewBox="0 0 600 400" className="w-full h-full touch-none cursor-grab active:cursor-grabbing">
                  <defs>
                     <pattern id="rayGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                       <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0ea5e9" strokeWidth="1" opacity="0.2" />
                     </pattern>
                     <marker id="rayArrow" viewBox="0 0 20 20" refX="18" refY="10" markerWidth="6" markerHeight="6" orient="auto">
                        <path d="M 0 0 L 20 10 L 0 20 Z" fill={activeColor} />
                     </marker>
                  </defs>
                  {showGrid && <rect width="100%" height="100%" fill="url(#rayGrid)" />}
                  <line x1="300" y1="200" x2={300 + 170 * Math.cos(angle * Math.PI / 180)} y2={200 + 170 * Math.sin(angle * Math.PI / 180)} stroke={activeColor} strokeWidth="4" markerEnd="url(#rayArrow)" />
                  <circle cx="300" cy="200" r="10" fill="#1e293b" />
                  <AnimatePresence>
                    {showHint && (
                      <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} x="300" y="270" textAnchor="middle" className="text-[10px] font-black fill-slate-300 uppercase tracking-widest pointer-events-none">
                        ამოძრავე სხივი
                      </motion.text>
                    )}
                  </AnimatePresence>
                </svg>
              </motion.div>
            ) : (
              <motion.div key="number-view" className="w-full h-full flex items-center justify-center overflow-auto p-10 select-none">
                <div className={`relative number-ray-line ${orientation === 'horizontal' ? 'h-20' : 'w-20'} flex items-center justify-center`} style={orientation === 'horizontal' ? { width: `${visibleSteps * pixelsPerStep}px` } : { height: `${visibleSteps * pixelsPerStep}px` }}>
                   <div className={`absolute bg-[#1e293b]/80 rounded-full ${orientation === 'horizontal' ? 'left-0 h-[1.5px]' : 'bottom-0 w-[1.5px]'}`} style={orientation === 'horizontal' ? { width: `${visibleSteps * pixelsPerStep}px` } : { height: `${visibleSteps * pixelsPerStep}px` }} />
                   <div className={`absolute bg-[#1e293b] shadow-md z-20 rounded-full w-4 h-4 flex items-center justify-center ${orientation === 'horizontal' ? 'left-0 -translate-x-1/2' : 'bottom-0 translate-y-1/2'}`} />
                    
                    <div 
                      className={`absolute cursor-ew-resize group z-40 transition-all ${orientation === 'horizontal' ? 'right-0 translate-x-1/2 top-1/2 -translate-y-1/2' : 'top-0 -translate-y-1/2 left-1/2 -translate-x-1/2'} ${isResizingRay ? 'scale-125' : ''}`}
                      onPointerDown={(e) => { e.stopPropagation(); setIsResizingRay(true); }}
                    >
                      <div className={`w-0 h-0 transition-transform group-hover:scale-110 ${orientation === 'horizontal' ? 'border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-l-[14px] border-l-[#1e293b]' : 'border-r-[10px] border-r-transparent border-l-[10px] border-l-transparent border-b-[14px] border-b-[#1e293b]'}`} />
                    </div>

                    {/* Draggable Coordinate Marker */}
                    <motion.div 
                      className={`absolute z-40 flex items-center justify-center cursor-move group ${orientation === 'horizontal' ? '-translate-x-1/2 top-1/2 -translate-y-1/2' : 'translate-y-1/2 left-1/2 -translate-x-1/2'}`}
                      style={orientation === 'horizontal' 
                        ? { left: `${((draggableCoord - startValue) / stepValue) * pixelsPerStep}px` } 
                        : { bottom: `${((draggableCoord - startValue) / stepValue) * pixelsPerStep}px` }
                      }
                      onPointerDown={(e) => { e.stopPropagation(); setIsDraggingCoord(true); }}
                    >
                      <div className={`absolute bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-xl flex items-center gap-1 min-w-[50px] justify-center mb-10 transition-transform group-hover:scale-110 ${
                        orientation === 'horizontal' ? '-top-12 left-1/2 -translate-x-1/2' : 'left-14 top-1/2 -translate-y-1/2'
                      }`}>
                         {draggableCoord}
                         <div className={`absolute bg-emerald-600 rotate-45 w-2 h-2 ${
                           orientation === 'horizontal' ? '-bottom-1 left-1/2 -translate-x-1/2' : 'left-[-3px] top-1/2 -translate-y-1/2'
                         }`} />
                      </div>
                      <div className="w-4 h-4 bg-emerald-500 rounded-full shadow-lg flex items-center justify-center scale-110 group-active:scale-95 transition-transform">
                         <div className="w-1.5 h-1.5 bg-white rounded-full opacity-60" />
                      </div>
                    </motion.div>

                    {Array.from({ length: visibleSteps + 1 }).map((_, i) => {
                      const val = startValue + i * stepValue;
                      const pos = i * pixelsPerStep;
                      return (
                        <React.Fragment key={i}>
                          <div 
                            className={`absolute bg-slate-400 flex items-center justify-center ${orientation === 'horizontal' ? 'w-[1.5px] h-6 -translate-x-1/2' : 'h-[1.5px] w-6 translate-y-1/2'}`}
                            style={orientation === 'horizontal' ? { left: `${pos}px` } : { bottom: `${pos}px` }}
                          >
                             <div className={`absolute font-black text-slate-500 text-[11px] ${orientation === 'horizontal' ? 'top-8' : 'left-8'}`}>
                               {val.toLocaleString()}
                             </div>
                          </div>
                          {i < visibleSteps && Array.from({ length: 9 }).map((_, j) => {
                            const subPos = pos + ((j + 1) / 10) * pixelsPerStep;
                            return (
                              <div 
                                key={`sub-${i}-${j}`}
                                className={`absolute bg-slate-200 ${orientation === 'horizontal' ? 'w-[1px] h-3.5 -translate-x-1/2' : 'h-[1px] w-3.5 translate-y-1/2'}`}
                                style={orientation === 'horizontal' ? { left: `${subPos}px` } : { bottom: `${subPos}px` }}
                              />
                            );
                          })}
                        </React.Fragment>
                      );
                    })}
 
                    <AnimatePresence>
                      {addedPoints.map((p) => {
                        const pos = ((p.coord - startValue) / stepValue) * pixelsPerStep;
                        if (pos < 0 || pos > visibleSteps * pixelsPerStep) return null;
                        return (
                          <motion.div 
                            key={p.id}
                            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                            className={`absolute z-30 flex items-center justify-center group ${orientation === 'horizontal' ? '-translate-x-1/2 top-1/2 -translate-y-1/2' : 'translate-y-1/2 left-1/2 -translate-x-1/2'}`}
                            style={orientation === 'horizontal' ? { left: `${pos}px` } : { bottom: `${pos}px` }}
                          >
                            <div 
                              onClick={() => togglePointLabel(p.id)}
                              className="w-5 h-5 rounded-full shadow-lg flex items-center justify-center relative cursor-pointer"
                              style={{ backgroundColor: activeColor }}
                            >
                            </div>
                            <div className={`absolute text-white px-3 py-1.5 rounded-full text-[10px] font-black shadow-2xl flex items-center gap-1 min-w-[40px] justify-center ${orientation === 'horizontal' ? '-top-12 left-1/2 -translate-x-1/2' : 'left-12 top-1/2 -translate-y-1/2'}`} style={{ backgroundColor: activeColor }}>
                               {showLabels && p.label ? `${p.label} (${p.coord})` : `(${p.coord})`}
                               <div className={`absolute rotate-45 w-2.5 h-2.5 ${orientation === 'horizontal' ? '-bottom-1 left-1/2 -translate-x-1/2' : 'left-[-4px] top-1/2 -translate-y-1/2'}`} style={{ backgroundColor: activeColor }} />
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                </div>

                 <motion.div 
                    drag 
                    dragMomentum={false}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#33313d] text-white px-4 py-2 rounded-[1.2rem] shadow-2xl flex items-center gap-4 border border-white z-50 transform scale-90 md:scale-100 cursor-grab active:cursor-grabbing"
                    style={{ touchAction: 'none' }}
                 >
                    <div className="flex flex-col gap-1 min-w-[80px]">
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">დასაწყისი</span>
                       <input type="number" value={startValue} onChange={(e) => setStartValue(parseFloat(e.target.value) || 0)} className="w-full bg-[#494656] text-center font-black text-[10px] outline-none rounded-lg p-1 border border-white" />
                    </div>
                    <div className="flex flex-col gap-1 border-l border-white pl-4">
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">ბიჯი</span>
                       <div className="flex items-center gap-1">
                          {[1, 10, 100].map(v => (
                            <button 
                              key={v}
                              onClick={() => setStepValue(v)}
                              className={`px-2 py-0.5 rounded-lg text-[8px] font-black transition-all ${stepValue === v ? 'bg-emerald-500 text-white' : 'bg-[#494656] text-slate-300 hover:bg-[#5a576a]'}`}
                            >
                              {v}
                            </button>
                          ))}
                          <input 
                            type="number" 
                            value={stepValue} 
                            onChange={(e) => setStepValue(parseFloat(e.target.value) || 1)} 
                            className="w-10 bg-[#494656] text-center font-black text-[10px] outline-none rounded-lg p-1 border border-white ml-0.5" 
                          />
                       </div>
                    </div>
                    <div className="flex flex-col gap-1 border-l border-white pl-4">
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">წერტილი</span>
                       <div className="flex items-center gap-1 bg-[#494656] rounded-lg p-0.5 pr-1 border border-white">
                          <input type="number" value={newPointValue} placeholder="..." onChange={(e) => setNewPointValue(e.target.value)} className="w-10 bg-transparent text-center font-black text-[10px] outline-none placeholder:text-slate-400" onKeyDown={(e) => e.key === 'Enter' && addPoint()} />
                          <button onClick={addPoint} className="p-1 bg-emerald-500 text-white rounded-md hover:bg-emerald-400 transition-colors"><ChevronRight className="w-3 h-3" /></button>
                       </div>
                    </div>

                    <div className="flex items-center gap-2 pl-4 border-l border-white">
                      <button onClick={() => { setStartValue(0); setDraggableCoord(1); setVisibleSteps(10); setStepValue(1); setAddedPoints([]); }} className="text-slate-400 hover:text-white transition-colors"><RotateCcw size={14} /></button>
                      <button onClick={() => { setAddedPoints([]); setVisibleSteps(1); }} className="text-slate-400 hover:text-white transition-colors"><X size={14} /></button>
                    </div>
                 </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
