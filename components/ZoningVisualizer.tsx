import React from 'react';
import { CalculationResult, ProjectParams, FacingDirection } from '../types';
import { Compass, Sun, Maximize, ArrowLeftRight, ArrowUpFromLine, BedDouble, Armchair, Utensils, Bath, Move } from 'lucide-react';

interface ZoningVisualizerProps {
  metrics: CalculationResult;
  params: ProjectParams;
  unitAreas: number[];
}

const ZoningVisualizer: React.FC<ZoningVisualizerProps> = ({ metrics, params, unitAreas }) => {
  // 1. Calculate Real Aspect Ratio based on Buildable Area
  const { estimatedPlotDimensions, setbacks } = metrics;
  
  // Plot dimensions (Avg for schematic zoning box)
  const plotW = estimatedPlotDimensions.width || 60;
  const plotD = estimatedPlotDimensions.depth || 80;
  
  // Buildable dimensions = Plot - Setbacks
  const buildableW = Math.max(10, plotW - setbacks.east - setbacks.west);
  const buildableD = Math.max(10, plotD - setbacks.north - setbacks.south);
  
  // Determine aspect ratio for the visualization container
  const aspectRatio = buildableW / buildableD;

  // Unit Logic
  const areas = unitAreas.length > 0 ? unitAreas : Array(params.unitsPerFloor || 1).fill(Math.floor(metrics.maxGroundCoverageSqFt / (params.unitsPerFloor || 1)));
  const unitCount = areas.length;

  const hasRoadNorth = params.roads.some(r => r.direction === FacingDirection.NORTH);
  const hasRoadSouth = params.roads.some(r => r.direction === FacingDirection.SOUTH);
  const hasRoadEast = params.roads.some(r => r.direction === FacingDirection.EAST);
  const hasRoadWest = params.roads.some(r => r.direction === FacingDirection.WEST);

  // Helper to render a unit block with internal schematic layout
  const UnitBlock = ({ name, color, isCore, area, subtext }: { name: string, color: string, isCore?: boolean, area?: number, subtext?: string }) => {
      if (isCore) {
          return (
              <div className="w-full h-full bg-slate-800 text-white flex flex-col items-center justify-center rounded-sm shadow-inner border border-slate-600 relative overflow-hidden p-1">
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:4px_4px]"></div>
                  <Move className="w-4 h-4 text-slate-500 mb-1" />
                  <span className="text-[9px] font-bold uppercase tracking-widest text-slate-300 text-center leading-none">CORE</span>
                  <span className="text-[7px] text-slate-500 text-center mt-1">Stair/Lift</span>
              </div>
          );
      }
      return (
          <div className={`w-full h-full bg-white border border-${color}-300 rounded-sm flex flex-col relative overflow-hidden group shadow-sm`}>
               {/* Label Header */}
               <div className={`bg-${color}-50 border-b border-${color}-100 px-2 py-1 flex justify-between items-center`}>
                    <span className={`text-[8px] font-bold text-${color}-800 uppercase`}>{name}</span>
                    {area && <span className={`text-[8px] font-medium text-${color}-600`}>{area} sft</span>}
               </div>
               
               {/* Internal Schematic Layout Grid */}
               <div className="flex-1 p-1 grid grid-cols-2 grid-rows-2 gap-0.5 opacity-80">
                    <div className={`bg-${color}-50/50 rounded-sm flex flex-col items-center justify-center border border-${color}-100`}>
                        <BedDouble className={`w-3 h-3 text-${color}-400 mb-0.5`} />
                        <span className={`text-[6px] font-bold text-${color}-400 uppercase`}>Bed</span>
                    </div>
                    <div className={`bg-${color}-50/50 rounded-sm flex flex-col items-center justify-center border border-${color}-100`}>
                        <Armchair className={`w-3 h-3 text-${color}-400 mb-0.5`} />
                        <span className={`text-[6px] font-bold text-${color}-400 uppercase`}>Living</span>
                    </div>
                    <div className={`bg-${color}-50/50 rounded-sm flex flex-col items-center justify-center border border-${color}-100`}>
                        <Utensils className={`w-3 h-3 text-${color}-400 mb-0.5`} />
                        <span className={`text-[6px] font-bold text-${color}-400 uppercase`}>Dining</span>
                    </div>
                    <div className={`bg-${color}-50/50 rounded-sm flex flex-col items-center justify-center border border-${color}-100`}>
                        <Bath className={`w-3 h-3 text-${color}-400 mb-0.5`} />
                        <span className={`text-[6px] font-bold text-${color}-400 uppercase`}>Bath</span>
                    </div>
               </div>
               
               {subtext && (
                   <div className={`absolute bottom-0 right-0 bg-${color}-100 text-${color}-800 text-[7px] font-bold px-1 rounded-tl`}>
                       {subtext}
                   </div>
               )}
          </div>
      );
  };

  const renderLayout = () => {
      const coreBlock = <UnitBlock name="" color="slate" isCore />;
      
      if (unitCount === 1) {
          return (
            <div className="flex w-full h-full p-1 gap-1">
                 <div className="w-[15%] h-full">{coreBlock}</div>
                 <div className="flex-1 h-full"><UnitBlock name="Single Unit" color="indigo" area={areas[0]} /></div>
            </div>
          );
      }
      if (unitCount === 2) {
          const totalA = areas[0] + areas[1];
          const flexA = (areas[0] / totalA) * 10;
          const flexB = (areas[1] / totalA) * 10;

          // Orientation decision based on aspect ratio of the buildable zone
          if (aspectRatio < 0.8) {
              // Tall building (Deep) -> Top/Bottom split
              return (
                  <div className="flex flex-col w-full h-full p-1 gap-1">
                      <div style={{ flex: flexA }}><UnitBlock name="Unit A" color="emerald" area={areas[0]} subtext="Front" /></div>
                      <div className="h-[15%] min-h-[40px] w-full">{coreBlock}</div>
                      <div style={{ flex: flexB }}><UnitBlock name="Unit B" color="blue" area={areas[1]} subtext="Rear" /></div>
                  </div>
              );
          } else {
               // Wide or Square building -> Left/Right split
               return (
                  <div className="flex w-full h-full p-1 gap-1">
                      <div style={{ flex: flexA }}><UnitBlock name="Unit A" color="emerald" area={areas[0]} /></div>
                      <div className="w-[15%] min-w-[40px] h-full">{coreBlock}</div>
                      <div style={{ flex: flexB }}><UnitBlock name="Unit B" color="blue" area={areas[1]} /></div>
                  </div>
              );
          }
      }
      if (unitCount === 3) {
           return (
              <div className="grid grid-cols-2 grid-rows-2 w-full h-full p-1 gap-1">
                  <div className="row-span-2 col-span-1 relative"><UnitBlock name="Unit A" color="emerald" area={areas[0]} /></div>
                  <div className="col-span-1"><UnitBlock name="Unit B" color="blue" area={areas[1]} /></div>
                  <div className="col-span-1"><UnitBlock name="Unit C" color="purple" area={areas[2]} /></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[20%] h-[20%] z-30 shadow-lg">
                     {coreBlock}
                  </div>
              </div>
           );
      }
      return (
           <div className="grid grid-cols-2 grid-rows-2 w-full h-full p-1 gap-1">
              <UnitBlock name="Unit A" color="emerald" area={areas[0]} />
              <UnitBlock name="Unit B" color="blue" area={areas[1]} />
              <UnitBlock name="Unit C" color="purple" area={areas[2]} />
              <UnitBlock name="Unit D" color="cyan" area={areas[3]} />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[20%] h-[20%] z-30 shadow-lg">
                 {coreBlock}
              </div>
           </div>
      );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Maximize className="w-5 h-5 text-indigo-600" />
            Schematic Zoning
        </h3>
        <div className="flex gap-2 text-[10px] font-bold text-slate-500">
             <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded"><ArrowLeftRight className="w-3 h-3" /> {buildableW.toFixed(1)}'</span>
             <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded"><ArrowUpFromLine className="w-3 h-3" /> {buildableD.toFixed(1)}'</span>
        </div>
      </div>

      {/* Main Visualization Container */}
      <div className="flex-grow bg-slate-50 border border-slate-200 rounded-xl relative overflow-hidden flex items-center justify-center p-8 min-h-[350px]">
          {/* Background Grid */}
          <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:20px_20px]"></div>

          {/* Road Indicators (Absolute to container) */}
          {hasRoadNorth && <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-slate-200 to-transparent flex justify-center pt-1"><span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Road (North)</span></div>}
          {hasRoadSouth && <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-slate-200 to-transparent flex justify-center items-end pb-1"><span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Road (South)</span></div>}
          {hasRoadWest && <div className="absolute top-0 left-0 h-full w-8 bg-gradient-to-r from-slate-200 to-transparent flex items-center pl-1"><span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase writing-vertical-lr rotate-180">Road (West)</span></div>}
          {hasRoadEast && <div className="absolute top-0 right-0 h-full w-8 bg-gradient-to-l from-slate-200 to-transparent flex items-center justify-end pr-1"><span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase writing-vertical-lr">Road (East)</span></div>}

          {/* Sun / Compass */}
          <div className="absolute top-4 right-4 flex flex-col items-center gap-2 opacity-50">
              <Compass className="w-6 h-6 text-slate-400" />
              <div className="flex items-center gap-1 text-orange-400">
                  <Sun className="w-4 h-4" />
                  <span className="text-[9px] font-bold">EAST</span>
              </div>
          </div>

          {/* The Scaled Building Box - Dynamic Aspect Ratio */}
          <div 
            className="relative shadow-xl bg-white transition-all duration-500"
            style={{
                aspectRatio: `${aspectRatio}`,
                width: aspectRatio > 1 ? '100%' : 'auto',
                height: aspectRatio <= 1 ? '100%' : 'auto',
                maxWidth: '90%',
                maxHeight: '90%',
            }}
          >
              {/* Visual Setback Zone */}
              <div className="absolute -inset-4 border border-dashed border-slate-300 rounded-sm pointer-events-none"></div>

              {/* The Building Content */}
              <div className="w-full h-full border border-slate-900 bg-slate-100 shadow-2xl">
                   {renderLayout()}
              </div>
          </div>
      </div>
      
      <div className="mt-4 flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 pt-3">
          <span>*Aspect Ratio: {aspectRatio.toFixed(2)} (W:D) based on buildable area</span>
          <span className="font-bold text-slate-500">Schematic Layout showing conceptual zones</span>
      </div>
    </div>
  );
};

export default ZoningVisualizer;