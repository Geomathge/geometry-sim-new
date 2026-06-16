import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Ruler, 
  RotateCcw, 
  ChevronUp, 
  ChevronDown, 
  Scaling, 
  MousePointer2, 
  X,
  Type, 
  Grid3X3,
  RectangleHorizontal,
  DraftingCompass,
  Zap,
  ArrowLeftRight,
  Pen,
  Pencil,
  Eraser,
  Dot,
  Info
} from 'lucide-react';

const PX_PER_CM = 40;

const getNextLabel = (count: number) => {
  return String.fromCharCode(65 + (count % 26)) + (count >= 26 ? Math.floor(count / 26) + 1 : '');
};

interface RulerComponentProps {
  type: 'straight' | 'triangle';
  rotation: number;
  setRotation: (r: number) => void;
}

const RulerComponent = ({ type, rotation, setRotation }: RulerComponentProps) => {
  const cms = type === 'straight' ? Array.from({ length: 16 }, (_, i) => i) : Array.from({ length: 7 }, (_, i) => i);
  const width = type === 'straight' ? 15 * PX_PER_CM : 6 * PX_PER_CM;
  const height = type === 'straight' ? 100 : width;

  return (
    <motion.div 
      drag
      dragMomentum={false}
      initial={{ x: 100, y: 100 }}
      style={{ rotate: rotation, touchAction: 'none' }}
      className="absolute z-30 cursor-grab active:cursor-grabbing select-none touch-none"
    >
      {type === 'straight' ? (
        <div 
          className="relative bg-white/80 backdrop-blur-[2px] rounded-sm border border-slate-300 shadow-xl overflow-hidden"
          style={{ width: width + 40, height: 80 }}
        >
          {/* Ticks */}
          <div className="absolute inset-x-0 top-0 h-10 border-b border-slate-200/50">
            {Array.from({ length: 151 }).map((_, i) => {
              const isCm = i % 10 === 0;
              const isHalfCm = i % 5 === 0 && !isCm;
              let h = i % 10 === 0 ? 30 : i % 5 === 0 ? 20 : 12;
              return (
                <div 
                  key={i} 
                  className={`absolute top-0 border-l ${isCm ? 'border-slate-800' : 'border-slate-400'}`}
                  style={{ left: `${20 + i * (PX_PER_CM / 10)}px`, height: h }}
                />
              );
            })}
          </div>
          {/* Numbers */}
          {cms.map((cm) => (
            <div 
              key={cm} 
              className="absolute text-[11px] font-black text-slate-800 -translate-x-1/2"
              style={{ left: `${20 + cm * PX_PER_CM}px`, top: 35 }}
            >
              {cm}
            </div>
          ))}
          {/* Rotation Handle */}
          <div 
            className="absolute right-2 bottom-2 w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center cursor-alias hover:bg-slate-200 transition-colors"
            onPointerDown={(e) => {
              e.stopPropagation();
              const startAngle = rotation;
              const startX = e.clientX;
              const onMove = (moveEvent: PointerEvent) => {
                const delta = (moveEvent.clientX - startX) / 2;
                setRotation(startAngle + delta);
              };
              const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
              };
              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
            }}
          >
            <RotateCcw size={12} className="text-slate-500" />
          </div>
        </div>
      ) : (
        <div className="relative group">
          <svg width={width + 60} height={width + 60} viewBox={`0 0 ${width + 60} ${width + 60}`} className="drop-shadow-2xl">
            {/* Main Triangle Body with Hole */}
            <path 
              d={`
                M 20,${width + 20} 
                L ${width + 20},${width + 20} 
                L 20,20 
                Z
                M 40,${width} 
                L 40,60 
                L ${width - 20},${width} 
                Z
              `} 
              fill="rgba(219, 224, 236, 0.75)" 
              stroke="#94a3b8" 
              strokeWidth="0.5"
              fillRule="evenodd"
              className="backdrop-blur-[1px]"
            />
            {/* Horizontal Leg Ticks (Bottom) */}
            {Array.from({ length: 61 }).map((_, i) => {
              const isCm = i % 10 === 0;
              let h = i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6;
              return (
                <line 
                  key={`h-${i}`}
                  x1={20 + i * (PX_PER_CM / 10)} 
                  y1={width + 20} 
                  x2={20 + i * (PX_PER_CM / 10)} 
                  y2={width + 20 - h} 
                  stroke={isCm ? "#1e293b" : "#64748b"} 
                  strokeWidth={isCm ? "1" : "0.5"}
                />
              );
            })}
            {/* Vertical Leg Ticks (Left) */}
            {Array.from({ length: 61 }).map((_, i) => {
              const isCm = i % 10 === 0;
              let h = i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6;
              return (
                <line 
                  key={`v-${i}`}
                  x1={20} 
                  y1={width + 20 - i * (PX_PER_CM / 10)} 
                  x2={20 + h} 
                  y2={width + 20 - i * (PX_PER_CM / 10)} 
                  stroke={isCm ? "#1e293b" : "#64748b"} 
                  strokeWidth={isCm ? "1" : "0.5"}
                />
              );
            })}
            {/* Horizontal Numbers */}
            {cms.map((cm) => (
              <text 
                key={`hn-${cm}`}
                x={20 + cm * PX_PER_CM} 
                y={width + 12} 
                fontSize="9" 
                fontWeight="900" 
                textAnchor="middle" 
                fill="#1e293b"
                className="select-none"
              >
                {cm}
              </text>
            ))}
            {/* Vertical Numbers */}
            {cms.map((cm) => (
              <text 
                key={`vn-${cm}`}
                x={28} 
                y={width + 20 - cm * PX_PER_CM + 3} 
                fontSize="9" 
                fontWeight="900" 
                textAnchor="start" 
                fill="#1e293b"
                className="select-none"
              >
                {cm}
              </text>
            ))}
          </svg>
          {/* Rotation Handle for Triangle */}
          <div 
             className="absolute left-8 bottom-8 w-8 h-8 bg-white/90 rounded-full shadow-md flex items-center justify-center cursor-alias hover:scale-110 transition-transform active:scale-95"
             onPointerDown={(e) => {
               e.stopPropagation();
               const startAngle = rotation;
               const startX = e.clientX;
               const onMove = (moveEvent: PointerEvent) => {
                 const delta = (moveEvent.clientX - startX) / 2;
                 setRotation(startAngle + delta);
               };
               const onUp = () => {
                 window.removeEventListener('pointermove', onMove);
                 window.removeEventListener('pointerup', onUp);
               };
               window.addEventListener('pointermove', onMove);
               window.addEventListener('pointerup', onUp);
             }}
          >
             <RotateCcw size={14} className="text-slate-600" />
          </div>
        </div>
      )}
    </motion.div>
  );
};

interface SegmentToolProps {
  globalGrid: boolean;
  onToggleMenu?: () => void;
  key?: any;
}

export default function SegmentTool({ globalGrid, onToggleMenu }: SegmentToolProps) {
  const [points, setPoints] = useState<{ x: number; y: number; id: number; label?: string }[]>([]);
  const [segments, setSegments] = useState<{ p1Id: number; p2Id: number; id: number; color: string }[]>([]);
  const [lines, setLines] = useState<{ p1Id: number; p2Id: number; id: number; color: string }[]>([]);
  const [paths, setPaths] = useState<{ points: {x: number, y: number}[], color: string, width: number, id: number }[]>([]);
  const [textLabels, setTextLabels] = useState<{ x: number, y: number, text: string, id: number }[]>([]);
  const [activeMode, setActiveMode] = useState<'move' | 'point' | 'segment' | 'line' | 'pen' | 'pencil' | 'eraser' | 'text' | 'polyline'>('move');
  const [activeColor, setActiveColor] = useState('#0ea5e9');
  const [polylineStartId, setPolylineStartId] = useState<number | null>(null);
  const [stampText, setStampText] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(globalGrid);
  const [showLengths, setShowLengths] = useState(false);
  
  useEffect(() => {
    setShowGrid(globalGrid);
  }, [globalGrid]);
  
  const [showLabels, setShowLabels] = useState(true);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragTextId, setDragTextId] = useState<number | null>(null);
  const [rulerType, setRulerType] = useState<'straight' | 'triangle'>('straight');
  const [rulerRotation, setRulerRotation] = useState(0);
  const [drawPath, setDrawPath] = useState<{x: number, y: number}[] | null>(null);
  const [firstPointId, setFirstPointId] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState<{x: number, y: number}>({x: 0, y: 0});
  const [showRuler, setShowRuler] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const colors = [
    '#0ea5e9', // Sky (Default)
    '#3b82f6', // Blue
    '#ef4444', // Red
    '#22c55e', // Green
    '#f59e0b', // Amber
    '#8b5cf6', // Violet
    '#000000', // Black
  ];

  const getPos = (e: React.PointerEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Snapping logic
    let snapX = x;
    let snapY = y;
    let snapped = false;

    // 1. Snap to points
    for (const p of points) {
      if (p.id === dragId) continue;
      if (Math.hypot(x - p.x, y - p.y) < 15) {
        snapX = p.x;
        snapY = p.y;
        snapped = true;
        break;
      }
    }

    if (snapped) return { x: snapX, y: snapY };

    // Snap to grid if enabled (25px grid)
    if (showGrid) {
      return {
        x: Math.round(snapX / 25) * 25,
        y: Math.round(snapY / 25) * 25
      };
    }
    return { x: snapX, y: snapY };
  };

  const getNearestPointOnSegment = (p: {x: number, y: number}, s1: {x: number, y: number}, s2: {x: number, y: number}) => {
    const l2 = Math.pow(s2.x - s1.x, 2) + Math.pow(s2.y - s1.y, 2);
    if (l2 === 0) return s1;
    let t = ((p.x - s1.x) * (s2.x - s1.x) + (p.y - s1.y) * (s2.y - s1.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return {
      x: s1.x + t * (s2.x - s1.x),
      y: s1.y + t * (s2.y - s1.y)
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const { x, y } = getPos(e);
    setMousePos({ x, y });
    
    if (activeMode === 'text') {
      const text = stampText || prompt('შეიყვანეთ ტექსტი:');
      if (text) {
        setTextLabels([...textLabels, { x, y, text, id: Date.now() }]);
      }
      return;
    }

    if (activeMode === 'point') {
      let pos = { x, y };
      let snapped = false;
      for (const seg of segments) {
        const p1 = points.find(p => p.id === seg.p1Id);
        const p2 = points.find(p => p.id === seg.p2Id);
        if (p1 && p2) {
          const nearest = getNearestPointOnSegment({ x, y }, p1, p2);
          const dist = Math.hypot(nearest.x - x, nearest.y - y);
          if (dist < 15) {
            pos = nearest;
            snapped = true;
            break;
          }
        }
      }
      
      const newPoint = { ...pos, id: Date.now() };
      setPoints([...points, newPoint]);
    } else if (activeMode === 'pen' || activeMode === 'pencil') {
      const clickedPoint = points.find(p => Math.hypot(p.x - x, p.y - y) < 15);
      const startPos = clickedPoint ? { x: clickedPoint.x, y: clickedPoint.y } : { x, y };
      setDrawPath([startPos]);
    } else if (activeMode === 'polyline') {
      const clickedPoint = points.find(p => Math.hypot(p.x - x, p.y - y) < 15);
      let targetPointId = clickedPoint?.id;

      if (targetPointId === undefined) {
        const p1 = points.find(p => p.id === firstPointId);
        if (p1 && Math.hypot(p1.x - x, p1.y - y) < 10) {
          targetPointId = p1.id;
        } else {
          const newId = Date.now();
          const newPoint = { x, y, id: newId, label: getNextLabel(points.length) };
          setPoints(prev => [...prev, newPoint]);
          targetPointId = newId;
        }
      }

      if (firstPointId === null) {
        setFirstPointId(targetPointId);
        setPolylineStartId(targetPointId);
      } else {
        if (targetPointId === firstPointId) {
          setFirstPointId(null);
          setPolylineStartId(null);
        } else {
          setSegments(prev => [...prev, { p1Id: firstPointId!, p2Id: targetPointId!, id: Date.now(), color: activeColor }]);
          if (targetPointId === polylineStartId) {
            setFirstPointId(null);
            setPolylineStartId(null);
          } else {
            setFirstPointId(targetPointId);
          }
        }
      }
    } else if (activeMode === 'segment' || activeMode === 'line') {
      const clickedPoint = points.find(p => Math.hypot(p.x - x, p.y - y) < 15);
      if (clickedPoint) {
        if (firstPointId === null) {
          setFirstPointId(clickedPoint.id);
        } else if (firstPointId === clickedPoint.id) {
          setFirstPointId(null);
        } else {
          if (activeMode === 'segment') {
            setSegments([...segments, { p1Id: firstPointId, p2Id: clickedPoint.id, id: Date.now(), color: activeColor }]);
            setFirstPointId(null);
          } else {
            setLines([...lines, { p1Id: firstPointId, p2Id: clickedPoint.id, id: Date.now(), color: activeColor }]);
            setFirstPointId(null);
          }
        }
      } else {
        let finalX = x;
        let finalY = y;
        
        if (firstPointId !== null && activeMode === 'line') {
          const p1 = points.find(p => p.id === firstPointId);
          if (p1) {
            const dx = x - p1.x;
            const dy = y - p1.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 250) {
              finalX = p1.x + (dx / dist) * 250;
              finalY = p1.y + (dy / dist) * 250;
            }
          }
        }

        const newPoint = { x: finalX, y: finalY, id: Date.now(), label: getNextLabel(points.length) };
        setPoints([...points, newPoint]);
        
        if (firstPointId === null) {
          setFirstPointId(newPoint.id);
        } else {
          if (activeMode === 'segment') {
            setSegments([...segments, { p1Id: firstPointId, p2Id: newPoint.id, id: Date.now() + 1, color: activeColor }]);
            setFirstPointId(null);
          } else {
            setLines([...lines, { p1Id: firstPointId, p2Id: newPoint.id, id: Date.now() + 1, color: activeColor }]);
            setFirstPointId(null);
          }
        }
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (activeMode === 'polyline' || activeMode === 'segment') {
      setFirstPointId(null);
      setPolylineStartId(null);
    }
  };

  const handlePointDragStart = (e: React.PointerEvent, id: number) => {
    if (activeMode === 'eraser' || activeMode === 'pen' || activeMode === 'pencil') return; 
    
    if (activeMode === 'move') {
      e.stopPropagation();
    }
    
    const p = points.find(pt => pt.id === id);
    if (p) {
      const { x, y } = getPos(e);
      setDragOffset({ x: x - p.x, y: y - p.y });
      setDragId(id);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const { x, y } = getPos(e);
    setMousePos({ x, y });
    
    if (dragTextId !== null) {
      setTextLabels(textLabels.map(tl => tl.id === dragTextId ? { ...tl, x: x - dragOffset.x, y: y - dragOffset.y } : tl));
      return;
    }

    if (dragId !== null) {
      setPoints(points.map(p => p.id === dragId ? { ...p, x: x - dragOffset.x, y: y - dragOffset.y } : p));
    } else if (drawPath) {
      setDrawPath([...drawPath, { x, y }]);
    }
  };

  const handlePointerUp = () => {
    if (drawPath && drawPath.length > 1) {
      const last = drawPath[drawPath.length - 1];
      const clickedPoint = points.find(p => Math.hypot(p.x - last.x, p.y - last.y) < 15);
      const finalPath = clickedPoint 
        ? [...drawPath.slice(0, -1), { x: clickedPoint.x, y: clickedPoint.y }]
        : drawPath;

      setPaths([...paths, { 
        points: finalPath, 
        color: activeColor, 
        width: activeMode === 'pen' ? 4 : 2,
        id: Date.now() 
      }]);
    }
    setDragId(null);
    setDragTextId(null);
    setDrawPath(null);
  };

  const clear = () => {
    setPoints([]);
    setSegments([]);
    setLines([]);
    setPaths([]);
    setTextLabels([]);
    setFirstPointId(null);
    setPolylineStartId(null);
  };

  const getDistance = (p1Id: number, p2Id: number) => {
    const p1 = points.find(p => p.id === p1Id);
    const p2 = points.find(p => p.id === p2Id);
    if (!p1 || !p2) return 0;
    const d = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
    return parseFloat((d / PX_PER_CM).toFixed(1));
  };

  const toolPalette = [
    { id: 'move', label: 'არჩევა', icon: <MousePointer2 size={20} /> },
    { id: 'point', label: 'წერტილი', icon: <Dot size={20} /> },
    { id: 'segment', label: 'მონაკვეთი', icon: <Ruler size={20} /> },
    { id: 'polyline', label: 'ტეხილი', icon: <Zap size={20} /> },
    { id: 'line', label: 'წრფე', icon: <ArrowLeftRight size={20} /> },
    { id: 'ruler', label: 'სახაზავი', icon: <Scaling size={20} /> },
    { id: 'pen', label: 'კალამი', icon: <Pen size={20} /> },
    { id: 'pencil', label: 'ფანქარი', icon: <Pencil size={20} /> },
    { id: 'eraser', label: 'წაშლა', icon: <Eraser size={20} /> },
    { id: 'text', label: 'ტექსტი', icon: <Type size={20} /> },
  ];

  return (
    <div className="flex-1 flex flex-col lg:flex-row-reverse min-h-0 animate-in fade-in duration-700">
        {/* GeoGebra-style Side Menu */}
        <div className="w-full lg:w-20 flex flex-row lg:flex-col gap-2 bg-white p-3 rounded-3xl shadow-sm border border-slate-100 h-fit lg:sticky lg:top-0 shrink-0 overflow-x-auto lg:overflow-visible">
          {toolPalette.map((tool) => (
            <button
              key={tool.id}
              onClick={() => {
                if (tool.id === 'ruler') {
                  setShowRuler(!showRuler);
                } else {
                  setActiveMode(tool.id as any);
                  setFirstPointId(null);
                  setPolylineStartId(null);
                }
              }}
              className={`flex-shrink-0 w-12 h-12 lg:w-14 lg:h-14 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all ${
                activeMode === tool.id || (tool.id === 'ruler' && showRuler)
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30 scale-105' 
                  : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
              title={tool.label}
            >
              {React.cloneElement(tool.icon, { size: 18 })}
              <span className="text-[7px] font-black uppercase tracking-tighter">{tool.label}</span>
            </button>
          ))}
          <div className="lg:mt-auto border-t border-slate-100 pt-2 flex flex-row lg:flex-col gap-2">
            <button 
              onClick={clear}
              className="w-12 h-12 lg:w-14 lg:h-14 bg-red-50 text-red-400 rounded-xl flex flex-col items-center justify-center gap-0.5 hover:bg-red-100 transition-all shrink-0"
              title="გასუფთავება"
            >
              <RotateCcw size={18} />
              <span className="text-[7px] font-black uppercase tracking-tighter">განულება</span>
            </button>
          </div>
        </div>
 
        {/* Workspace */}
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 relative overflow-hidden shadow-sm flex flex-col min-h-[500px] touch-none">
          <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">სამუშაო სივრცე</span>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full animate-pulse ${activeMode === 'move' ? 'bg-sky-500' : 'bg-emerald-500'}`} />
                <span className="text-xs font-black text-slate-600">
                  {activeMode === 'move' && 'ამოძრავე ელემენტები'}
                  {activeMode === 'point' && 'დააჭირე წერტილის დასასმელად'}
                  {activeMode === 'segment' && 'შეაერთე ორი წერტილი მონაკვეთისთვის (გადაბმისთვის ისევ დააჭირე ბოლო წერტილს)'}
                  {activeMode === 'polyline' && (
                    <span className="flex flex-col">
                      <span>ტეხილი: მიმდევრობით შეერთებული მონაკვეთების ერთობლიობა.</span>
                      <span className="text-sky-500">დასასრულებლად დააჭირე ბოლო წერტილს ორჯერ.</span>
                    </span>
                  )}
                  {activeMode === 'line' && 'შეაერთე ორი წერტილი წრფისთვის'}
                  {activeMode === 'pen' && 'დახატე კალმით'}
                  {activeMode === 'pencil' && 'დახატე ფანქრით'}
                  {activeMode === 'eraser' && 'წაშალე ელემენტები'}
                  {activeMode === 'text' && 'დააჭირე ეკრანს ტექსტის დასაწერად'}
                </span>
              </div>
            </div>
            <div className="text-[10px] font-black text-slate-400">
              {points.length} წერტილი | {segments.length} მონაკვეთი | {lines.length} წრფე
            </div>
          </div>

          <div className="relative flex-1">
            {/* Labels Management Panel */}
            <AnimatePresence>
              {points.length > 0 && (
                <motion.div 
                  drag
                  dragMomentum={false}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: panelCollapsed ? 40 : 0, opacity: 1 }}
                  exit={{ y: 100, opacity: 0 }}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-800/90 backdrop-blur-md text-white p-3 rounded-[2rem] shadow-2xl flex items-center gap-4 border border-white/10 z-[60] max-w-[90%] transition-all cursor-default"
                  style={{ touchAction: 'none' }}
                >
                  <button 
                    onClick={() => setPanelCollapsed(!panelCollapsed)}
                    className="p-1.5 bg-slate-700/50 rounded-xl hover:bg-slate-600 transition-colors"
                    title={panelCollapsed ? "გაშლა" : "ჩაკეცვა"}
                  >
                    {panelCollapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter shrink-0 ml-2">წერტილები:</span>
                    {points.map((p) => (
                      <div key={p.id} className="flex items-center gap-1.5 bg-slate-900/60 p-1.5 rounded-xl border border-white/5 shrink-0">
                        <input 
                          type="text" 
                          maxLength={3} 
                          value={p.label || ''} 
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase();
                            setPoints(points.map(pt => pt.id === p.id ? { ...pt, label: val } : pt));
                          }} 
                          className="w-10 bg-transparent text-center font-black text-xs outline-none focus:text-sky-400" 
                        />
                        <button 
                          onClick={() => {
                            if (p.label) {
                              setPoints(points.map(pt => pt.id === p.id ? { ...pt, label: undefined } : pt));
                            } else {
                              setPoints(points.map(pt => pt.id === p.id ? { ...pt, label: getNextLabel(points.indexOf(p)) } : pt));
                            }
                          }} 
                          className={`p-1 rounded-lg transition-colors ${p.label ? 'text-sky-400 bg-sky-900/40' : 'text-slate-500'}`}
                        >
                          <Type size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute top-4 left-4 z-40 bg-white/80 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-slate-200 flex gap-1.5 items-center">
               <button 
                  onClick={() => setShowGrid(!showGrid)}
                  className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${showGrid ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                  title="ბადის ჩართვა/გამორთვა"
               >
                 <Grid3X3 size={18} />
                 <span className="text-[10px] font-black uppercase tracking-wider">{showGrid ? 'ბადე ჩართულია' : 'ბადე გამორთულია'}</span>
               </button>

               <button 
                  onClick={() => setShowLengths(!showLengths)}
                  className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${showLengths ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                  title="სიგრძეების ჩართვა/გამორთვა"
               >
                 <Scaling size={18} />
                 <span className="text-[10px] font-black uppercase tracking-wider">{showLengths ? 'ზომები ჩართულია' : 'ზომები გამორთულია'}</span>
               </button>

               <button 
                  onClick={() => setShowLabels(!showLabels)}
                  className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${showLabels ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                  title="სახელების ჩართვა/გამორთვა"
               >
                 <Type size={18} />
                 <span className="text-[10px] font-black uppercase tracking-wider">{showLabels ? 'სახელები ჩართულია' : 'სახელები გამორთულია'}</span>
               </button>

               {/* Color Palette Overlay */}
               <div className="w-[1px] h-6 bg-slate-200 mx-1" />
               <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl shadow-inner-sm border border-slate-100 overflow-x-auto max-w-[200px] no-scrollbar">
                  {colors.map(c => (
                    <button
                      key={c}
                      onClick={() => setActiveColor(c)}
                      className={`w-6 h-6 rounded-full transition-all border-2 shrink-0 ${activeColor === c ? 'border-slate-800 scale-110 shadow-sm' : 'border-transparent hover:scale-105'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
               </div>
               
               {(activeMode === 'line' || activeMode === 'segment' || activeMode === 'text') && (
                 <>
                   <div className="w-[1px] h-6 bg-slate-200 mx-1" />
                   <div className="flex items-center gap-1 overflow-x-auto max-w-[300px] lg:max-w-[450px] no-scrollbar group p-1 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner-sm">
                      <div className="flex items-center gap-2 px-3 shrink-0">
                        <Type size={14} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter italic">ასოები:</span>
                      </div>
                      <button 
                        onClick={() => {
                          setStampText(null);
                          setActiveMode('text');
                        }}
                        className={`min-w-[60px] h-9 rounded-xl flex items-center justify-center font-black text-[10px] uppercase transition-all ${stampText === null && activeMode === 'text' ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                      >
                        ტექსტი
                      </button>
                      <div className="flex items-center gap-1.5 px-1 pr-4">
                       {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'A', 'B', 'C', 'D', 'E', 'F', 'M', 'N', 'O', 'P'].map(letter => (
                         <button 
                           key={letter}
                           onClick={() => {
                             setStampText(letter);
                             setActiveMode('text');
                           }}
                           className={`min-w-[34px] h-9 rounded-xl flex items-center justify-center font-serif italic text-sm transition-all shadow-sm ${stampText === letter && activeMode === 'text' ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20 scale-105' : 'bg-white text-slate-600 hover:bg-slate-100 hover:scale-105'}`}
                         >
                           {letter}
                         </button>
                       ))}
                      </div>
                   </div>
                 </>
               )}
               {showRuler && (
                 <>
                   <div className="w-[1px] h-6 bg-slate-200 mx-1" />
                   <button 
                    onClick={() => setRulerType('straight')}
                    className={`p-2.5 rounded-xl transition-all ${rulerType === 'straight' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                    title="ჩვეულებრივი სახაზავი"
                   >
                     <RectangleHorizontal size={18} />
                   </button>
                   <button 
                    onClick={() => setRulerType('triangle')}
                    className={`p-2.5 rounded-xl transition-all ${rulerType === 'triangle' ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                    title="სამკუთხა სახაზავი"
                   >
                     <DraftingCompass size={18} />
                   </button>
                 </>
               )}
            </div>
            {showRuler && <RulerComponent type={rulerType} rotation={rulerRotation} setRotation={setRulerRotation} />}
            
            <style>
              {`
                .cursor-pen { cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%230ea5e9' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 19l7-7 3 3-7 7-3-3z'%3E%3C/path%3E%3Cpath d='M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z'%3E%3C/path%3E%3Cpath d='M2 2l5 5'%3E%3C/path%3E%3Cpath d='M11 11l1 1'%3E%3C/path%3E%3C/svg%3E") 0 24, auto; }
                .cursor-pencil { cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z'%3E%3C/path%3E%3C/svg%3E") 0 24, auto; }
              `}
            </style>

            <svg
              ref={svgRef}
              className={`w-full h-full touch-none min-h-[700px] ${
                activeMode === 'move' ? 'cursor-default' : 
                activeMode === 'pen' ? 'cursor-pen' :
                activeMode === 'pencil' ? 'cursor-pencil' :
                'cursor-crosshair'
              }`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onDoubleClick={handleDoubleClick}
            >
              {/* Math Notebook Grid Background */}
              <defs>
                <pattern id="smallGrid" width="25" height="25" patternUnits="userSpaceOnUse">
                  <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#334155" strokeWidth="0.5" opacity="0.25" />
                </pattern>
              </defs>
              {showGrid && (
                <rect width="100%" height="100%" fill="url(#smallGrid)" />
              )}

              {/* Text Labels */}
              {textLabels.map(label => (
                <text
                  key={label.id}
                  x={label.x}
                  y={label.y}
                  textAnchor="middle"
                  className={`text-[16px] font-serif italic fill-slate-800 select-none ${activeMode === 'eraser' ? 'hover:fill-red-500 cursor-pointer' : (activeMode === 'move' ? 'cursor-move' : 'cursor-default')}`}
                  onPointerDown={(e) => {
                    if (activeMode === 'move') {
                      e.stopPropagation();
                      const { x, y } = getPos(e);
                      setDragOffset({ x: x - label.x, y: y - label.y });
                      setDragTextId(label.id);
                    }
                  }}
                  onClick={() => activeMode === 'eraser' && setTextLabels(textLabels.filter(tl => tl.id !== label.id))}
                >
                  {label.text}
                </text>
              ))}

              {/* Drawn Paths */}
              {paths.map(path => (
                <path
                  key={path.id}
                  d={`M ${path.points.map(p => `${p.x},${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke={path.color}
                  strokeWidth={path.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={activeMode === 'eraser' ? 'cursor-pointer hover:stroke-red-400 transition-colors' : ''}
                  onClick={() => activeMode === 'eraser' && setPaths(paths.filter(p => p.id !== path.id))}
                />
              ))}

              {/* Current drawing path */}
              {drawPath && (
                <path
                  d={`M ${drawPath.map(p => `${p.x},${p.y}`).join(' L ')}`}
                  fill="none"
                  stroke={activeMode === 'pen' ? '#0ea5e9' : '#64748b'}
                  strokeWidth={activeMode === 'pen' ? 4 : 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.6"
                />
              )}

              {/* Lines */}
              {lines.map(line => {
                const p1 = points.find(p => p.id === line.p1Id);
                const p2 = points.find(p => p.id === line.p2Id);
                if (!p1 || !p2) return null;
                
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const len = Math.sqrt(dx * dx + dy * dy);
                if (len < 5) return null;
                const ux = dx / len;
                const uy = dy / len;
                
                const x1 = p1.x;
                const y1 = p1.y;
                const x2 = p2.x;
                const y2 = p2.y;

                return (
                  <g key={line.id} className="group cursor-pointer">
                    <defs>
                      <marker id={`arrowhead-${line.id}`} markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
                        <path d="M 2 2 L 9 5 L 2 8" fill="none" stroke={line.color} strokeWidth="1" strokeLinecap="round" />
                      </marker>
                      <marker id={`arrowhead-rev-${line.id}`} markerWidth="10" markerHeight="10" refX="1" refY="5" orient="auto">
                        <path d="M 8 2 L 1 5 L 8 8" fill="none" stroke={line.color} strokeWidth="1" strokeLinecap="round" />
                      </marker>
                    </defs>
                    <line 
                      x1={x1 - ux * 5} y1={y1 - uy * 5} x2={x2 + ux * 5} y2={y2 + uy * 5} 
                      stroke={activeMode === 'eraser' ? '#f87171' : line.color} 
                      strokeWidth="12" strokeLinecap="round" 
                      className="opacity-0 group-hover:opacity-10 transition-opacity"
                      onClick={() => activeMode === 'eraser' && setLines(lines.filter(l => l.id !== line.id))}
                    />
                    <line 
                      x1={x1} y1={y1} x2={x2} y2={y2} 
                      stroke={line.color} strokeWidth="1.5"
                      markerStart={`url(#arrowhead-rev-${line.id})`}
                      markerEnd={`url(#arrowhead-${line.id})`}
                    />
                  </g>
                );
              })}

              {/* Segments */}
              {segments.map(seg => {
                const p1 = points.find(p => p.id === seg.p1Id);
                const p2 = points.find(p => p.id === seg.p2Id);
                if (!p1 || !p2) return null;
                const dist = getDistance(seg.p1Id, seg.p2Id);
                return (
                  <g key={seg.id} className="group cursor-pointer">
                    <line 
                      x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} 
                      stroke={activeMode === 'eraser' ? '#f87171' : seg.color} 
                      strokeWidth="12" strokeLinecap="round" 
                      className="opacity-0 group-hover:opacity-10 transition-opacity"
                      onClick={() => activeMode === 'eraser' && setSegments(segments.filter(s => s.id !== seg.id))}
                    />
                    <line 
                      x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} 
                      stroke={seg.color} strokeWidth="3" strokeLinecap="round" 
                    />
                    {showLengths && (() => {
                      const dx = p2.x - p1.x;
                      const dy = p2.y - p1.y;
                      const len = Math.hypot(dx, dy) || 1;
                      const off = 20;
                      const lx = (p1.x + p2.x) / 2 + (-dy / len) * off;
                      const ly = (p1.y + p2.y) / 2 + (dx / len) * off;
                      return (
                        <text 
                          x={lx} 
                          y={ly} 
                          className="text-[9px] font-black fill-sky-600 select-none pointer-events-none"
                          textAnchor="middle"
                          alignmentBaseline="middle"
                        >
                          {dist} სმ
                        </text>
                      );
                    })()}
                  </g>
                );
              })}

              {/* Temporary Segment or Line being drawn */}
              {(activeMode === 'segment' || activeMode === 'line' || activeMode === 'polyline') && firstPointId !== null && (() => {
                const p1 = points.find(p => p.id === firstPointId);
                if (!p1) return null;
                
                if (activeMode === 'segment' || activeMode === 'polyline') {
                  return (
                    <line 
                      x1={p1.x} y1={p1.y} 
                      x2={mousePos.x} 
                      y2={mousePos.y} 
                      stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" opacity="0.4"
                    />
                  );
                } else {
                  const dx = mousePos.x - p1.x;
                  const dy = mousePos.y - p1.y;
                  if (Math.hypot(dx, dy) < 5) return null;
                  
                  return (
                    <g>
                      <defs>
                        <marker id="arrowPreview" markerWidth="10" markerHeight="10" refX="10" refY="5" orient="auto">
                          <path d="M 2 2 L 10 5 L 2 8" fill="none" stroke={activeColor} strokeWidth="1" strokeLinecap="round" />
                        </marker>
                        <marker id="arrowPreviewRev" markerWidth="10" markerHeight="10" refX="0" refY="5" orient="auto">
                          <path d="M 8 2 L 0 5 L 8 8" fill="none" stroke={activeColor} strokeWidth="1" strokeLinecap="round" />
                        </marker>
                      </defs>
                      <line 
                        x1={p1.x} y1={p1.y} 
                        x2={mousePos.x} 
                        y2={mousePos.y} 
                        stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" opacity="0.6"
                        markerStart="url(#arrowPreviewRev)"
                        markerEnd="url(#arrowPreview)"
                      />
                    </g>
                  );
                }
              })()}

              {/* Points */}
              {points.map(p => (
                <g key={p.id}>
                  {showLabels && p.label && (() => {
                    const connected = segments.filter(s => s.p1Id === p.id || s.p2Id === p.id);
                    let dx = 0, dy = 0;
                    if (connected.length === 0) {
                      dx = 12; dy = -12;
                    } else {
                      connected.forEach(s => {
                        const other = points.find(pt => pt.id === (s.p1Id === p.id ? s.p2Id : s.p1Id));
                        if (other) {
                          const vx = other.x - p.x, vy = other.y - p.y;
                          const m = Math.hypot(vx, vy) || 1;
                          dx += vx / m; dy += vy / m;
                        }
                      });
                      const m = Math.hypot(dx, dy) || 1;
                      dx = -(dx / m) * 18; dy = -(dy / m) * 18;
                      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) { dx = 12; dy = -12; }
                    }
                    return (
                      <text
                        x={p.x + dx} y={p.y + dy}
                        textAnchor="middle"
                        alignmentBaseline="middle"
                        className="text-[14px] font-black fill-slate-900 select-none pointer-events-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]"
                      >
                        {p.label}
                      </text>
                    );
                  })()}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={firstPointId === p.id ? "6" : "4"}
                    fill={firstPointId === p.id ? activeColor : (lines.some(l => l.p1Id === p.id || l.p2Id === p.id) ? activeColor : "#1e293b")}
                    stroke="none"
                    strokeWidth="0"
                    opacity={lines.some(l => l.p1Id === p.id || l.p2Id === p.id) && !segments.some(s => s.p1Id === p.id || s.p2Id === p.id) ? (activeMode === 'move' ? 0.3 : 0) : 1}
                    className={`${activeMode === 'move' ? 'cursor-move' : activeMode === 'eraser' ? 'cursor-pointer hover:fill-red-500' : 'cursor-crosshair'} drop-shadow-md active:scale-125 transition-all`}
                    onPointerDown={(e) => handlePointDragStart(e, p.id)}
                    onClick={() => {
                      if (activeMode === 'eraser') {
                        setPoints(points.filter(pt => pt.id !== p.id));
                      } else if (activeMode === 'text' && stampText) {
                        setPoints(points.map(pt => pt.id === p.id ? { ...pt, label: stampText } : pt));
                      } else if (activeMode === 'move' || activeMode === 'point' || activeMode === 'text') {
                        const newLabel = prompt('შეიყვანეთ წერტილის სახელი (მაგ. A):', p.label || '');
                        if (newLabel !== null) {
                          setPoints(points.map(pt => pt.id === p.id ? { ...pt, label: newLabel } : pt));
                        }
                      }
                    }}
                  />
                </g>
              ))}
            </svg>
          </div>
          
          <div className="p-6 bg-slate-900 text-white rounded-b-[3rem]">
            <h3 className="text-sm font-black mb-3 flex items-center gap-2">
              <Info className="text-sky-400 w-4 h-4" />
              ინსტრუქცია:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-300 italic">
               <p>• აირჩიე <span className="text-sky-400 font-bold">სახაზავი</span> მენიუში და შეცვალე მისი ტიპი ან მოაბრუნე.</p>
               <p>• <span className="text-sky-400 font-bold">წერტილის</span> დასმისას შეგიძლია ის პირდაპირ მონაკვეთზე დასვა.</p>
               <p>• <span className="text-sky-400 font-bold">კალამი და ფანქარი</span> ავტომატურად უერთდება არსებულ წერტილებს.</p>
               <p>• <span className="text-sky-400 font-bold">ასოების</span> პანელიდან აირჩიე სასურველი ასო და დასვი ეკრანის ნებისმიერ ადგილას.</p>
               <p>• <span className="text-sky-400 font-bold">წრფის</span> ასაგებად მონიშნეთ ორი წერტილი. მისი დაგრძელება ან დამოკლება შეგიძლიათ ბოლოების (ისრების) გაწევით.</p>
               <p>• ნებისმიერი წერტილის <span className="text-sky-400 font-bold">გადაადგილება</span> შეგიძლია პირდაპირ ხელის მოკიდებით.</p>
            </div>
          </div>
        </div>
      </div>
  );
}
