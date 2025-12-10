import React from 'react';
import { ConstructionPhase } from '../types';
import { CalendarClock, ArrowDown } from 'lucide-react';

interface ConstructionTimelineProps {
  phases: ConstructionPhase[];
  totalDuration: number;
}

const ConstructionTimeline: React.FC<ConstructionTimelineProps> = ({ phases, totalDuration }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1 h-6 bg-teal-500 rounded-full block"></span>
            Construction Procedure
        </h3>
        <div className="flex items-center gap-2 bg-teal-50 px-3 py-1 rounded-full border border-teal-100">
             <CalendarClock className="w-3 h-3 text-teal-600" />
             <span className="text-xs font-bold text-teal-700">{totalDuration} Months Est.</span>
        </div>
      </div>

      <div className="relative pl-4 space-y-6 flex-grow">
         {/* Vertical Line */}
         <div className="absolute left-[23px] top-2 bottom-4 w-0.5 bg-slate-200"></div>

         {phases.map((phase, index) => (
             <div key={index} className="relative z-10 flex gap-4 group">
                 {/* Circle Node */}
                 <div className="flex-shrink-0 w-5 h-5 rounded-full border-4 border-white shadow-sm bg-teal-500 mt-1 ring-2 ring-teal-100 group-hover:ring-teal-300 transition-all"></div>
                 
                 <div className="flex-grow pb-2">
                     <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold text-slate-900">{phase.phase}</h4>
                        <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded whitespace-nowrap">
                            {phase.durationMonths} Mo
                        </span>
                     </div>
                     <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                         {phase.description}
                     </p>
                 </div>
             </div>
         ))}
         
         {/* End Marker */}
         <div className="relative z-10 flex gap-4">
              <div className="flex-shrink-0 w-5 h-5 rounded-full border-4 border-white shadow-sm bg-slate-900 mt-1"></div>
              <div>
                  <h4 className="text-sm font-bold text-slate-900">Handover</h4>
              </div>
         </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-slate-100">
         <div className="flex items-center gap-2 justify-center">
            <p className="text-[10px] text-slate-400 text-center">
                Timeline assumes standard funding flow and dry season start.
            </p>
         </div>
      </div>
    </div>
  );
};

export default ConstructionTimeline;