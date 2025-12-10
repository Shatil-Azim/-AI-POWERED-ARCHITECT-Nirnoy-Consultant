import React, { useState, useEffect } from 'react';
import { UnitConfiguration, RoomBreakdown } from '../types';
import { LayoutDashboard, Plus, Minus, Maximize2, BedDouble, Utensils, Armchair, BoxSelect, Bath, Trees, AlertCircle, ScanLine, ArrowRight, Trash2, ChevronDown, Edit3 } from 'lucide-react';

interface UnitMixProps {
  units: UnitConfiguration[];
  totalFloorArea: number;
  roomEstimates?: RoomBreakdown[];
  unitAreas: number[];
  onUnitAreasChange: (areas: number[]) => void;
}

const UnitMix: React.FC<UnitMixProps> = ({ units, totalFloorArea, roomEstimates, unitAreas, onUnitAreasChange }) => {
  const unitCount = unitAreas.length || 1;
  const [activeUnitIdx, setActiveUnitIdx] = useState(0);
  
  // State for Room Configs per Unit
  const [allUnitRooms, setAllUnitRooms] = useState<RoomBreakdown[][]>([]);

  // Initialize Rooms when unit count changes
  useEffect(() => {
    if (roomEstimates && allUnitRooms.length === 0) {
        setAllUnitRooms(Array(unitCount).fill(null).map((_, idx) => 
            roomEstimates.map(r => ({ ...r, id: `${idx}-${r.id}` })) 
        ));
    } else if (allUnitRooms.length !== unitCount) {
        // Resize array if unit count changes, preserving existing configs where possible
        setAllUnitRooms(prev => {
            const newArr = Array(unitCount).fill(null).map((_, idx) => {
                if (prev[idx]) return prev[idx];
                // Clone default estimates for new units
                return roomEstimates ? roomEstimates.map(r => ({ ...r, id: `${idx}-${r.id}` })) : [];
            });
            return newArr;
        });
    }
  }, [unitCount, roomEstimates]);

  const updateArea = (idx: number, newVal: number) => {
      if (isNaN(newVal) || newVal < 0) return;
      const newAreas = [...unitAreas];
      if (unitCount === 2) {
          const clampedVal = Math.min(newVal, totalFloorArea);
          newAreas[idx] = clampedVal;
          const otherIdx = idx === 0 ? 1 : 0;
          newAreas[otherIdx] = totalFloorArea - clampedVal;
      } else {
          newAreas[idx] = newVal;
      }
      onUnitAreasChange(newAreas);
  };

  const updateRoom = (uIdx: number, rId: string, field: keyof RoomBreakdown, value: any) => {
      setAllUnitRooms(prev => {
          const newAll = [...prev];
          newAll[uIdx] = newAll[uIdx].map(r => r.id === rId ? { ...r, [field]: value } : r);
          return newAll;
      });
  };

  const addRoom = (uIdx: number) => {
      setAllUnitRooms(prev => {
          const newAll = [...prev];
          const newRoom: RoomBreakdown = {
              id: `${uIdx}-${Date.now()}`,
              name: "New Room",
              category: 'Bedroom',
              count: 1,
              width: 10,
              length: 12,
              areaSqFt: 120
          };
          newAll[uIdx] = [...newAll[uIdx], newRoom];
          return newAll;
      });
  };

  const removeRoom = (uIdx: number, rId: string) => {
      setAllUnitRooms(prev => {
          const newAll = [...prev];
          newAll[uIdx] = newAll[uIdx].filter(r => r.id !== rId);
          return newAll;
      });
  };

  const currentRooms = allUnitRooms[activeUnitIdx] || [];
  const targetArea = unitAreas[activeUnitIdx] || 0;
  
  const plannedRoomArea = currentRooms.reduce((acc, r) => acc + (r.count * r.width * r.length), 0);
  const circulationPercent = 0.15;
  const circulationArea = Math.round(plannedRoomArea * circulationPercent); 
  const totalPlanned = plannedRoomArea + circulationArea;
  const isOver = totalPlanned > targetArea;
  const unallocated = totalFloorArea - unitAreas.reduce((a, b) => a + b, 0);

  const getIcon = (cat: string, className = "w-4 h-4") => {
      switch(cat) {
          case 'Bedroom': return <BedDouble className={className} />;
          case 'Living': return <Armchair className={className} />;
          case 'Service': return <Utensils className={className} />;
          case 'Outdoor': return <Trees className={className} />;
          default: return <BoxSelect className={className} />;
      }
  };

  const getColor = (cat: string) => {
      switch(cat) {
          case 'Bedroom': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
          case 'Living': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
          case 'Service': return 'bg-amber-50 text-amber-700 border-amber-200';
          case 'Outdoor': return 'bg-cyan-50 text-cyan-700 border-cyan-200';
          default: return 'bg-slate-50 text-slate-700 border-slate-200';
      }
  };

  const categories: Array<RoomBreakdown['category']> = ['Bedroom', 'Living', 'Service', 'Outdoor'];

  // --- SCHEMATIC VISUALIZER COMPONENT (PRECISE ZONING) ---
  const SchematicVisualizer = () => {
    // 1 Pixel Scale (1 ft = 6 px)
    const SCALE = 6; 

    // Helper to flatten room counts into individual items
    const flatRooms = currentRooms.flatMap(r => Array(r.count).fill(r).map((_, i) => ({ ...r, uniqueId: `${r.id}-${i}` })));

    // Categorize into Architectural Zones
    const zones = {
        Day: flatRooms.filter(r => r.category === 'Living' || r.category === 'Outdoor'),
        Service: flatRooms.filter(r => r.category === 'Service'),
        Night: flatRooms.filter(r => r.category === 'Bedroom'),
    };

    const RoomBox = ({ room }: { room: any }) => {
        const wPx = room.width * SCALE;
        const lPx = room.length * SCALE;
        const area = room.width * room.length;
        
        return (
            <div 
                className={`relative ${getColor(room.category)} border shadow-sm rounded-sm flex flex-col items-center justify-center transition-all hover:z-10 hover:shadow-md cursor-help`}
                style={{ 
                    width: `${wPx}px`, 
                    height: `${lPx}px`,
                    minWidth: `${wPx}px`,
                    minHeight: `${lPx}px`
                }}
                title={`${room.name}: ${room.width}' x ${room.length}' (${area} sft)`}
            >
                {/* Scaled Icon */}
                <div className="scale-75 opacity-50">{getIcon(room.category)}</div>
                
                {/* Dimensions Label (Only if big enough) */}
                {wPx > 40 && lPx > 30 && (
                     <div className="absolute bottom-0.5 right-1 text-[8px] font-bold opacity-60">
                         {room.width}x{room.length}
                     </div>
                )}
                
                {/* Name Label */}
                {wPx > 40 && (
                    <span className="text-[9px] font-bold leading-none text-center px-0.5 w-full truncate absolute top-1">
                        {room.name.split(' ')[0]}
                    </span>
                )}
            </div>
        );
    };

    const ZoneContainer = ({ title, items, colorClass }: { title: string, items: any[], colorClass: string }) => (
        <div className={`flex flex-col gap-2 p-3 rounded-lg border border-dashed ${colorClass} bg-white/50 mb-3`}>
            <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                {title} <span className="text-slate-300">({items.length} Spaces)</span>
            </h5>
            <div className="flex flex-wrap gap-2 content-start">
                {items.length > 0 ? (
                    items.map(r => <RoomBox key={r.uniqueId} room={r} />)
                ) : (
                    <span className="text-[10px] text-slate-300 italic py-4">No rooms in this zone</span>
                )}
            </div>
        </div>
    );

    return (
        <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <ScanLine className="w-4 h-4 text-slate-500" />
                    Proportional Zoning Plan
                </h4>
                <div className="flex gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${isOver ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-600 border-green-200'}`}>
                        {Math.round((totalPlanned / targetArea) * 100)}% Utilized
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                        1' = {SCALE}px Scale
                    </span>
                </div>
            </div>

            {/* Main Drawing Area */}
            <div className="flex-grow bg-slate-50 border-2 border-slate-300 rounded-lg relative overflow-y-auto custom-scrollbar p-4">
                
                {/* Background Grid (10px grid ~ 1.5ft) */}
                <div className="absolute inset-0 opacity-20 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:12px_12px]"></div>
                
                {/* Zone 1: Day / Public */}
                <ZoneContainer 
                    title="Day Zone (Public & Access)" 
                    items={zones.Day} 
                    colorClass="border-emerald-200"
                />

                {/* Central Circulation Spine Visual */}
                <div className="flex items-center justify-center gap-2 py-2 mb-3">
                     <div className="h-[1px] bg-slate-300 w-12"></div>
                     <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-2 rounded-full border border-slate-200">
                         Circulation Spine (~15%)
                     </span>
                     <div className="h-[1px] bg-slate-300 w-12"></div>
                </div>

                {/* Zone 2: Service */}
                <ZoneContainer 
                    title="Service Zone (Wet Areas)" 
                    items={zones.Service} 
                    colorClass="border-amber-200"
                />

                {/* Zone 3: Night / Private */}
                <ZoneContainer 
                    title="Night Zone (Private & Quiet)" 
                    items={zones.Night} 
                    colorClass="border-indigo-200"
                />

                {/* Over Limit Warning Overlay */}
                {isOver && (
                    <div className="sticky bottom-4 mx-auto w-fit bg-red-600 text-white px-4 py-2 rounded-full shadow-lg text-xs font-bold flex items-center gap-2 z-50 animate-bounce">
                        <AlertCircle className="w-4 h-4" /> 
                        Area Exceeded by {totalPlanned - targetArea} sft
                    </div>
                )}
            </div>
            
            <div className="mt-2 text-[9px] text-slate-400 text-center flex justify-between px-1">
                <span>*Rooms shown at true aspect ratio. Drag/Drop not supported.</span>
                <span>Target: {targetArea} sft | Planned: {totalPlanned} sft</span>
            </div>
        </div>
    );
  };
  // ------------------------------------

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
      
      {/* Header Section */}
      <div className="bg-slate-50 p-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <LayoutDashboard className="w-6 h-6 text-indigo-600" />
                Unit & Room Planner
            </h3>
            <div className="text-right">
                 <p className="text-xs text-slate-500 uppercase font-bold">Total Floor Area</p>
                 <p className="text-lg font-bold text-slate-900">{totalFloorArea.toLocaleString()} sft</p>
            </div>
        </div>

        {/* STEP 1: Unit Sizing Controls */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm mb-4">
            <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-blue-600" /> 
                    Step 1: Set Unit Sizes
                </span>
                {Math.abs(unallocated) > 5 && unitCount > 2 && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${unallocated < 0 ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                        {unallocated < 0 ? `${Math.abs(unallocated)} sft OVER` : `${unallocated} sft LEFT`}
                    </span>
                )}
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {unitAreas.map((area, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2 rounded border border-slate-100">
                        <label className="text-xs font-bold text-slate-500 whitespace-nowrap">
                            Unit {String.fromCharCode(65+idx)}
                        </label>
                        <div className="relative flex-1 min-w-[60px]">
                            <input 
                                type="number" 
                                value={area} 
                                onChange={(e) => updateArea(idx, parseInt(e.target.value) || 0)}
                                className="w-full h-8 pl-2 pr-6 rounded border border-slate-300 focus:ring-1 focus:ring-blue-500 outline-none font-bold text-slate-800 text-xs"
                            />
                            <span className="absolute right-2 top-2 text-[10px] font-bold text-slate-400">sft</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Unit Tabs */}
        <div className="flex gap-1 border-b border-slate-200 -mb-6 overflow-x-auto pb-1 custom-scrollbar">
            {unitAreas.map((area, idx) => (
                <button
                    key={idx}
                    onClick={() => setActiveUnitIdx(idx)}
                    className={`pb-2 px-4 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                        activeUnitIdx === idx 
                        ? 'border-indigo-600 text-indigo-600' 
                        : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                >
                    Unit {String.fromCharCode(65+idx)}
                </button>
            ))}
        </div>
      </div>

      {/* STEP 2: Main Workspace (Split View) */}
      <div className="flex-grow bg-slate-50/50 min-h-[500px] flex flex-col lg:flex-row">
          
          {/* LEFT: Room Editor Inputs */}
          <div className="flex-1 p-4 border-r border-slate-200 flex flex-col overflow-y-auto custom-scrollbar max-h-[600px]">
             <div className="flex justify-between items-center mb-3">
                 <div>
                    <h4 className="text-sm font-bold text-slate-700">Room Configuration</h4>
                    <div className="text-xs font-bold text-slate-500">
                        Target: <span className="text-slate-900">{targetArea} sft</span>
                    </div>
                 </div>
                 <button 
                    onClick={() => addRoom(activeUnitIdx)}
                    className="flex items-center gap-1 bg-white border border-indigo-200 text-indigo-600 px-3 py-1.5 rounded-md text-xs font-bold shadow-sm hover:bg-indigo-50 hover:border-indigo-300 transition-all"
                 >
                    <Plus className="w-3 h-3" /> Add Room
                 </button>
             </div>

             <div className="space-y-3">
                {currentRooms.map((room) => (
                  <div key={room.id} className="bg-white rounded-lg border border-slate-200 shadow-sm p-3 flex flex-col gap-3 transition-colors hover:border-indigo-200 group">
                      
                      {/* Top Row: Name, Category, Delete */}
                      <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 space-y-2">
                              {/* Category Dropdown & Name Input */}
                              <div className="flex items-center gap-2">
                                  <div className="relative">
                                      <select 
                                          value={room.category}
                                          onChange={(e) => updateRoom(activeUnitIdx, room.id, 'category', e.target.value)}
                                          className={`appearance-none pl-7 pr-4 py-1 rounded text-[10px] font-bold uppercase border-none focus:ring-1 cursor-pointer ${getColor(room.category).replace('bg-', 'bg-').split(' ')[0]} ${getColor(room.category).split(' ')[1]}`}
                                      >
                                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                      </select>
                                      <div className={`absolute left-2 top-1.5 pointer-events-none ${getColor(room.category).split(' ')[1]}`}>
                                          {getIcon(room.category, "w-3 h-3")}
                                      </div>
                                  </div>
                              </div>
                              
                              <input 
                                  type="text"
                                  value={room.name}
                                  onChange={(e) => updateRoom(activeUnitIdx, room.id, 'name', e.target.value)}
                                  className="w-full text-sm font-bold text-slate-900 border-b border-transparent hover:border-slate-200 focus:border-indigo-500 focus:outline-none bg-transparent px-0 py-0.5"
                                  placeholder="Room Name"
                              />
                          </div>

                          <div className="flex flex-col items-end gap-2">
                              <button 
                                  onClick={() => removeRoom(activeUnitIdx, room.id)}
                                  className="text-slate-300 hover:text-red-500 p-1 rounded hover:bg-red-50 transition-colors"
                                  title="Remove Room"
                              >
                                  <Trash2 className="w-3.5 h-3.5" />
                              </button>
                          </div>
                      </div>

                      {/* Middle Row: Count Control */}
                      <div className="flex items-center gap-2 text-xs">
                          <span className="text-slate-400 font-bold text-[10px] uppercase">Count:</span>
                          <div className="flex items-center bg-slate-50 rounded border border-slate-200 h-6">
                              <button 
                                onClick={() => updateRoom(activeUnitIdx, room.id, 'count', Math.max(1, room.count - 1))}
                                className="w-6 h-full flex items-center justify-center hover:bg-white rounded-l text-slate-500 hover:text-red-600 transition-colors"
                              >
                                  <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center font-bold text-xs text-slate-900">{room.count}</span>
                              <button 
                                onClick={() => updateRoom(activeUnitIdx, room.id, 'count', room.count + 1)}
                                className="w-6 h-full flex items-center justify-center hover:bg-white rounded-r text-slate-500 hover:text-green-600 transition-colors"
                              >
                                  <Plus className="w-3 h-3" />
                              </button>
                          </div>
                      </div>

                      {/* Bottom Row: Dimensions & Area */}
                      <div className="flex items-center justify-between bg-slate-50 rounded p-2 mt-1">
                           <div className="flex items-center gap-2">
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        className="w-12 h-7 pl-1 pr-3 text-center font-bold text-xs border border-slate-200 rounded focus:border-indigo-500 focus:ring-0 outline-none text-slate-700 bg-white"
                                        value={room.length}
                                        onChange={(e) => updateRoom(activeUnitIdx, room.id, 'length', Number(e.target.value))}
                                    />
                                    <span className="absolute right-1 top-1 text-[8px] text-slate-400">'</span>
                                </div>
                                <span className="text-slate-300 text-xs">×</span>
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        className="w-12 h-7 pl-1 pr-3 text-center font-bold text-xs border border-slate-200 rounded focus:border-indigo-500 focus:ring-0 outline-none text-slate-700 bg-white"
                                        value={room.width}
                                        onChange={(e) => updateRoom(activeUnitIdx, room.id, 'width', Number(e.target.value))}
                                    />
                                    <span className="absolute right-1 top-1 text-[8px] text-slate-400">'</span>
                                </div>
                           </div>
                           <div className="text-right">
                                <span className="text-xs font-bold text-slate-900">{room.count * room.width * room.length}</span>
                                <span className="text-[9px] text-slate-400 font-bold ml-0.5">sft</span>
                           </div>
                      </div>
                  </div>
                ))}
                
                <button 
                    onClick={() => addRoom(activeUnitIdx)}
                    className="w-full py-3 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 text-xs font-bold hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Add Another Room
                </button>
             </div>
          </div>

          {/* RIGHT: Schematic Visualizer */}
          <div className="flex-1 p-4 bg-slate-100 flex flex-col">
              <SchematicVisualizer />
          </div>

      </div>
    </div>
  );
};

export default UnitMix;