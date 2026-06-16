import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { 
  Ruler, 
  MoveRight, 
  LayoutGrid, 
  RotateCcw, 
  History, 
  Zap, 
  DraftingCompass, 
  Box, 
  Shapes, 
  Menu, 
  X, 
  Grid3X3 
} from 'lucide-react';

import { ToolId, DeviceMode } from './types';
import IntroScreen from './components/IntroScreen';
import SegmentTool from './components/SegmentTool';
import RayTool from './components/RayTool';
import AngleTool from './components/AngleTool';
import LinesTool from './components/LinesTool';
import SpatialTool from './components/SpatialTool';

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('intro');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('computer');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [globalShowGrid, setGlobalShowGrid] = useState(true);

  const tools = [
    { id: 'intro', label: 'მთავარი', icon: <History size={18} /> },
    { id: 'segments', label: 'მონაკვეთი', icon: <Ruler size={18} /> },
    { id: 'rays', label: 'სხივი', icon: <MoveRight size={18} /> },
    { id: 'angles', label: 'კუთხე', icon: <RotateCcw size={18} className="rotate-90" /> },
    { id: 'lines', label: 'წრფეები', icon: <LayoutGrid size={18} /> },
    { id: 'flat_shapes', label: 'ბრტყელი ფიგურები', icon: <Shapes size={18} /> },
    { id: 'spatial_shapes', label: 'სივრცული ფიგურები', icon: <Box size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-sky-100 selection:text-sky-900">
      
      {/* Sidebar Mobile Toggle */}
      <div className="lg:hidden fixed top-6 right-6 z-50">
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-4 bg-slate-900 text-white rounded-xl shadow-2xl active:scale-95 transition-all"
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Navigation Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-40 transition-transform duration-500 ease-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full flex flex-col p-8">
          <div className="flex items-center gap-3 mb-12 px-2">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
              <DraftingCompass size={22} className="text-white" />
            </div>
            <span className="text-xl font-black tracking-tight">გეომეტრია</span>
          </div>

          <nav className="space-y-2 flex-grow overflow-y-auto pr-1">
            <button
              onClick={() => setGlobalShowGrid(!globalShowGrid)}
              className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl font-black transition-all text-sm mb-4 border ${globalShowGrid ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
            >
              <Grid3X3 size={18} />
              ბადე: {globalShowGrid ? 'ჩართულია' : 'გამორთულია'}
            </button>
            {tools.map((t) => (
              <button
                key={t.id}
                onClick={() => { setActiveTool(t.id as ToolId); setIsSidebarOpen(false); }}
                className={`
                  w-full flex items-center gap-4 px-4 py-3 rounded-2xl font-black transition-all text-xs
                  ${activeTool === t.id 
                    ? 'bg-slate-900 text-white shadow-xl shadow-slate-200 scale-[1.02]' 
                    : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}
                `}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto p-6 bg-slate-50 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
              <Zap size={10} className="text-sky-500" />
              სტატუსი
            </div>
            <div className="text-xs font-bold text-slate-600">სიმულაცია ჩართულია</div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="lg:pl-72 min-h-screen flex flex-col">
        <div className="flex-1 flex flex-col p-2 lg:p-6">
          <AnimatePresence mode="wait">
             {activeTool === 'intro' && (
               <IntroScreen 
                 key="intro" 
                 onNavigate={setActiveTool} 
                 deviceMode={deviceMode} 
                 setDeviceMode={setDeviceMode} 
               />
             )}
             {activeTool === 'segments' && (
               <SegmentTool 
                 key="seg" 
                 globalGrid={globalShowGrid} 
                 onToggleMenu={() => setIsSidebarOpen(!isSidebarOpen)} 
               />
             )}
             {activeTool === 'rays' && (
               <RayTool 
                 key="ray" 
                 globalGrid={globalShowGrid} 
                 onToggleMenu={() => setIsSidebarOpen(!isSidebarOpen)} 
               />
             )}
             {activeTool === 'angles' && (
               <AngleTool 
                 key="ang" 
                 deviceMode={deviceMode} 
                 globalGrid={globalShowGrid} 
                 onToggleMenu={() => setIsSidebarOpen(!isSidebarOpen)} 
               />
             )}
             {(activeTool === 'lines' || activeTool === 'flat_shapes') && (
                <LinesTool 
                  key={activeTool} 
                  globalGrid={globalShowGrid} 
                  onToggleMenu={() => setIsSidebarOpen(!isSidebarOpen)} 
                  initialMode={activeTool === 'flat_shapes' ? 'rectangle' : undefined} 
                />
             )}
             {activeTool === 'spatial_shapes' && (
               <SpatialTool 
                 key="spatial" 
                 globalGrid={globalShowGrid} 
                 onToggleMenu={() => setIsSidebarOpen(!isSidebarOpen)} 
               />
             )}
          </AnimatePresence>
        </div>
      </main>

    </div>
  );
}
