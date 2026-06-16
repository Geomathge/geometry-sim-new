import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Ruler, 
  ArrowLeftRight, 
  LayoutGrid, 
  RotateCcw, 
  X, 
  ChevronUp, 
  ChevronDown, 
  Scaling, 
  GripHorizontal, 
  Hash, 
  MousePointer2, 
  Shapes, 
  Dot, 
  Grid3X3, 
  Type, 
  Triangle, 
  Pencil, 
  Pen, 
  Eraser, 
  RectangleHorizontal, 
  Square, 
  Diamond, 
  Box, 
  Slash, 
  Maximize2, 
  Minimize2,
  Eye,
  Menu
} from 'lucide-react';

const PX_PER_CM = 40;

const getNextLabel = (count: number) => {
  return String.fromCharCode(65 + (count % 26)) + (count >= 26 ? Math.floor(count / 26) + 1 : '');
};

interface LinesToolProps {
  globalGrid: boolean;
  onToggleMenu?: () => void;
  initialMode?: 'move' | 'point' | 'horizontal' | 'vertical' | 'custom' | 'eraser' | 'parallel' | 'perpendicular' | 'segment' | 'rectangle' | 'square' | 'parallelogram' | 'rhombus' | 'trapezoid' | 'quadrilateral' | 'angle' | 'ruler' | 'text' | 'triangle';
  key?: any;
}

export default function LinesTool({ globalGrid, onToggleMenu, initialMode }: LinesToolProps) {
  const [points, setPoints] = useState<{ x: number; y: number; id: number; label?: string }[]>([]);
  const [lines, setLines] = useState<{ 
    id: number; 
    type: 'horizontal' | 'vertical' | 'custom' | 'parallel' | 'perpendicular' | 'segment'; 
    p1?: {x: number, y: number}; 
    p2?: {x: number, y: number};
    x?: number;
    y?: number;
    parentLineId?: number;
    color: string;
    showLength?: boolean;
    showLabels?: boolean;
    labels?: string[];
  }[]>([]);
  const [shapes, setShapes] = useState<{
    id: number;
    type: 'rectangle' | 'square' | 'parallelogram' | 'rhombus' | 'trapezoid' | 'quadrilateral' | 'triangle';
    p1: { x: number; y: number };
    p2: { x: number; y: number };
    p3?: { x: number; y: number };
    color: string;
    labels?: string[];
    showLabels?: boolean;
    showAngles?: boolean;
    showEqualAngles?: boolean;
    showSideTicks?: boolean;
  }[]>([]);
  const [angles, setAngles] = useState<{
    id: number;
    vertex: { x: number; y: number };
    p1: { x: number; y: number };
    p2: { x: number; y: number };
    color: string;
  }[]>([]);
  const [ruler, setRuler] = useState<{ x: number, y: number, angle: number, visible: boolean, type: 'straight' | 'triangle' }>({ x: 100, y: 100, angle: 0, visible: false, type: 'triangle' });
  const [textLabels, setTextLabels] = useState<{ x: number, y: number, text: string, id: number }[]>([]);
  const [paths, setPaths] = useState<{ points: {x: number, y: number}[], color: string, width: number, id: number }[]>([]);
  const [drawingPathId, setDrawingPathId] = useState<number | null>(null);
  const [selectedLineId, setSelectedLineId] = useState<number | null>(null);
  const [editingTextId, setEditingTextId] = useState<number | null>(null);
  const [stampText, setStampText] = useState<string | null>(null);
  const [dragTextId, setDragTextId] = useState<number | null>(null);
  const [activeMode, setActiveMode] = useState<'move' | 'point' | 'horizontal' | 'vertical' | 'custom' | 'eraser' | 'parallel' | 'perpendicular' | 'segment' | 'rectangle' | 'square' | 'parallelogram' | 'rhombus' | 'trapezoid' | 'quadrilateral' | 'angle' | 'ruler' | 'text' | 'triangle'>(initialMode || 'move');
  const [pendingTriangle, setPendingTriangle] = useState<{ p1: {x: number, y: number}, p2: {x: number, y: number} } | null>(null);
  const [activeColor, setActiveColor] = useState('#3b82f6'); 

  useEffect(() => {
    if (initialMode) setActiveMode(initialMode);
  }, [initialMode]);

  const [showGrid, setShowGrid] = useState(globalGrid);
  const [selectedShapeId, setSelectedShapeId] = useState<number | null>(null);
  const [selectedAngleId, setSelectedAngleId] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  
  useEffect(() => {
    setShowGrid(globalGrid);
  }, [globalGrid]);

  useEffect(() => {
    setPendingTriangle(null);
  }, [activeMode]);

  const [showLabels, setShowLabels] = useState(true);
  const [showLengths, setShowLengths] = useState(false);
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragVertex, setDragVertex] = useState<number | null>(null);
  const [drawingStart, setDrawingStart] = useState<{x: number, y: number} | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const getPos = (e: React.PointerEvent | PointerEvent, skipSnap: boolean = false) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (skipSnap) return { x, y };

    let snapX = x;
    let snapY = y;
    let snapped = false;

    for (const p of points) {
      if (p.id === dragId) continue;
      if (Math.hypot(x - p.x, y - p.y) < 15) {
        snapX = p.x;
        snapY = p.y;
        snapped = true;
        break;
      }
    }

    if (!snapped) {
      for (const l of lines) {
        if (l.p1 && l.id !== dragId && Math.hypot(x - l.p1.x, y - l.p1.y) < 15) {
          snapX = l.p1.x; snapY = l.p1.y; snapped = true; break;
        }
        if (l.p2 && l.id !== dragId && Math.hypot(x - l.p2.x, y - l.p2.y) < 15) {
          snapX = l.p2.x; snapY = l.p2.y; snapped = true; break;
        }
      }
    }

    if (!snapped) {
      for (let i = 0; i < lines.length; i++) {
        for (let j = i + 1; j < lines.length; j++) {
          const l1 = lines[i];
          const l2 = lines[j];
          
          const getABC = (line: any) => {
            let A, B, C;
            if (line.p1 && line.p2) {
              A = line.p2.y - line.p1.y;
              B = line.p1.x - line.p2.x;
              C = A * line.p1.x + B * line.p1.y;
            } else if (line.type === 'horizontal' || (line.type === 'custom' && line.y !== undefined)) {
              A = 0; B = 1; C = line.y;
            } else if (line.type === 'vertical' || (line.type === 'custom' && line.x !== undefined)) {
              A = 1; B = 0; C = line.x;
            } else return null;
            return { A, B, C };
          };

          const abc1 = getABC(l1);
          const abc2 = getABC(l2);
          if (!abc1 || !abc2) continue;

          const det = abc1.A * abc2.B - abc2.A * abc1.B;
          if (Math.abs(det) < 0.001) continue;

          const ix = (abc2.B * abc1.C - abc1.B * abc2.C) / det;
          const iy = (abc1.A * abc2.C - abc2.A * abc1.C) / det;

          if (Math.hypot(x - ix, y - iy) < 15) {
            const insideLine = (line: any, px: number, py: number) => {
              if (line.type === 'segment') {
                const minX = Math.min(line.p1.x, line.p2.x) - 2;
                const maxX = Math.max(line.p1.x, line.p2.x) + 2;
                const minY = Math.min(line.p1.y, line.p2.y) - 2;
                const maxY = Math.max(line.p1.y, line.p2.y) + 2;
                return px >= minX && px <= maxX && py >= minY && py <= maxY;
              }
              return true;
            };
            if (insideLine(l1, ix, iy) && insideLine(l2, ix, iy)) {
              snapX = ix; snapY = iy; snapped = true; break;
            }
          }
        }
        if (snapped) break;
      }
    }

    if (!snapped) {
      for (const s of shapes) {
        if (Math.hypot(x - s.p1.x, y - s.p1.y) < 15) {
          snapX = s.p1.x; snapY = s.p1.y; snapped = true; break;
        }
        if (Math.hypot(x - s.p2.x, y - s.p2.y) < 15) {
          snapX = s.p2.x; snapY = s.p2.y; snapped = true; break;
        }
        if (s.p3 && Math.hypot(x - s.p3.x, y - s.p3.y) < 15) {
          snapX = s.p3.x; snapY = s.p3.y; snapped = true; break;
        }
      }
    }
    
    if (snapped) return { x: snapX, y: snapY };

    if (showGrid) {
      return {
        x: Math.round(snapX / 25) * 25,
        y: Math.round(snapY / 25) * 25
      };
    }
    return { x: snapX, y: snapY };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const { x, y } = getPos(e);
    setMousePos({ x, y });

    if (activeMode === 'text') {
      const existing = textLabels.find(tl => Math.hypot(x - tl.x, y - tl.y) < 30);
      if (existing) {
        setEditingTextId(existing.id);
        return;
      }
      if (stampText) {
        setTextLabels([...textLabels, { x, y, text: stampText, id: Date.now() }]);
        return;
      }
      const newId = Date.now();
      setTextLabels([...textLabels, { x, y, text: '', id: newId }]);
      setEditingTextId(newId);
      return;
    }

    if (activeMode === 'pen' || activeMode === 'pencil') {
      const rawPos = getPos(e, true);
      const newPathId = Date.now();
      setPaths([...paths, { 
        id: newPathId, 
        points: [rawPos], 
        color: activeColor, 
        width: activeMode === 'pen' ? 4 : 1.5 
      }]);
      setDrawingPathId(newPathId);
      return;
    }

    if (activeMode === 'move') {
      const textLabel = [...textLabels].reverse().find(tl => Math.hypot(x - tl.x, y - tl.y) < 20);
      if (textLabel) {
        setDragTextId(textLabel.id);
        setDragOffset({ x: x - textLabel.x, y: y - textLabel.y });
        return;
      }
      if (ruler.visible) {
        const rad = -ruler.angle * (Math.PI / 180);
        const dx = x - ruler.x;
        const dy = y - ruler.y;
        const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const ly = dx * Math.sin(rad) + dy * Math.cos(rad);

        let hit = false;
        if (ruler.type === 'triangle') {
          hit = lx >= 0 && ly >= 0 && (lx + ly) <= 250;
        } else {
          hit = lx >= 0 && lx <= 400 && ly >= -20 && ly <= 20;
        }

        if (hit) {
          setDragId(-2);
          setDragOffset({ x: x - ruler.x, y: y - ruler.y });
          return;
        }
      }

      const angleId = [...angles].reverse().find(a => Math.hypot(x - a.vertex.x, y - a.vertex.y) < 15)?.id;
      if (angleId) {
        setSelectedAngleId(angleId);
        setSelectedShapeId(null);
        setDragId(angleId);
        const a = angles.find(ang => ang.id === angleId)!;
        setDragOffset({ x: x - a.vertex.x, y: y - a.vertex.y });
        return;
      }

      const shape = [...shapes].reverse().find(s => {
        const bounds = {
          minX: Math.min(s.p1.x, s.p2.x) - 10,
          maxX: Math.max(s.p1.x, s.p2.x) + 10,
          maxY: Math.max(s.p1.y, s.p2.y) + 10,
          minY: Math.min(s.p1.y, s.p2.y) - 10
        };
        return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY;
      });
      
      if (shape) {
        setSelectedShapeId(shape.id);
        setSelectedAngleId(null);
        setDragId(shape.id);
        setDragOffset({ x: x - shape.p1.x, y: y - shape.p1.y });
        return;
      }

      const lineOn = [...lines].reverse().find(l => {
        if (!l.p1 || !l.p2) return false;
        const dist = Math.abs((l.p2.y - l.p1.y) * x - (l.p2.x - l.p1.x) * y + l.p2.x * l.p1.y - l.p2.y * l.p1.x) / Math.hypot(l.p2.y - l.p1.y, l.p2.x - l.p1.x);
        return dist < 12;
      });

      if (lineOn) {
        setDragId(lineOn.id);
        setSelectedLineId(lineOn.id);
        setSelectedShapeId(null);
        setSelectedAngleId(null);
        if (lineOn.p1) {
          setDragOffset({ x: x - lineOn.p1.x, y: y - lineOn.p1.y });
        }
        return;
      }

      setSelectedShapeId(null);
      setSelectedAngleId(null);
      setSelectedLineId(null);
    }

    if (activeMode === 'ruler') {
      setRuler({ ...ruler, x, y, visible: true });
    } else if (activeMode === 'point') {
      const newPoint = { x, y, id: Date.now(), label: getNextLabel(points.length) };
      setPoints([...points, newPoint]);
    } else if (activeMode === 'angle') {
      setDrawingStart({ x, y });
    } else if (activeMode === 'triangle') {
      if (pendingTriangle) {
        setDrawingStart(pendingTriangle.p2);
      } else {
        setDrawingStart({ x, y });
      }
    } else if (['custom', 'segment', 'horizontal', 'vertical'].includes(activeMode)) {
      if (drawingStart) {
        if (Math.hypot(x - drawingStart.x, y - drawingStart.y) < 5) {
          setDrawingStart(null);
        } else {
          const finalX = activeMode === 'vertical' ? drawingStart.x : x;
          const finalY = activeMode === 'horizontal' ? drawingStart.y : y;
          
          setLines([...lines, { 
            id: Date.now(), 
            type: activeMode as any, 
            p1: drawingStart, 
            p2: { x: finalX, y: finalY }, 
            color: activeColor 
          }]);
          
          if (activeMode === 'segment') {
            const newPoints = [...points];
            let added = false;
            if (!points.some(p => Math.hypot(p.x - drawingStart.x, p.y - drawingStart.y) < 5)) {
              newPoints.push({ x: drawingStart.x, y: drawingStart.y, id: Date.now() + 1, label: getNextLabel(newPoints.length) });
              added = true;
            }
            if (!points.some(p => Math.hypot(p.x - finalX, p.y - finalY) < 5)) {
              newPoints.push({ x: finalX, y: finalY, id: Date.now() + 2, label: getNextLabel(newPoints.length) });
              added = true;
            }
            if (added) setPoints(newPoints);
          }
          setDrawingStart(null);
        }
      } else {
        setDrawingStart({ x, y });
      }
    } else if (['rectangle', 'square', 'parallelogram', 'rhombus', 'trapezoid', 'quadrilateral', 'triangle', 'angle'].includes(activeMode)) {
      const clickedPoint = points.find(p => Math.hypot(p.x - x, p.y - y) < 15);
      if (clickedPoint && stampText) {
        setPoints(prev => prev.map(p => p.id === clickedPoint.id ? { ...p, label: stampText } : p));
        setStampText(null);
        return;
      }
      setDrawingStart({ x, y });
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const { x: curX, y: curY } = getPos(e);
    setMousePos({ x: curX, y: curY });

    if (drawingPathId !== null) {
      const p = getPos(e, true);
      setPaths(prev => prev.map(path => 
        path.id === drawingPathId ? { ...path, points: [...path.points, p] } : path
      ));
      return;
    }

    if (dragTextId !== null) {
      setTextLabels(textLabels.map(tl => tl.id === dragTextId ? { ...tl, x: curX - dragOffset!.x, y: curY - dragOffset!.y } : tl));
      return;
    }

    if (dragId !== null) {
      if (activeMode === 'move' && dragOffset) {
        if (dragId === -2) {
          setRuler(prev => ({ ...prev, x: curX - dragOffset.x, y: curY - dragOffset.y }));
        } else if (dragId === -3) {
          const newAngle = Math.atan2(curY - ruler.y, curX - ruler.x) * (180 / Math.PI);
          setRuler(prev => ({ ...prev, angle: newAngle }));
        } else {
          let found = false;
          setShapes(prev => prev.map(s => {
            if (s.id === dragId) {
              const dx = curX - (s.p1.x + dragOffset.x);
              const dy = curY - (s.p1.y + dragOffset.y);
              found = true;
              return {
                ...s,
                p1: { x: s.p1.x + dx, y: s.p1.y + dy },
                p2: { x: s.p2.x + dx, y: s.p2.y + dy }
              };
            }
            return s;
          }));

          if (!found) {
            setLines(prev => prev.map(l => {
              if (l.id === dragId) {
                if (dragVertex && l.p1 && l.p2) {
                   if (dragVertex === 1) return { ...l, p1: { x: curX - dragOffset.x, y: curY - dragOffset.y } };
                   if (dragVertex === 2) return { ...l, p2: { x: curX - dragOffset.x, y: curY - dragOffset.y } };
                }
                if (l.p1 && l.p2) {
                   const dx = curX - (l.p1.x + dragOffset.x);
                   const dy = curY - (l.p1.y + dragOffset.y);
                   return { ...l, p1: { x: l.p1.x + dx, y: l.p1.y + dy }, p2: { x: l.p2.x + dx, y: l.p2.y + dy } };
                } else if (l.x !== undefined) {
                   return { ...l, x: curX - dragOffset.x };
                } else if (l.y !== undefined) {
                   return { ...l, y: curY - dragOffset.y };
                }
              }
              return l;
            }));

            setAngles(prev => prev.map(a => {
              if (a.id === dragId) {
                if (dragVertex !== null) {
                  const x = curX - dragOffset.x;
                  const y = curY - dragOffset.y;
                  if (dragVertex === 0) {
                    const dx = x - a.vertex.x;
                    const dy = y - a.vertex.y;
                    return { 
                      ...a, 
                      vertex: { x, y }, 
                      p1: { x: a.p1.x + dx, y: a.p1.y + dy },
                      p2: { x: a.p2.x + dx, y: a.p2.y + dy }
                    };
                  }
                  
                  const angle = Math.atan2(y - a.vertex.y, x - a.vertex.x);
                  const length = 80;
                  const nx = a.vertex.x + Math.cos(angle) * length;
                  const ny = a.vertex.y + Math.sin(angle) * length;
                  
                  if (dragVertex === 1) return { ...a, p1: { x: nx, y: ny } };
                  if (dragVertex === 2) return { ...a, p2: { x: nx, y: ny } };
                }
                const dx = curX - (a.vertex.x + dragOffset.x);
                const dy = curY - (a.vertex.y + dragOffset.y);
                return {
                  ...a,
                  vertex: { x: a.vertex.x + dx, y: a.vertex.y + dy },
                  p1: { x: a.p1.x + dx, y: a.p1.y + dy },
                  p2: { x: a.p2.x + dx, y: a.p2.y + dy }
                };
              }
              return a;
            }));
          }
        }
      } else if (dragOffset) {
        setPoints(points.map(p => p.id === dragId ? { ...p, x: curX - dragOffset.x, y: curY - dragOffset.y } : p));
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setDrawingPathId(null);
    if (drawingStart && ['rectangle', 'square', 'parallelogram', 'rhombus', 'trapezoid', 'quadrilateral', 'triangle', 'angle'].includes(activeMode)) {
      let { x, y } = getPos(e);

      if (Math.hypot(x - drawingStart.x, y - drawingStart.y) < 5 && activeMode === 'angle') {
        const length = 80;
        setAngles([...angles, {
          id: Date.now(),
          vertex: drawingStart,
          p1: { x: drawingStart.x + length, y: drawingStart.y },
          p2: { x: drawingStart.x, y: drawingStart.y - length },
          color: activeColor
        }]);
        setDrawingStart(null);
        return;
      }

      if (Math.hypot(x - drawingStart.x, y - drawingStart.y) > 5) {
        if (activeMode === 'angle') {
          const length = 80;
          const ray1 = { x: drawingStart.x + length, y: drawingStart.y };
          
          const angleVal = Math.atan2(y - drawingStart.y, x - drawingStart.x);
          const p2 = {
            x: drawingStart.x + Math.cos(angleVal) * length,
            y: drawingStart.y + Math.sin(angleVal) * length
          };

          setAngles([...angles, {
            id: Date.now(),
            vertex: drawingStart,
            p1: ray1,
            p2: p2,
            color: activeColor
          }]);
        } else if (activeMode === 'triangle') {
          if (!pendingTriangle) {
            setPendingTriangle({ p1: drawingStart, p2: { x, y } });
          } else {
            setShapes([...shapes, {
              id: Date.now(),
              type: 'triangle',
              p1: pendingTriangle.p1,
              p2: pendingTriangle.p2,
              p3: { x, y },
              color: activeColor,
              labels: ['A', 'B', 'C'],
              showLabels: true,
              showAngles: false,
              showEqualAngles: false,
              showSideTicks: false
            }]);
            setPendingTriangle(null);
          }
        } else if (activeMode === 'horizontal' || activeMode === 'vertical') {
          // Handled in pointerDown
        } else {
          setShapes([...shapes, {
            id: Date.now(),
            type: activeMode as any,
            p1: drawingStart,
            p2: { x, y },
            color: activeColor,
            labels: activeMode === 'parallelogram' || activeMode === 'rhombus' ? ['B', 'A', 'D', 'C'] : ['A', 'B', 'C', 'D'],
            showLabels: true,
            showAngles: false,
            showEqualAngles: false,
            showSideTicks: false
          }]);
          setSelectedShapeId(Date.now());
        }
      }
      setDrawingStart(null);
    }
    setDragId(null);
    setDragVertex(null);
    setDragOffset(null);
    setDragTextId(null);
  };

  const handlePointDragStart = (e: React.PointerEvent, id: number) => {
    if (activeMode !== 'move') return;
    e.stopPropagation();
    const p = points.find(pt => pt.id === id);
    if (p) {
      const { x, y } = getPos(e);
      setDragOffset({ x: x - p.x, y: y - p.y });
      setDragId(id);
    }
  };

  const clear = () => {
    setPoints([]);
    setLines([]);
    setShapes([]);
    setAngles([]);
    setTextLabels([]);
    setPaths([]);
    setRuler({ ...ruler, visible: false });
  };

  const colors = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#a21caf'];

  const mainCategories = [
    {
      name: 'ხაზები',
      tools: [
        { id: 'point', label: 'წერტილი', icon: <Dot size={20} /> },
        { id: 'segment', label: 'მონაკვეთი', icon: <Slash size={16} /> },
        { id: 'custom', label: 'წრფე', icon: <ArrowLeftRight size={16} /> },
        { id: 'horizontal', label: 'ჰორიზ.', icon: <ArrowLeftRight className="rotate-0" size={16} /> },
        { id: 'vertical', label: 'ვერტ.', icon: <ArrowLeftRight className="rotate-90" size={16} /> },
        { id: 'angle', label: 'კუთხე', icon: <RotateCcw size={16} /> },
      ]
    },
    {
      name: 'ფიგურები',
      tools: [
        { id: 'triangle', label: 'სამკუთხედი', icon: <Triangle size={16} /> },
        { id: 'rectangle', label: 'მართკუთხ.', icon: <RectangleHorizontal size={16} /> },
        { id: 'square', label: 'კვადრატი', icon: <Square size={16} /> },
        { id: 'rhombus', label: 'რომბი', icon: <Diamond size={16} /> },
        { id: 'parallelogram', label: 'პარალელო.', icon: <Box className="skew-x-12" size={16} /> },
        { id: 'trapezoid', label: 'ტრაპეცია', icon: <Shapes size={16} /> },
        { id: 'quadrilateral', label: 'ოთხკუთხ.', icon: <Square size={16} className="skew-y-6" /> },
      ]
    }
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 animate-in fade-in duration-700 bg-white">
      {/* Fixed Top Tool Panel - Two Rows */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-md flex flex-col min-w-max">
        
        {/* Row 1: Main Drawing Tools */}
        <div className="px-6 py-3 flex items-center gap-6 border-b border-slate-50 overflow-x-auto no-scrollbar">
          <button 
            onClick={onToggleMenu}
            className="p-3 bg-slate-900 text-white rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all shrink-0"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-6">
            {mainCategories.map(cat => (
              <div key={cat.name} className="flex flex-col gap-1 pr-6 border-r border-slate-100 last:border-0 last:pr-0">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">{cat.name}</span>
                <div className="flex gap-1.5">
                  {cat.tools.map(tool => (
                    <button
                      key={tool.id}
                      onClick={() => {
                        setActiveMode(tool.id as any);
                        if (tool.id !== 'text') setStampText(null);
                      }}
                      className={`flex flex-col items-center justify-center w-14 h-14 rounded-xl transition-all border shrink-0 gap-1 ${activeMode === tool.id ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-100 scale-105 z-10' : 'bg-white text-slate-500 border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30'}`}
                    >
                      <div className={`${activeMode === tool.id ? 'text-white' : 'text-indigo-500'}`}>{React.cloneElement(tool.icon, { size: 18 })}</div>
                      <span className="text-[8px] font-black uppercase tracking-tighter text-center leading-none">{tool.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Options */}
        <div className="px-6 py-2 flex items-center gap-6 bg-slate-50/50 overflow-x-auto no-scrollbar border-t border-slate-100 min-h-[100px]">
          
          <button 
            onClick={() => setShowGrid(!showGrid)} 
            className={`p-3 rounded-2xl transition-all border shrink-0 h-16 w-16 flex items-center justify-center ${showGrid ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl' : 'bg-white border-slate-200 text-slate-400 hover:bg-white hover:border-slate-300'}`} 
            title="ბადე"
          >
            <Grid3X3 size={24} />
          </button>

          <div className="flex flex-col gap-2 shrink-0 pr-6 border-r border-slate-200">
             <div className="flex items-center gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto max-w-[180px] no-scrollbar">
                {colors.map(c => (
                  <button
                    key={c}
                    onClick={() => setActiveColor(c)}
                    className={`w-6 h-6 rounded-full transition-all border-2 shrink-0 ${activeColor === c ? 'scale-110 border-white ring-2 ring-indigo-500 shadow-md' : 'border-transparent hover:scale-105'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
             </div>
             
             <div className="flex items-center gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto max-w-[400px] no-scrollbar">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter italic shrink-0 mr-1">ასოები:</span>
                {[
                  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P',
                  'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p'
                ].map(letter => (
                  <button 
                    key={letter}
                    onClick={() => {
                      setStampText(letter);
                      setActiveMode('text');
                    }}
                    className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center font-serif italic text-xs transition-all border ${stampText === letter && activeMode === 'text' ? 'bg-indigo-600 text-white border-indigo-500 shadow-md scale-105 z-10' : 'bg-white text-slate-500 border-slate-200 hover:bg-white hover:border-slate-300'}`}
                  >
                    {letter}
                  </button>
                ))}
             </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 h-full overflow-x-auto no-scrollbar py-2">
            <button 
              onClick={() => {
                setActiveMode('move');
                setStampText(null);
                setEditingTextId(null);
                setSelectedLineId(null);
              }} 
              className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all border shrink-0 min-w-[60px] h-16 ${activeMode === 'move' ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/30'}`}
            >
              <MousePointer2 size={20} />
              <span className="text-[8px] font-black uppercase tracking-tighter mt-1">არჩევა</span>
            </button>

            <div className="flex flex-col gap-1">
               <button 
                onClick={() => setShowLabels(!showLabels)} 
                className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all border shrink-0 min-w-[50px] ${showLabels ? 'bg-slate-700 border-slate-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:bg-white'}`} 
               >
                  <div className="flex items-center gap-0.5">
                     <Type size={14} />
                     <span className={showLabels ? 'text-indigo-400' : 'text-slate-400'}>•</span>
                  </div>
                  <span className="text-[7px] font-black uppercase tracking-tighter">ასოები</span>
               </button>
            </div>

            <button 
              onClick={() => {
                 setShowLengths(!showLengths);
              }} 
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all border shrink-0 min-w-[50px] ${showLengths ? 'bg-slate-700 border-slate-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:bg-white'}`} 
            >
               <Scaling size={16} />
               <span className="text-[7px] font-black uppercase tracking-tighter">პანელი</span>
            </button>

            <button 
              onClick={() => {
                setActiveMode('text');
                setStampText(null);
                setEditingTextId(null);
              }} 
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all border shrink-0 min-w-[50px] ${activeMode === 'text' && !stampText ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' : 'bg-white text-slate-400 border-slate-200 hover:bg-white'}`} 
            >
               <div className="relative">
                  <Type size={18} />
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-indigo-500 rounded-full border border-white" />
               </div>
               <span className="text-[7px] font-black uppercase tracking-tighter mt-0.5">ტექსტი</span>
            </button>

            <div className="flex flex-col items-center gap-1 border-r border-slate-200 pr-4">
              <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 shadow-sm">
                <button 
                  onClick={() => {
                    setActiveMode('ruler');
                    setRuler(prev => ({ ...prev, visible: true, type: 'triangle' }));
                    setStampText(null);
                    setEditingTextId(null);
                  }} 
                  className={`p-2 rounded-lg transition-all border ${ruler.visible && ruler.type === 'triangle' && activeMode === 'ruler' ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'}`}
                  title="მართკუთხა სახაზავი"
                >
                  <Triangle size={18} />
                </button>
                <button 
                  onClick={() => {
                    setActiveMode('ruler');
                    setRuler(prev => ({ ...prev, visible: true, type: 'straight' }));
                    setStampText(null);
                    setEditingTextId(null);
                  }} 
                  className={`p-2 rounded-lg transition-all border ${ruler.visible && ruler.type === 'straight' && activeMode === 'ruler' ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'}`}
                  title="სახაზავი"
                >
                  <Ruler size={18} />
                </button>
                {ruler.visible && (
                  <button 
                    onClick={() => setRuler(prev => ({ ...prev, visible: false }))}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <span className="text-[7px] font-black uppercase tracking-tighter text-slate-400">სახაზავი</span>
            </div>

            <div className="w-px h-10 bg-slate-200 mx-2" />
            
            <button 
              onClick={() => {
                setActiveMode('pen');
                setStampText(null);
                setEditingTextId(null);
              }} 
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all border shrink-0 min-w-[50px] ${activeMode === 'pen' ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' : 'bg-white text-slate-400 border-slate-200 hover:bg-white'}`} 
            >
               <Pen size={18} />
               <span className="text-[7px] font-black uppercase tracking-tighter mt-0.5">პასტა</span>
            </button>

            <button 
              onClick={() => {
                setActiveMode('pencil');
                setStampText(null);
                setEditingTextId(null);
              }} 
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all border shrink-0 min-w-[50px] ${activeMode === 'pencil' ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' : 'bg-white text-slate-400 border-slate-200 hover:bg-white'}`} 
            >
               <Pencil size={18} />
               <span className="text-[7px] font-black uppercase tracking-tighter mt-0.5">ფანქარი</span>
            </button>

            <div className="w-px h-10 bg-slate-200 mx-2" />

            <button 
              onClick={() => {
                setActiveMode('eraser');
                setStampText(null);
                setEditingTextId(null);
              }} 
              className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all border shrink-0 min-w-[60px] h-16 ${activeMode === 'eraser' ? 'bg-red-500 border-red-400 text-white shadow-xl' : 'bg-white text-slate-500 border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-500'}`}
            >
              <Eraser size={20} />
              <span className="text-[8px] font-black uppercase tracking-tighter mt-1">წაშლა</span>
            </button>

            <button 
              onClick={clear} 
              className="flex flex-col items-center justify-center p-3 h-16 bg-red-50 text-red-500 rounded-2xl border border-red-100 hover:bg-red-100 transition-all shadow-sm shrink-0 min-w-[60px]"
            >
               <RotateCcw size={20} />
               <span className="text-[8px] font-black uppercase tracking-tighter mt-1">გასუფთავება</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 relative flex flex-col min-h-0">
        <div className="flex-1 overflow-auto bg-slate-100 no-scrollbar relative p-8">
          <div className="relative min-h-[1500px] min-w-[2000px] bg-white shadow-2xl rounded-sm border border-slate-200">
            <svg 
              ref={svgRef}
              className="w-full h-full touch-none cursor-crosshair min-h-[1500px]"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
            >
          <defs>
            <pattern id="linesGrid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#334155" strokeWidth="0.5" opacity="0.4" />
            </pattern>
            {colors.map(c => (
              <React.Fragment key={c}>
                <marker id={`arrow-${c.replace('#', '')}`} viewBox="0 0 20 20" refX="18" refY="10" markerWidth="8" markerHeight="8" orient="auto">
                  <path d="M 4 4 L 18 10 L 4 16 Z" fill={c} />
                </marker>
                <marker id={`arrow-start-${c.replace('#', '')}`} viewBox="0 0 20 20" refX="2" refY="10" markerWidth="8" markerHeight="8" orient="auto">
                  <path d="M 16 4 L 2 10 L 16 16 Z" fill={c} />
                </marker>
              </React.Fragment>
            ))}
          </defs>

          {showGrid && (
            <rect width="100%" height="100%" fill="url(#linesGrid)" />
          )}

          {/* Render Paths */}
          {paths.map(path => (
            <path
              key={path.id}
              d={`M ${path.points[0].x} ${path.points[0].y} ${path.points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')}`}
              fill="none"
              stroke={path.color}
              strokeWidth={path.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="cursor-pointer hover:opacity-70 transition-opacity"
              onClick={(e) => {
                if (activeMode === 'eraser') {
                   e.stopPropagation();
                   setPaths(paths.filter(p => p.id !== path.id));
                }
              }}
            />
          ))}

          {/* Render Lines */}
          {lines.map(line => {
            let x1 = 0, y1 = 0, x2 = 0, y2 = 0;

            if (line.p1 && line.p2) {
              x1 = line.p1.x; y1 = line.p1.y;
              x2 = line.p2.x; y2 = line.p2.y;
            } else if (line.type === 'horizontal') {
              y1 = y2 = line.y!;
              x1 = (line.x || 400) - 5000;
              x2 = (line.x || 400) + 5000;
            } else if (line.type === 'vertical') {
              x1 = x2 = line.x!;
              y1 = (line.y || 300) - 5000;
              y2 = (line.y || 300) + 5000;
            }

            return (
              <g key={line.id} onClick={(e) => {
                if (activeMode === 'eraser') {
                  e.stopPropagation();
                  setLines(lines.filter(l => l.id !== line.id));
                }
              }}>
                <line 
                  x1={x1} y1={y1} x2={x2} y2={y2} 
                  stroke={line.color} strokeWidth="3" 
                  markerStart={line.type !== 'segment' ? `url(#arrow-start-${line.color.replace('#', '')})` : undefined}
                  markerEnd={line.type !== 'segment' ? `url(#arrow-${line.color.replace('#', '')})` : undefined}
                  className="cursor-pointer hover:stroke-blue-400 transition-all"
                />
                {(activeMode === 'move') && line.p1 && line.p2 && (
                   <>
                     <circle 
                        cx={line.p1.x} cy={line.p1.y} r={line.type === 'segment' ? "5" : "12"} fill={line.type === 'segment' ? "#1e293b" : "transparent"} stroke="none" strokeWidth="0" className="cursor-nwse-resize"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          const { x, y } = getPos(e);
                          setDragId(line.id);
                          setDragVertex(1);
                          setDragOffset({ x: x - line.p1!.x, y: y - line.p1!.y });
                        }}
                      />
                      <circle 
                        cx={line.p2.x} cy={line.p2.y} r={line.type === 'segment' ? "5" : "12"} fill={line.type === 'segment' ? "#1e293b" : "transparent"} stroke="none" strokeWidth="0" className="cursor-nwse-resize"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          const { x, y } = getPos(e);
                          setDragId(line.id);
                          setDragVertex(2);
                          setDragOffset({ x: x - line.p2!.x, y: y - line.p2!.y });
                        }}
                      />
                   </>
                )}
                {(showLengths || line.showLength) && line.p1 && line.p2 && (() => {
                  const dx = line.p2.x - line.p1.x;
                  const dy = line.p2.y - line.p1.y;
                  const len = Math.hypot(dx, dy) || 1;
                  const off = 20;
                  const lx = (line.p1.x + line.p2.x) / 2 + (-dy / len) * off;
                  const ly = (line.p1.y + line.p2.y) / 2 + (dx / len) * off;
                  return (
                    <text 
                      x={lx} y={ly} textAnchor="middle" alignmentBaseline="middle"
                      className="text-[10px] font-black fill-slate-500 select-none pointer-events-none"
                    >
                      {Math.round(len / PX_PER_CM * 10) / 10} სმ
                    </text>
                  );
                })()}
                {(showLabels || line.showLabels) && line.p1 && line.p2 && line.labels && (() => {
                  return line.labels.map((lbl, idx) => {
                     if (!lbl) return null;
                     const p = idx === 0 ? line.p1! : line.p2!;
                     const vdx = p.x - (line.p1!.x + line.p2!.x)/2;
                     const vdy = p.y - (line.p1!.y + line.p2!.y)/2;
                     const vdist = Math.hypot(vdx, vdy) || 1;
                     const lx = p.x + (vdx / vdist) * 20;
                     const ly = p.y + (vdy / vdist) * 20;
                     return (
                        <text 
                          key={idx} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle"
                          className="text-[14px] font-bold italic fill-slate-800 drop-shadow-[0_1px_1px_rgba(255,255,255,1)] pointer-events-none select-none"
                        >
                          {lbl}
                        </text>
                     );
                  });
                })()}
              </g>
            );
          })}

          {/* Render Angles */}
          {angles.map(a => (
            <g key={a.id} 
              onPointerDown={(e) => {
                if (activeMode === 'move') {
                  e.stopPropagation();
                  setDragId(a.id);
                  setDragVertex(null);
                  setDragOffset({ x: mousePos.x - a.vertex.x, y: mousePos.y - a.vertex.y });
                }
              }}
              onClick={(e) => { if(activeMode === 'eraser') { e.stopPropagation(); setAngles(angles.filter(ang => ang.id !== a.id)); } }}
            >
              <path 
                d={`M ${a.p1.x} ${a.p1.y} L ${a.vertex.x} ${a.vertex.y} L ${a.p2.x} ${a.p2.y}`}
                fill="none" stroke={a.color} strokeWidth="2"
                markerStart={`url(#arrow-start-${a.color.replace('#', '')})`}
                markerEnd={`url(#arrow-${a.color.replace('#', '')})`}
              />
              <circle 
                cx={a.vertex.x} cy={a.vertex.y} r="5" fill={a.color} className="cursor-move"
                onPointerDown={(e) => {
                  if (activeMode === 'move') {
                    e.stopPropagation();
                    setDragId(a.id);
                    setDragVertex(0);
                    setDragOffset({ x: mousePos.x - a.vertex.x, y: mousePos.y - a.vertex.y });
                  }
                }}
              />
              <circle 
                cx={a.p1.x} cy={a.p1.y} r="4" fill="white" stroke={a.color} className="cursor-move"
                onPointerDown={(e) => {
                  if (activeMode === 'move') {
                    e.stopPropagation();
                    setDragId(a.id);
                    setDragVertex(1);
                    setDragOffset({ x: mousePos.x - a.p1.x, y: mousePos.y - a.p1.y });
                  }
                }}
              />
              <circle 
                cx={a.p2.x} cy={a.p2.y} r="4" fill="white" stroke={a.color} className="cursor-move"
                onPointerDown={(e) => {
                  if (activeMode === 'move') {
                    e.stopPropagation();
                    setDragId(a.id);
                    setDragVertex(2);
                    setDragOffset({ x: mousePos.x - a.p2.x, y: mousePos.y - a.p2.y });
                  }
                }}
              />
            </g>
          ))}

          {/* Render Ruler */}
          {ruler.visible && (
            <g 
              transform={`translate(${ruler.x}, ${ruler.y}) rotate(${ruler.angle})`}
              className="cursor-move opacity-90 hover:opacity-100"
              onPointerDown={(e) => {
                e.stopPropagation();
                setDragId(-2);
                const { x, y } = getPos(e);
                setDragOffset({ x: x - ruler.x, y: y - ruler.y });
              }}
            >
              {ruler.type === 'triangle' ? (
                <>
                  <polygon points="0,0 250,0 0,250" fill="white" stroke="#94a3b8" strokeWidth="1" className="shadow-xl" />
                  <polygon points="40,40 180,40 40,180" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />
                  {Array.from({ length: 21 }).map((_, i) => (
                    <g key={i}>
                      <line x1={i * 12} y1="0" x2={i * 12} y2={i % 5 === 0 ? 12 : 6} stroke="#64748b" strokeWidth="1" />
                      <line x1="0" y1={i * 12} x2={i % 5 === 0 ? 12 : 6} y2={i * 12} stroke="#64748b" strokeWidth="1" />
                    </g>
                  ))}
                </>
              ) : (
                <>
                  <rect x="0" y="-20" width="400" height="40" fill="white" stroke="#94a3b8" strokeWidth="1" rx="4" className="shadow-xl" />
                  {Array.from({ length: 41 }).map((_, i) => (
                    <g key={i}>
                      <line x1={i * 10} y1="-20" x2={i * 10} y2={i % 5 === 0 ? -8 : -14} stroke="#64748b" strokeWidth="1" />
                      <line x1={i * 10} y1="20" x2={i * 10} y2={i % 5 === 0 ? 8 : 14} stroke="#64748b" strokeWidth="1" />
                      {i % 5 === 0 && i > 0 && i < 40 && (
                        <text x={i * 10} y="4" textAnchor="middle" className="text-[8px] fill-slate-400 font-bold select-none">{i/5}</text>
                      )}
                    </g>
                  ))}
                </>
              )}
              <circle 
                cx={ruler.type === 'triangle' ? 240 : 390} cy="0" r="12" fill="#f59e0b" className="cursor-alias shadow-md"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDragId(-3);
                }}
              />
              <circle cx="0" cy="0" r="4" fill="#64748b" />
            </g>
          )}

          {/* Render Shapes */}
          {shapes.map(shape => {
            const { p1, p2, type, color, id, labels = [], showLabels: sLabels, showAngles, showEqualAngles, showSideTicks } = shape;
            const x = Math.min(p1.x, p2.x);
            const y = Math.min(p1.y, p2.y);
            const w = Math.abs(p2.x - p1.x);
            const h = Math.abs(p2.y - p1.y);
            if (w < 5 || h < 5) return null;

            let vertices: {x: number, y: number}[] = [];
            if (type === 'rectangle' || type === 'square') {
               const w2 = p2.x - p1.x;
               const h2 = p2.y - p1.y;
               const side = type === 'square' ? Math.max(Math.abs(w2), Math.abs(h2)) : 0;
               const finalW = (side || Math.abs(w2)) * Math.sign(w2 || 1);
               const finalH = (side || Math.abs(h2)) * Math.sign(h2 || 1);
               vertices = [
                 p1, {x: p1.x + finalW, y: p1.y}, {x: p1.x + finalW, y: p1.y + finalH}, {x: p1.x, y: p1.y + finalH}
               ];
            } else if (type === 'parallelogram') {
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const offset = dx * 0.3;
                vertices = [
                  p1, 
                  {x: p1.x + dx, y: p1.y}, 
                  {x: p1.x + dx - offset, y: p1.y + dy}, 
                  {x: p1.x - offset, y: p1.y + dy}
                ];
            } else if (type === 'rhombus') {
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                vertices = [
                  p1,
                  {x: p1.x + dx, y: p1.y + dy/2},
                  {x: p1.x, y: p1.y + dy},
                  {x: p1.x - dx, y: p1.y + dy/2}
                ];
            } else if (type === 'trapezoid') {
                const w2 = p2.x - p1.x;
                const h2 = p2.y - p1.y;
                const topOffset = Math.abs(w2) * 0.2;
                vertices = [
                  {x: p1.x + topOffset, y: p1.y},
                  {x: p1.x + w2 - topOffset, y: p1.y},
                  {x: p1.x + w2, y: p1.y + h2},
                  {x: p1.x, y: p1.y + h2}
                ];
            } else if (type === 'triangle') {
               if (shape.p3) {
                 vertices = [p1, p2, shape.p3];
               } else {
                 vertices = [
                  {x: p1.x + (p2.x - p1.x)/2, y: p1.y}, 
                  {x: p2.x, y: p2.y}, 
                  {x: p1.x, y: p2.y}
                 ];
               }
            } else if (type === 'quadrilateral') {
               vertices = [p1, {x: p2.x, y: p1.y}, p2, {x: p1.x, y: p2.y}];
            }

            const pts = vertices.map(v => `${v.x},${v.y}`).join(' ');

            return (
              <g key={id}>
                <polygon 
                  points={pts} 
                  fill={selectedShapeId === id ? `${color}40` : `${color}20`}
                  stroke={color} 
                  strokeWidth={selectedShapeId === id ? "4" : "2.5"} 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (activeMode === 'eraser') {
                      setShapes(shapes.filter(s => s.id !== id));
                      if (selectedShapeId === id) setSelectedShapeId(null);
                    } else {
                      setSelectedShapeId(id);
                      setSelectedAngleId(null);
                    }
                  }}
                  className="cursor-pointer transition-all"
                />
                
                {showAngles && (type === 'rectangle' || type === 'square') && (
                  vertices.map((v, i) => {
                    const size = 12;
                    const next = vertices[(i+1)%vertices.length];
                    const prev = vertices[(i+vertices.length-1)%vertices.length];
                    
                    const dx1 = next.x - v.x;
                    const dy1 = next.y - v.y;
                    const len1 = Math.hypot(dx1, dy1) || 1;
                    const ux1 = dx1 / len1;
                    const uy1 = dy1 / len1;

                    const dx2 = prev.x - v.x;
                    const dy2 = prev.y - v.y;
                    const len2 = Math.hypot(dx2, dy2) || 1;
                    const ux2 = dx2 / len2;
                    const uy2 = dy2 / len2;
                    
                    return (
                      <path 
                        key={`ang-${i}`}
                        d={`M ${v.x + ux1*size} ${v.y + uy1*size} L ${v.x + (ux1+ux2)*size} ${v.y + (uy1+uy2)*size} L ${v.x + ux2*size} ${v.y + uy2*size}`}
                        fill="none"
                        stroke={color}
                        strokeWidth="2"
                        opacity="0.8"
                      />
                    );
                  })
                )}

                {showEqualAngles && vertices.map((v, i) => {
                  const next = vertices[(i+1)%vertices.length];
                  const prev = vertices[(i+vertices.length-1)%vertices.length];
                  
                  const a1 = Math.atan2(next.y - v.y, next.x - v.x);
                  const a2 = Math.atan2(prev.y - v.y, prev.x - v.x);
                  
                  const radius = 20;
                  const arcMarks = (type === 'parallelogram' || type === 'rhombus') 
                    ? (i % 2 === 0 ? 1 : 2) 
                    : 1;

                  return (
                    <g key={`arc-${i}`} stroke={color} fill="none" strokeWidth="1.5">
                      {Array.from({ length: arcMarks }).map((_, m) => {
                        const r = radius + m * 5;
                        const x1 = v.x + Math.cos(a1) * r;
                        const y1 = v.y + Math.sin(a1) * r;
                        const x2 = v.x + Math.cos(a2) * r;
                        const y2 = v.y + Math.sin(a2) * r;
                        
                        let diff = a2 - a1;
                        while(diff < 0) diff += Math.PI * 2;
                        const largeArc = diff > Math.PI ? 1 : 0;

                        return (
                          <path 
                            key={`mark-${m}`}
                            d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`}
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {showSideTicks && vertices.map((v, i) => {
                  const next = vertices[(i+1)%vertices.length];
                  const mx = (v.x + next.x) / 2;
                  const my = (v.y + next.y) / 2;
                  
                  const dx = next.x - v.x;
                  const dy = next.y - v.y;
                  const dLen = Math.hypot(dx, dy) || 1;
                  const ux = dx / dLen;
                  const uy = dy / dLen;
                  
                  const px = -uy;
                  const py = ux;
                  const markLen = 6;

                  let marks = 0;
                  if (type === 'rectangle' || type === 'parallelogram') {
                    marks = (i === 0 || i === 2) ? 1 : 2;
                  } else if (type === 'square' || type === 'rhombus') {
                    marks = 1;
                  } else if (type === 'trapezoid') {
                    marks = (i === 1 || i === 3) ? 1 : 0;
                  }

                  if (marks === 0) return null;

                  return (
                    <g key={`tick-${i}`} stroke={color} strokeWidth="1.5" opacity="0.8">
                      {marks === 1 && (
                        <line 
                          x1={mx - px*markLen} y1={my - py*markLen} 
                          x2={mx + px*markLen} y2={my + py*markLen} 
                        />
                      )}
                      {marks === 2 && (
                        <>
                          <line 
                            x1={mx - ux*3 - px*markLen} y1={my - uy*3 - py*markLen} 
                            x2={mx - ux*3 + px*markLen} y2={my - uy*3 + py*markLen} 
                          />
                          <line 
                            x1={mx + ux*3 - px*markLen} y1={my + uy*3 - py*markLen} 
                            x2={mx + ux*3 + px*markLen} y2={my + uy*3 + py*markLen} 
                          />
                        </>
                      )}
                    </g>
                  );
                })}

                {showLabels && vertices.map((v, i) => {
                  const cx = vertices.reduce((acc, curr) => acc + curr.x, 0) / vertices.length;
                  const cy = vertices.reduce((acc, curr) => acc + curr.y, 0) / vertices.length;
                  const dx = v.x - cx;
                  const dy = v.y - cy;
                  const dist = Math.hypot(dx, dy) || 1;
                  const lx = v.x + (dx / dist) * 22; 
                  const ly = v.y + (dy / dist) * 22;
                  
                  return (
                    <g key={`vtx-grp-${id}-${i}`}>
                      <circle 
                        cx={v.x} cy={v.y} r="3.5" 
                        fill="#1e293b" 
                        stroke="white"
                        strokeWidth="1.5"
                        className="cursor-pointer hover:scale-150 transition-transform drop-shadow-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          const newLabel = prompt('შეიყვანეთ წვეროს სახელი:', labels[i] || '');
                          if (newLabel !== null) {
                            setShapes(shapes.map(s => s.id === id ? {
                              ...s,
                              labels: s.labels!.map((l, idx) => idx === i ? newLabel : l)
                            } : s));
                          }
                        }}
                      />
                      <text 
                        x={lx} y={ly} 
                        textAnchor="middle" 
                        dominantBaseline="middle"
                        className="text-[15px] font-bold italic fill-slate-800 drop-shadow-[0_1px_1px_rgba(255,255,255,1)] pointer-events-none select-none"
                      >
                        {labels[i] || ''}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Drawing Preview */}
          {drawingStart && (
            <g opacity="0.5">
              {['custom', 'segment', 'horizontal', 'vertical'].includes(activeMode) && (
                <>
                  <circle cx={drawingStart.x} cy={drawingStart.y} r="3.5" fill={activeColor} />
                  <line 
                    x1={drawingStart.x} y1={drawingStart.y} 
                    x2={activeMode === 'vertical' ? drawingStart.x : mousePos.x} 
                    y2={activeMode === 'horizontal' ? drawingStart.y : mousePos.y} 
                    stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" 
                  />
                  {activeMode === 'segment' && showLengths && (() => {
                    const dx = mousePos.x - drawingStart.x;
                    const dy = mousePos.y - drawingStart.y;
                    const len = Math.hypot(dx, dy) || 1;
                    const off = 20;
                    const lx = (drawingStart.x + mousePos.x) / 2 + (-dy / len) * off;
                    const ly = (drawingStart.y + mousePos.y) / 2 + (dx / len) * off;
                    return (
                      <text 
                        x={lx} 
                        y={ly} 
                        textAnchor="middle" 
                        alignmentBaseline="middle"
                        className="text-[10px] font-black fill-slate-500 select-none"
                      >
                        {Math.round(len / PX_PER_CM * 10) / 10} სმ
                      </text>
                    );
                  })()}
                </>
              )}
              {activeMode === 'angle' && (() => {
                const angleVal = Math.atan2(mousePos.y - drawingStart.y, mousePos.x - drawingStart.x);
                const length = 80;
                const p2x = drawingStart.x + Math.cos(angleVal) * length;
                const p2y = drawingStart.y + Math.sin(angleVal) * length;
                return (
                  <path 
                    d={`M ${drawingStart.x + length} ${drawingStart.y} L ${drawingStart.x} ${drawingStart.y} L ${p2x} ${p2y}`}
                    fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5"
                  />
                );
              })()}
              {activeMode === 'triangle' && pendingTriangle && (
                <polygon 
                  points={`${pendingTriangle.p1.x},${pendingTriangle.p1.y} ${pendingTriangle.p2.x},${pendingTriangle.p2.y} ${mousePos.x},${mousePos.y}`}
                  fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5"
                />
              )}
              {['custom', 'segment', 'horizontal', 'vertical'].includes(activeMode) && (
                <line 
                  x1={drawingStart.x} y1={drawingStart.y} 
                  x2={activeMode === 'vertical' ? drawingStart.x : mousePos.x} 
                  y2={activeMode === 'horizontal' ? drawingStart.y : mousePos.y} 
                  stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" opacity="0.6" 
                  markerStart={activeMode !== 'segment' ? `url(#arrow-start-${activeColor.replace('#', '')})` : ''}
                  markerEnd={activeMode !== 'segment' ? `url(#arrow-${activeColor.replace('#', '')})` : ''}
                />
              )}
              {activeMode === 'segment' && showLengths && (() => {
                const dx = mousePos.x - drawingStart.x;
                const dy = mousePos.y - drawingStart.y;
                const len = Math.hypot(dx, dy) || 1;
                const off = 20;
                const lx = (drawingStart.x + mousePos.x) / 2 + (-dy / len) * off;
                const ly = (drawingStart.y + mousePos.y) / 2 + (dx / len) * off;
                return (
                  <text x={lx} y={ly} textAnchor="middle" alignmentBaseline="middle" className="text-[10px] font-black fill-slate-500 select-none">
                    {Math.round(len / PX_PER_CM * 10) / 10} სმ
                  </text>
                );
              })()}
              {activeMode === 'angle' && (() => {
                const angleVal = Math.atan2(mousePos.y - drawingStart.y, mousePos.x - drawingStart.x);
                const length = 80;
                const p2x = drawingStart.x + Math.cos(angleVal) * length;
                const p2y = drawingStart.y + Math.sin(angleVal) * length;
                return <path d={`M ${drawingStart.x + length} ${drawingStart.y} L ${drawingStart.x} ${drawingStart.y} L ${p2x} ${p2y}`} fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />;
              })()}
              {activeMode === 'triangle' && (pendingTriangle ? (
                <polygon points={`${pendingTriangle.p1.x},${pendingTriangle.p1.y} ${pendingTriangle.p2.x},${pendingTriangle.p2.y} ${mousePos.x},${mousePos.y}`} fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />
              ) : (
                <line x1={drawingStart.x} y1={drawingStart.y} x2={mousePos.x} y2={mousePos.y} stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />
              ))}
              {['rectangle', 'square'].includes(activeMode) && (() => {
                const w2 = mousePos.x - drawingStart.x;
                const h2 = mousePos.y - drawingStart.y;
                const side = activeMode === 'square' ? Math.max(Math.abs(w2), Math.abs(h2)) : 0;
                const fW = (side || Math.abs(w2)) * Math.sign(w2 || 1);
                const fH = (side || Math.abs(h2)) * Math.sign(h2 || 1);
                return <polygon points={`${drawingStart.x},${drawingStart.y} ${drawingStart.x+fW},${drawingStart.y} ${drawingStart.x+fW},${drawingStart.y+fH} ${drawingStart.x},${drawingStart.y+fH}`} fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />;
              })()}
              {activeMode === 'parallelogram' && (() => {
                const dx = mousePos.x - drawingStart.x;
                const dy = mousePos.y - drawingStart.y;
                const offset = dx * 0.3;
                return <polygon points={`${drawingStart.x},${drawingStart.y} ${drawingStart.x + dx},${drawingStart.y} ${drawingStart.x + dx - offset},${drawingStart.y + dy} ${drawingStart.x - offset},${drawingStart.y + dy}`} fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />;
              })()}
              {activeMode === 'rhombus' && (() => {
                const dx = mousePos.x - drawingStart.x;
                const dy = mousePos.y - drawingStart.y;
                return <polygon points={`${drawingStart.x},${drawingStart.y} ${drawingStart.x+dx},${drawingStart.y+dy/2} ${drawingStart.x},${drawingStart.y+dy} ${drawingStart.x-dx},${drawingStart.y+dy/2}`} fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />;
              })()}
              {activeMode === 'trapezoid' && (() => {
                const w2 = mousePos.x - drawingStart.x;
                const h2 = mousePos.y - drawingStart.y;
                const topOffset = Math.abs(w2) * 0.2;
                return <polygon points={`${drawingStart.x + topOffset},${drawingStart.y} ${drawingStart.x + w2 - topOffset},${drawingStart.y} ${drawingStart.x + w2},${drawingStart.y + h2} ${drawingStart.x},${drawingStart.y + h2}`} fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />;
              })()}
              {activeMode === 'quadrilateral' && (
                <polygon points={`${drawingStart.x},${drawingStart.y} ${mousePos.x},${drawingStart.y} ${mousePos.x},${mousePos.y} ${drawingStart.x},${mousePos.y}`} fill="none" stroke={activeColor} strokeWidth="2" strokeDasharray="5 5" />
              )}
            </g>
          )}

          {/* Render Text Labels */}
          {textLabels.map(label => (
            <React.Fragment key={label.id}>
              {editingTextId === label.id ? (
                <foreignObject x={label.x - 75} y={label.y - 25} width="150" height="50">
                  <input
                    autoFocus
                    className="w-full h-full bg-white/95 border-2 border-indigo-500 rounded px-2 text-lg font-serif italic outline-none shadow-xl text-center"
                    value={label.text}
                    onChange={(e) => {
                      setTextLabels(textLabels.map(tl => tl.id === label.id ? { ...tl, text: e.target.value } : tl));
                    }}
                    onBlur={() => {
                        setEditingTextId(null);
                        if (label.text.trim() === '') {
                           setTextLabels(textLabels.filter(tl => tl.id !== label.id));
                        }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setEditingTextId(null);
                    }}
                  />
                </foreignObject>
              ) : (
                <text
                  x={label.x}
                  y={label.y}
                  textAnchor="middle"
                  className={`text-[20px] font-serif italic fill-slate-800 select-none ${activeMode === 'eraser' ? 'hover:fill-red-500 cursor-pointer' : (activeMode === 'move' ? 'cursor-move' : 'cursor-default')}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    if (activeMode === 'move') {
                      const { x, y } = getPos(e);
                      setDragId(null);
                      setDragOffset({ x: x - label.x, y: y - label.y });
                      setDragTextId(label.id);
                    }
                  }}
                  onDoubleClick={() => {
                    setActiveMode('text');
                    setEditingTextId(label.id);
                  }}
                  onClick={() => activeMode === 'eraser' && setTextLabels(textLabels.filter(tl => tl.id !== label.id))}
                >
                  {label.text}
                </text>
              )}
            </React.Fragment>
          ))}

          {/* Points */}
          {points.map(p => (
            <g key={p.id}>
              {showLabels && p.label && (() => {
                const connectedLines = lines.filter(l => l.p1?.id === p.id || l.p2?.id === p.id);
                let dx = 0, dy = 0;
                let count = 0;

                connectedLines.forEach(l => {
                  const other = l.p1?.id === p.id ? l.p2 : l.p1;
                  if (other) {
                    const vx = other.x - p.x, vy = other.y - p.y;
                    const m = Math.hypot(vx, vy) || 1;
                    dx += vx / m; dy += vy / m;
                    count++;
                  }
                });

                if (count === 0) {
                  dx = 12; dy = -12;
                } else {
                  const m = Math.hypot(dx, dy) || 1;
                  dx = -(dx / m) * 20; dy = -(dy / m) * 20;
                  if (Math.abs(dx) < 2 && Math.abs(dy) < 2) { dx = 15; dy = -15; }
                }

                return (
                  <text 
                    x={p.x + dx} 
                    y={p.y + dy} 
                    textAnchor="middle"
                    alignmentBaseline="middle"
                    className="text-[15px] font-bold italic fill-slate-800 select-none pointer-events-none drop-shadow-[0_1px_1px_rgba(255,255,255,1)]"
                  >
                    {p.label}
                  </text>
                );
              })()}
              <circle 
                cx={p.x} cy={p.y} r="3.5" 
                fill="#1e293b" stroke="white" strokeWidth="1.5"
                className="cursor-move drop-shadow-sm hover:scale-150 transition-transform"
                onPointerDown={(e) => handlePointDragStart(e, p.id)}
                onClick={(e) => {
                  e.stopPropagation();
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
    </div>
    </div>

    {/* Interaction Info */}
    <div className="absolute bottom-8 left-8 z-40 bg-white/80 backdrop-blur-xl px-5 py-3 rounded-2xl border border-slate-200 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl">
       <div className={`w-2.5 h-2.5 rounded-full ${activeMode === 'move' ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'} animate-pulse`} />
       <span className="text-slate-700">
         {activeMode === 'move' && 'არჩევა და გადაადგილება'}
         {activeMode === 'point' && 'წერტილის დასმა'}
         {activeMode === 'horizontal' && 'ჰორიზონტალური წრფე'}
         {activeMode === 'vertical' && 'ვერტიკალური წრფე'}
         {activeMode === 'custom' && 'წრფის გავლება'}
         {activeMode === 'segment' && 'მონაკვეთის გავლება'}
         {activeMode === 'eraser' && 'ელემენტის წაშლა'}
         {activeMode === 'text' && 'ტექსტის განთავსება'}
         {activeMode === 'rectangle' && 'მართკუთხედის დახაზვა'}
         {activeMode === 'square' && 'კვადრატის დახაზვა'}
         {activeMode === 'parallelogram' && 'პარალელოგრამის დახაზვა'}
         {activeMode === 'rhombus' && 'რომბის დახაზვა'}
         {activeMode === 'trapezoid' && 'ტრაპეციის დახაზვა'}
         {activeMode === 'quadrilateral' && 'ოთხკუთხედის დახაზვა'}
         {activeMode === 'triangle' && 'სამკუთხედის დახაზვა'}
         {activeMode === 'angle' && 'კუთხის აგება'}
         {activeMode === 'ruler' && 'სახაზავის განთავსება'}
       </span>
    </div>

    {/* Draggable Property Panel at Bottom */}
    <AnimatePresence>
      {(selectedShapeId || selectedAngleId || selectedLineId) && (
        <motion.div 
          drag
          dragMomentum={false}
          initial={{ y: 100, opacity: 0, x: "-50%" }}
          animate={{ y: 0, opacity: 1, x: "-50%" }}
          exit={{ y: 100, opacity: 0, x: "-50%" }}
          className="fixed bottom-10 left-1/2 bg-slate-900/95 backdrop-blur-2xl text-white px-8 py-5 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-8 border border-white/20 z-[100] cursor-grab active:cursor-grabbing select-none"
          style={{ touchAction: 'none' }}
        >
              <div className="flex items-center gap-1 opacity-30 mr-2">
                <GripHorizontal size={20} />
              </div>

              <div className="flex items-center gap-6">
                {selectedAngleId ? (
                   <div className="flex items-center gap-4">
                     <div className="flex flex-col gap-1 w-20">
                        <span className="text-[8px] font-black text-amber-500 uppercase">კუთხე</span>
                        <span className="text-xs font-black">
                          {(() => {
                            const a = angles.find(ang => ang.id === selectedAngleId);
                            if (!a) return '0';
                            const ang1 = Math.atan2(a.p1.y - a.vertex.y, a.p1.x - a.vertex.x);
                            const ang2 = Math.atan2(a.p2.y - a.vertex.y, a.p2.x - a.vertex.x);
                            let diff = (ang2 - ang1) * (180 / Math.PI);
                            while (diff < 0) diff += 360;
                            return Math.round(diff);
                          })()}°
                        </span>
                     </div>
                     <input 
                        type="range" min="0" max="360" step="1" 
                        value={(() => {
                          const a = angles.find(ang => ang.id === selectedAngleId);
                          if (!a) return 0;
                          const ang1 = Math.atan2(a.p1.y - a.vertex.y, a.p1.x - a.vertex.x);
                          const ang2 = Math.atan2(a.p2.y - a.vertex.y, a.p2.x - a.vertex.x);
                          let diff = (ang2 - ang1) * (180 / Math.PI);
                          while (diff < 0) diff += 360;
                          return Math.round(diff);
                        })()}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setAngles(angles.map(a => {
                            if (a.id === selectedAngleId) {
                              const ang1 = Math.atan2(a.p1.y - a.vertex.y, a.p1.x - a.vertex.x);
                              const r = Math.hypot(a.p2.x - a.vertex.x, a.p2.y - a.vertex.y);
                              const newAng = ang1 + (val * Math.PI) / 180;
                              return {
                                ...a,
                                p2: {
                                  x: a.vertex.x + r * Math.cos(newAng),
                                  y: a.vertex.y + r * Math.sin(newAng)
                                }
                              };
                            }
                            return a;
                          }));
                        }}
                        className="w-32 h-1.5 accent-amber-500 rounded-lg cursor-pointer bg-slate-700 appearance-none"
                     />
                   </div>
                ) : selectedLineId ? (
                   <div className="flex flex-col gap-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">ასოები</span>
                      <div className="flex gap-2">
                         {[0, 1].map(i => (
                           <div key={i} className="flex flex-col gap-2 group/vertex">
                              <input 
                                type="text" 
                                maxLength={1} 
                                className="w-9 h-9 bg-slate-800 border border-white/10 rounded-xl text-center text-xs font-bold focus:border-amber-500 transition-colors"
                                placeholder={i === 0 ? 'A' : 'B'}
                                value={lines.find(l => l.id === selectedLineId)?.labels?.[i] || ''}
                                onChange={(e) => {
                                  const val = e.target.value.toUpperCase();
                                  setLines(lines.map(l => {
                                    if (l.id === selectedLineId) {
                                      const newLabels = [...(l.labels || ['', ''])];
                                      newLabels[i] = val;
                                      return { ...l, labels: newLabels };
                                    }
                                    return l;
                                  }));
                                }}
                              />
                               <div className="flex gap-1 overflow-x-auto no-scrollbar w-[36px] hover:w-[120px] transition-all bg-slate-800/80 rounded-lg p-1 border border-white/5 opacity-0 group-hover/vertex:opacity-100">
                                 {['A', 'B', 'C', 'D', 'M', 'N', 'O', 'P'].map(L => (
                                   <button
                                     key={L}
                                     onClick={() => {
                                        setLines(lines.map(l => {
                                          if (l.id === selectedLineId) {
                                            const newLabels = [...(l.labels || ['', ''])];
                                            newLabels[i] = L;
                                            return { ...l, labels: newLabels };
                                          }
                                          return l;
                                        }));
                                     }}
                                     className={`min-w-[20px] h-[20px] flex items-center justify-center text-[10px] font-black rounded ${lines.find(l => l.id === selectedLineId)?.labels?.[i] === L ? 'bg-amber-500 text-white' : 'hover:bg-slate-700 text-slate-400'}`}
                                   >
                                     {L}
                                   </button>
                                 ))}
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">წვეროები</span>
                    <div className="flex gap-2">
                       {[0, 1, 2, 3].map(i => (
                         <div key={i} className="flex flex-col gap-2 group/vertex">
                            <input 
                              type="text" 
                              maxLength={1} 
                              className="w-9 h-9 bg-slate-800 border border-white/10 rounded-xl text-center text-xs font-bold focus:border-amber-500 transition-colors"
                              placeholder={String.fromCharCode(65 + i)}
                              value={shapes.find(s => s.id === selectedShapeId)?.labels?.[i] || ''}
                              onChange={(e) => {
                                const val = e.target.value.toUpperCase();
                                setShapes(shapes.map(s => {
                                  if (s.id === selectedShapeId) {
                                    const newLabels = [...(s.labels || [])];
                                    newLabels[i] = val;
                                    return { ...s, labels: newLabels };
                                  }
                                  return s;
                                }));
                              }}
                            />
                            <div className="flex gap-1 overflow-x-auto no-scrollbar w-[36px] hover:w-[120px] transition-all bg-slate-800/80 rounded-lg p-1 border border-white/5 opacity-0 group-hover/vertex:opacity-100">
                               {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'].map(L => (
                                 <button
                                   key={L}
                                   onClick={() => {
                                      setShapes(shapes.map(s => {
                                        if (s.id === selectedShapeId) {
                                          const newLabels = [...(s.labels || [])];
                                          newLabels[i] = L;
                                          return { ...s, labels: newLabels };
                                        }
                                        return s;
                                      }));
                                   }}
                                   className={`min-w-[20px] h-[20px] flex items-center justify-center text-[10px] font-black rounded ${shapes.find(s => s.id === selectedShapeId)?.labels?.[i] === L ? 'bg-amber-500 text-white' : 'hover:bg-slate-700 text-slate-400'}`}
                                 >
                                   {L}
                                 </button>
                               ))}
                            </div>
                         </div>
                       ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 border-l border-white/10 pl-4 h-10">
                  {selectedLineId && (
                     <>
                        <button 
                          onClick={() => setLines(lines.map(l => l.id === selectedLineId ? { ...l, showLabels: !l.showLabels } : l))}
                          className={`p-2 rounded-xl transition-all ${lines.find(l => l.id === selectedLineId)?.showLabels ? 'bg-amber-500 shadow-lg shadow-amber-500/20' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                          title="ასოების ჩვენება"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={() => setLines(lines.map(l => l.id === selectedLineId ? { ...l, showLength: !l.showLength } : l))}
                          className={`p-2 rounded-xl transition-all ${lines.find(l => l.id === selectedLineId)?.showLength ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                          title="სიგრძის ჩვენება"
                        >
                           <Scaling size={16} />
                        </button>
                        <button 
                          onClick={() => {
                             setLines(lines.filter(l => l.id !== selectedLineId));
                             setSelectedLineId(null);
                          }}
                          className="p-2 rounded-xl bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all ml-4"
                        >
                           <Eraser size={16} />
                        </button>
                     </>
                  )}
                  {selectedShapeId && (
                     <>
                      {(selectedShapeId && ['rectangle', 'square'].includes(shapes.find(s => s.id === selectedShapeId)?.type || '')) && (
                        <button 
                          onClick={() => setShapes(shapes.map(s => s.id === selectedShapeId ? { ...s, showAngles: !s.showAngles } : s))}
                          className={`p-2 rounded-xl transition-all ${shapes.find(s => s.id === selectedShapeId)?.showAngles ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                          title="მართი კუთხეები"
                        >
                           <Square size={16} />
                        </button>
                      )}
                      {(selectedShapeId && ['parallelogram', 'rhombus', 'triangle'].includes(shapes.find(s => s.id === selectedShapeId)?.type || '')) && (
                        <button 
                          onClick={() => setShapes(shapes.map(s => s.id === selectedShapeId ? { ...s, showEqualAngles: !s.showEqualAngles } : s))}
                          className={`p-2 rounded-xl transition-all ${shapes.find(s => s.id === selectedShapeId)?.showEqualAngles ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                          title="ტოლი კუთხეები"
                        >
                           <RotateCcw size={16} />
                        </button>
                      )}
                      {(selectedShapeId && ['rectangle', 'square', 'parallelogram', 'rhombus', 'trapezoid'].includes(shapes.find(s => s.id === selectedShapeId)?.type || '')) && (
                        <button 
                          onClick={() => setShapes(shapes.map(s => s.id === selectedShapeId ? { ...s, showSideTicks: !s.showSideTicks } : s))}
                          className={`p-2 rounded-xl transition-all ${shapes.find(s => s.id === selectedShapeId)?.showSideTicks ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                          title="გვერდების ტოლობა"
                        >
                           <Hash size={16} />
                        </button>
                      )}
                    </>
                  )}
                  <button onClick={() => { setSelectedShapeId(null); setSelectedAngleId(null); setSelectedLineId(null); }} className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                    <X size={16} />
                  </button>
                </div>
              </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
