import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Box, 
  Circle, 
  RotateCcw, 
  Grid3X3, 
  ChevronUp, 
  ChevronDown, 
  Maximize2, 
  Minimize2, 
  RectangleHorizontal, 
  Triangle, 
  Shapes, 
  GripHorizontal 
} from 'lucide-react';

interface SpatialToolProps {
  globalGrid: boolean;
  onToggleMenu?: () => void;
  key?: any;
}

export default function SpatialTool({ globalGrid, onToggleMenu }: SpatialToolProps) {
  const [activeShape, setActiveShape] = useState<'cube' | 'parallelepiped' | 'prism' | 'pyramid' | 'cone' | 'cylinder' | 'sphere'>('cube');
  const [unfoldAmount, setUnfoldAmount] = useState(0); 
  const [scale, setScale] = useState(1);
  const [activeColor, setActiveColor] = useState('#6366f1');
  const [faceColors, setFaceColors] = useState<Record<string, string[]>>({});
  const [showGrid, setShowGrid] = useState(globalGrid);
  const [autoRotate, setAutoRotate] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);

  const colors = [
    '#6366f1', // Indigo
    '#14b8a6', // Teal
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#10b981', // Emerald
    '#8b5cf6', // Violet
    '#ec4899', // Pink
    '#34d399', // Green
  ];

  const getFaceColor = (shape: string, index: number, defaultColor: string) => {
    if (faceColors[shape] && faceColors[shape][index]) return fColors[shape][index];
    return defaultColor;
  };

  const fColors = faceColors;

  const handleFaceClick = (shape: string, index: number) => {
    setFaceColors(prev => {
      const current = prev[shape] || [];
      const next = [...current];
      next[index] = activeColor;
      return { ...prev, [shape]: next };
    });
  };

  useEffect(() => {
    let interval: any;
    if (autoRotate && unfoldAmount < 0.1) {
      interval = setInterval(() => {
        setRotation(prev => (prev + 1) % 360);
      }, 50);
    }
    return () => clearInterval(interval);
  }, [autoRotate, unfoldAmount]);

  const shapesList = [
    { id: 'cube', label: 'კუბი', icon: <Box size={18} /> },
    { id: 'parallelepiped', label: 'პარალელეპიპედი', icon: <RectangleHorizontal size={18} /> },
    { id: 'prism', label: 'პრიზმა', icon: <Triangle size={18} className="rotate-180" /> },
    { id: 'pyramid', label: 'პირამიდა', icon: <Shapes size={18} /> },
    { id: 'cone', label: 'კონუსი', icon: <Shapes size={18} className="skew-x-6" /> },
    { id: 'cylinder', label: 'ცილინდრი', icon: <Circle size={18} /> },
    { id: 'sphere', label: 'ბირთვი', icon: <Circle size={18} className="fill-current opacity-20" /> },
  ];

  const project = (x: number, y: number, z: number, angle: number) => {
    const rad = (angle * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    
    const rx = x * cosA - z * sinA;
    const rz = x * sinA + z * cosA;
    
    const tilt = Math.PI / 6;
    const finalX = 400 + rx;
    const finalY = 300 - (y * Math.cos(tilt) - rz * Math.sin(tilt));
    
    return { x: finalX, y: finalY };
  };

  const rotatePoints = (pts: number[][], origin: number[], axis: 'x'|'y'|'z', angleVal: number) => {
    return pts.map(p => {
      let [x, y, z] = [p[0] - origin[0], p[1] - origin[1], p[2] - origin[2]];
      const rad = (angleVal * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      
      if (axis === 'x') {
        const ny = y * cosA - z * sinA;
        const nz = y * sinA + z * cosA;
        y = ny; z = nz;
      } else if (axis === 'y') {
        const nx = x * cosA + z * sinA;
        const nz = -x * sinA + z * cosA;
        x = nx; z = nz;
      } else if (axis === 'z') {
        const nx = x * cosA - y * sinA;
        const ny = x * sinA + y * cosA;
        x = nx; y = ny;
      }
      return [x + origin[0], y + origin[1], z + origin[2]];
    });
  };

  const renderShape = () => {
    const s = 100 * scale; 
    const u = unfoldAmount;
    const r = rotation;
    const angleVal = u * 90;
    const color = activeColor;

    switch (activeShape) {
      case 'cube': {
        const fCenter = [[-s, -s, -s], [s, -s, -s], [s, -s, s], [-s, -s, s]];
        const fFront = rotatePoints([[-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]], [0, -s, s], 'x', angleVal);
        const fBack = rotatePoints([[-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s]], [0, -s, -s], 'x', -angleVal);
        const fLeft = rotatePoints([[-s, -s, -s], [-s, -s, s], [-s, s, s], [-s, s, -s]], [-s, -s, 0], 'z', angleVal);
        const fRight = rotatePoints([[s, -s, -s], [s, -s, s], [s, s, s], [s, s, -s]], [s, -s, 0], 'z', -angleVal);
        
        const fTopOrig = [[-s, s, -s], [s, s, -s], [s, s, s], [-s, s, s]];
        const fTopRot1 = rotatePoints(fTopOrig, [0, s, -s], 'x', -angleVal);
        const fTop = rotatePoints(fTopRot1, [0, -s, -s], 'x', -angleVal);

        const faces = [
          { pts: fCenter, opacity: 0.25 }, 
          { pts: fFront, opacity: 0.15 }, 
          { pts: fBack, opacity: 0.15 }, 
          { pts: fLeft, opacity: 0.15 }, 
          { pts: fRight, opacity: 0.15 }, 
          { pts: fTop, opacity: 0.1 }
        ];
        
        return faces.map((f, i) => {
          const projected = f.pts.map(pt => project(pt[0], pt[1], pt[2], r));
          const fColor = getFaceColor('cube', i, color);
          return (
            <polygon 
              key={i} 
              points={projected.map(p => `${p.x},${p.y}`).join(' ')} 
              fill={fColor}
              fillOpacity={f.opacity + (faceColors['cube']?.[i] ? 0.3 : 0)}
              stroke={fColor}
              strokeWidth="2" 
              onClick={() => handleFaceClick('cube', i)}
              className="cursor-pointer hover:stroke-white transition-all"
            />
          );
        });
      }

      case 'parallelepiped': {
        const sw = s * 1.5;
        const sh = s * 0.8;
        const sd = s * 1.0;
        
        const fCenter = [[-sw, -sh, -sd], [sw, -sh, -sd], [sw, -sh, sd], [-sw, -sh, sd]];
        const fFront = rotatePoints([[-sw, -sh, sd], [sw, -sh, sd], [sw, sh, sd], [-sw, sh, sd]], [0, -sh, sd], 'x', angleVal);
        const fBack = rotatePoints([[-sw, -sh, -sd], [sw, -sh, -sd], [sw, sh, -sd], [-sw, sh, -sd]], [0, -sh, -sd], 'x', -angleVal);
        const fLeft = rotatePoints([[-sw, -sh, -sd], [-sw, -sh, sd], [-sw, sh, sd], [-sw, sh, -sd]], [-sw, -sh, 0], 'z', angleVal);
        const fRight = rotatePoints([[sw, -sh, -sd], [sw, -sh, sd], [sw, sh, sd], [sw, sh, -sd]], [sw, -sh, 0], 'z', -angleVal);
        
        const fTopOrig = [[-sw, sh, -sd], [sw, sh, -sd], [sw, sh, sd], [-sw, sh, sd]];
        const fTopRot1 = rotatePoints(fTopOrig, [0, sh, -sd], 'x', -angleVal);
        const fTop = rotatePoints(fTopRot1, [0, -sh, -sd], 'x', -angleVal);

        const faces = [
          { pts: fCenter, opacity: 0.25 }, 
          { pts: fFront, opacity: 0.15 }, 
          { pts: fBack, opacity: 0.15 }, 
          { pts: fLeft, opacity: 0.15 }, 
          { pts: fRight, opacity: 0.15 }, 
          { pts: fTop, opacity: 0.1 }
        ];

        return faces.map((f, i) => {
          const projected = f.pts.map(pt => project(pt[0], pt[1], pt[2], r));
          const fColor = getFaceColor('parallelepiped', i, color);
          return (
            <polygon 
              key={i} 
              points={projected.map(p => `${p.x},${p.y}`).join(' ')} 
              fill={fColor}
              fillOpacity={f.opacity + (faceColors['parallelepiped']?.[i] ? 0.3 : 0)}
              stroke={fColor}
              strokeWidth="2" 
              onClick={() => handleFaceClick('parallelepiped', i)}
              className="cursor-pointer hover:stroke-white transition-all"
            />
          );
        });
      }

      case 'prism': {
        const h = s;
        const fCenter = [[-s, -h, -s], [s, -h, -s], [s, h, -s], [-s, h, -s]];
        const fSideLeftOrig = [[-s, -h, -s], [-s, -h, s], [-s, h, s], [-s, h, -s]];
        const fSideLeft = rotatePoints(fSideLeftOrig, [-s, 0, -s], 'y', -angleVal);
        
        const fSideRightOrig = [[s, -h, -s], [s, -h, s], [s, h, s], [s, h, -s]];
        const fSideRight = rotatePoints(fSideRightOrig, [s, 0, -s], 'y', angleVal);
        
        const fBottomOrig = [[-s, -h, -s], [s, -h, -s], [0, -h, s]];
        const fBottom = rotatePoints(fBottomOrig, [0, -h, -s], 'x', angleVal);
        
        const fTopOrig = [[-s, h, -s], [s, h, -s], [0, h, s]];
        const fTop = rotatePoints(fTopOrig, [0, h, -s], 'x', -angleVal);

        const faces = [
          { pts: fCenter, opacity: 0.25 }, 
          { pts: fSideLeft, opacity: 0.15 }, 
          { pts: fSideRight, opacity: 0.15 }, 
          { pts: fBottom, opacity: 0.15 }, 
          { pts: fTop, opacity: 0.15 }
        ];

        return faces.map((f, i) => {
          const projected = f.pts.map(pt => project(pt[0], pt[1], pt[2], r));
          const fColor = getFaceColor('prism', i, color);
          return (
            <polygon 
              key={i} 
              points={projected.map(p => `${p.x},${p.y}`).join(' ')} 
              fill={fColor}
              fillOpacity={f.opacity + (faceColors['prism']?.[i] ? 0.3 : 0)}
              stroke={fColor}
              strokeWidth="2" 
              onClick={() => handleFaceClick('prism', i)}
              className="cursor-pointer hover:stroke-white transition-all"
            />
          );
        });
      }

      case 'pyramid': {
        const fBase = [[-s, -s, -s], [s, -s, -s], [s, -s, s], [-s, -s, s]];
        const fS1 = rotatePoints([[0, s, 0], [s, -s, -s], [-s, -s, -s]], [0, -s, -s], 'x', -angleVal);
        const fS2 = rotatePoints([[0, s, 0], [s, -s, s], [-s, -s, s]], [0, -s, s], 'x', angleVal);
        const fS3 = rotatePoints([[0, s, 0], [s, -s, -s], [s, -s, s]], [s, -s, 0], 'z', -angleVal);
        const fS4 = rotatePoints([[0, s, 0], [-s, -s, -s], [-s, -s, s]], [-s, -s, 0], 'z', angleVal);

        const faces = [
          { pts: fBase, opacity: 0.25 }, 
          { pts: fS1, opacity: 0.15 }, 
          { pts: fS2, opacity: 0.15 }, 
          { pts: fS3, opacity: 0.15 }, 
          { pts: fS4, opacity: 0.15 }
        ];

        return faces.map((f, i) => {
          const projected = f.pts.map(pt => project(pt[0], pt[1], pt[2], r));
          const fColor = getFaceColor('pyramid', i, color);
          return (
             <polygon 
                key={i} 
                points={projected.map(p => `${p.x},${p.y}`).join(' ')} 
                fill={fColor}
                fillOpacity={f.opacity + (faceColors['pyramid']?.[i] ? 0.3 : 0)}
                stroke={fColor} 
                strokeWidth="2" 
                onClick={() => handleFaceClick('pyramid', i)}
                className="cursor-pointer hover:stroke-white transition-all"
             />
          );
        });
      }

      case 'cylinder': {
        const h = s;
        const rad = s * 0.8;
        const netWidth = rad * 2 * Math.PI;

        const sideW = rad * (1 - u) + (netWidth/2) * u;
        const capRy = rad * 0.2 * (1 - u) + rad * u;
        const topY = 300 - h - (rad * u);
        const bottomY = 300 + h + (rad * u);

        return (
          <g>
            <rect 
              x={400 - sideW} 
              y={300 - h} 
              width={2 * sideW} 
              height={2 * h} 
              fill={getFaceColor('cylinder', 0, color)} 
              fillOpacity={0.15} 
              stroke={color} 
              strokeWidth="2" 
              onClick={() => handleFaceClick('cylinder', 0)}
              className="cursor-pointer hover:stroke-white transition-all"
            />
            <ellipse 
              cx={400} 
              cy={topY} 
              rx={rad} 
              ry={capRy} 
              fill={getFaceColor('cylinder', 1, color)} 
              fillOpacity={0.2} 
              stroke={color} 
              strokeWidth="2" 
              onClick={() => handleFaceClick('cylinder', 1)}
              className="cursor-pointer hover:stroke-white transition-all"
            />
            <ellipse 
              cx={400} 
              cy={bottomY} 
              rx={rad} 
              ry={capRy} 
              fill={getFaceColor('cylinder', 2, color)} 
              fillOpacity={0.2} 
              stroke={color} 
              strokeWidth="2" 
              onClick={() => handleFaceClick('cylinder', 2)}
              className="cursor-pointer hover:stroke-white transition-all"
            />
          </g>
        );
      }

      case 'cone': {
        const h = s;
        const rad = s * 0.8;
        const L = Math.sqrt(h * h + rad * rad);
        const sectorAngle = (rad / L) * 180; 
        
        const sideW = rad * (1 - u) + (L * Math.sin((sectorAngle * Math.PI) / 180)) * u;
        const sideH = (2 * h) * (1 - u) + (L * (1 - Math.cos((sectorAngle * Math.PI) / 180))) * u;
        const capRy = rad * 0.2 * (1 - u) + rad * u;
        const bottomY = 300 + h + (rad * u);

        return (
          <g>
            {u < 0.1 ? (
              <path 
                d={`M 400,${300-h} L ${400-rad},${300+h} L ${400+rad},${300+h} Z`}
                fill={getFaceColor('cone', 0, color)} fillOpacity={0.15} stroke={color} strokeWidth="2"
                onClick={() => handleFaceClick('cone', 0)} className="cursor-pointer"
              />
            ) : (
              <path 
                d={`M 400,${300-h} 
                   L ${400 + sideW},${300 - h + sideH} 
                   A ${L} ${L} 0 0 1 ${400 - sideW},${300 - h + sideH} Z`}
                fill={getFaceColor('cone', 0, color)} 
                fillOpacity={0.15} 
                stroke={color} 
                strokeWidth="2"
                onClick={() => handleFaceClick('cone', 0)}
                className="cursor-pointer hover:stroke-white transition-all"
              />
            )}
            
            <ellipse 
              cx={400} 
              cy={bottomY} 
              rx={rad} 
              ry={capRy} 
              fill={getFaceColor('cone', 1, color)} 
              fillOpacity={0.2} 
              stroke={color} 
              strokeWidth="2"
              onClick={() => handleFaceClick('cone', 1)}
              className="cursor-pointer hover:stroke-white transition-all"
            />
          </g>
        );
      }

      case 'sphere':
        return (
          <g>
            <circle cx="400" cy="300" r={s} fill={color} fillOpacity={0.3} stroke={color} strokeWidth="2" />
            <ellipse cx="400" cy="300" rx={s} ry={s*0.3} fill="none" stroke={color} strokeWidth="1" strokeDasharray="4" />
            {u > 0.1 && (
               <g opacity={u}>
                 {Array.from({length: 8}).map((_, i) => (
                    <ellipse key={i} cx="400" cy="300" rx={s*u} ry={s} fill="none" stroke={color} strokeWidth="1" transform={`rotate(${i*22.5}, 400, 300)`} />
                 ))}
               </g>
            )}
          </g>
        );

      default:
        return <text x="400" y="300" textAnchor="middle">ამ ფიგურის დემონსტრაცია მზადდება...</text>;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 flex flex-col bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative"
    >
      {/* Selection Panel */}
      <div className="absolute top-6 left-6 z-40 bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-slate-200 flex flex-col gap-2">
        {shapesList.map(item => (
          <button 
            key={item.id}
            onClick={() => {
               setActiveShape(item.id as any);
               setUnfoldAmount(0);
            }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-xs whitespace-nowrap
              ${activeShape === item.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}
            `}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* Tool Sidebar */}
      <div className="absolute top-6 right-6 z-40 flex flex-col gap-2">
         <button 
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-3 rounded-2xl bg-white shadow-lg border border-slate-200 transition-all ${autoRotate ? 'text-sky-500 scale-110' : 'text-slate-400'}`}
         >
            <RotateCcw size={20} className={autoRotate ? 'animate-spin-slow' : ''} />
         </button>
         <button 
            onClick={() => setShowGrid(!showGrid)}
            className={`p-3 rounded-2xl bg-white shadow-lg border border-slate-200 transition-all ${showGrid ? 'text-sky-500' : 'text-slate-400'}`}
         >
            <Grid3X3 size={20} />
         </button>

         {/* Color Selection Strip */}
         <div className="mt-4 p-2 bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col gap-2">
            {colors.map(c => (
              <button 
                key={c}
                onClick={() => setActiveColor(c)}
                className={`w-8 h-8 rounded-full transition-all border-2 ${activeColor === c ? 'border-slate-900 scale-110' : 'border-transparent'}`}
                style={{ backgroundColor: c }}
              />
            ))}
         </div>
      </div>

      {/* Canvas Area */}
      <div className="relative flex-1 bg-slate-50">
        <svg viewBox="0 0 800 600" className="w-full h-full select-none cursor-move" onPointerDown={() => setAutoRotate(false)}>
           {showGrid && (
             <g stroke="#e2e8f0" strokeWidth="0.5">
               {Array.from({ length: 41 }).map((_, i) => (
                 <React.Fragment key={i}>
                   <line x1={i * 20} y1="0" x2={i * 20} y2="600" />
                   <line x1="0" y1={i * 20} x2="800" y2={i * 20} />
                 </React.Fragment>
               ))}
             </g>
           )}
           {renderShape()}
        </svg>

        {/* Scale & Unfold Panel */}
        <AnimatePresence>
          <motion.div 
            drag
            dragMomentum={false}
            initial={{ y: 50, opacity: 0 }}
            animate={{ 
              y: isMinimized ? 55 : 0, 
              opacity: 1,
              width: isMinimized ? '220px' : '360px'
            }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-xl text-white px-6 py-4 rounded-[2.5rem] shadow-2xl border border-white/10 flex flex-col items-center gap-4 z-50 cursor-default"
            style={{ touchAction: 'none' }}
          >
            {/* Header / Drag Handle */}
            <div className="flex items-center justify-between w-full cursor-grab active:cursor-grabbing pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <GripHorizontal size={16} className="text-slate-500" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">პარამეტრები</span>
              </div>
              <button 
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                title={isMinimized ? "გაშლა" : "ჩაკეცვა"}
              >
                {isMinimized ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>

            {!isMinimized && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-col w-full gap-4 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300"
              >
                {/* Scale Control */}
                <div className="flex flex-col gap-1 w-full">
                  <div className="flex items-center justify-between w-full mb-1">
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ზომა</span>
                     <span className="text-xs font-mono text-amber-400">x{scale.toFixed(1)}</span>
                  </div>
                  <div className="flex items-center gap-4 w-full">
                    <Minimize2 size={14} className="text-slate-500" />
                    <input 
                        type="range" 
                        min="0.2" max="2" step="0.1"
                        value={scale}
                        onChange={(e) => setScale(parseFloat(e.target.value))}
                        className="flex-1 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                    <Maximize2 size={14} className="text-amber-400" />
                  </div>
                </div>

                {/* Unfold Control */}
                <div className="flex flex-col gap-1 w-full border-t border-white/5 pt-3">
                  <div className="flex items-center justify-between w-full mb-1">
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ფიგურის შლილა</span>
                     <span className="text-xs font-mono text-sky-400">{Math.round(unfoldAmount * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-4 w-full">
                    <Minimize2 size={14} className="text-slate-500" />
                    <input 
                        type="range" 
                        min="0" max="1" step="0.01"
                        value={unfoldAmount}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setUnfoldAmount(val);
                          if (val > 0) setAutoRotate(false);
                        }}
                        className="flex-1 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                    <Maximize2 size={14} className="text-sky-400" />
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
