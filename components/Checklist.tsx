import React, { useState } from 'react';
import { ChecklistItem } from '../types';
import { CheckCircle2, Circle, AlertCircle, FileCheck, HardHat } from 'lucide-react';

interface ChecklistProps {
  items: ChecklistItem[];
}

const Checklist: React.FC<ChecklistProps> = ({ items }) => {
  const [checklist, setChecklist] = useState(items);
  const [activePhase, setActivePhase] = useState<'Pre-Design' | 'Pre-Construction'>('Pre-Design');

  const toggleItem = (id: string) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const filteredItems = checklist.filter(item => item.phase === activePhase);
  const progress = Math.round((filteredItems.filter(i => i.completed).length / filteredItems.length) * 100) || 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
           <span className="w-1 h-6 bg-green-600 rounded-full block"></span>
           Project Checklist
        </h3>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{progress}% Done</span>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-100 rounded-lg mb-4 print:hidden">
          <button 
            onClick={() => setActivePhase('Pre-Design')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-2 ${activePhase === 'Pre-Design' ? 'bg-white text-green-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
             <FileCheck className="w-3 h-3" /> Pre-Design
          </button>
          <button 
            onClick={() => setActivePhase('Pre-Construction')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-2 ${activePhase === 'Pre-Construction' ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
             <HardHat className="w-3 h-3" /> Pre-Construction
          </button>
      </div>
      
      {/* Print-only Phase Header */}
      <div className="hidden print:block text-sm font-bold text-slate-800 mb-2 border-b pb-1">
          Active Phase: {activePhase}
      </div>

      <div className="w-full bg-slate-100 rounded-full h-1.5 mb-4 print:border print:border-slate-200">
        <div 
            className={`h-1.5 rounded-full transition-all duration-500 ${activePhase === 'Pre-Design' ? 'bg-green-500' : 'bg-orange-500'}`} 
            style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="overflow-y-auto pr-2 custom-scrollbar flex-grow space-y-3 max-h-[300px] print:max-h-none print:overflow-visible">
        {filteredItems.map((item) => (
          <div 
            key={item.id}
            onClick={() => toggleItem(item.id)}
            className={`p-3 rounded-lg border transition-all cursor-pointer group hover:shadow-md print:break-inside-avoid print:border-slate-300 ${
                item.completed 
                ? (activePhase === 'Pre-Design' ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200')
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start gap-3">
                <div className="mt-1 flex-shrink-0">
                    {item.completed ? (
                        <CheckCircle2 className={`w-5 h-5 ${activePhase === 'Pre-Design' ? 'text-green-600' : 'text-orange-600'}`} />
                    ) : (
                        <Circle className="w-5 h-5 text-slate-300 group-hover:text-slate-400" />
                    )}
                </div>
                <div>
                    <h4 className={`text-sm font-semibold ${item.completed ? (activePhase === 'Pre-Design' ? 'text-green-800 line-through' : 'text-orange-800 line-through') : 'text-slate-900'}`}>
                        {item.task}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">{item.description}</p>
                    <div className="mt-2 flex gap-2">
                         <span className="text-[9px] uppercase font-bold text-slate-400 border border-slate-200 px-1.5 py-0.5 rounded">
                            {item.category}
                        </span>
                        {item.required && (
                             <span className="text-[9px] uppercase font-bold text-red-500 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" /> Mandatory
                            </span>
                        )}
                    </div>
                </div>
            </div>
          </div>
        ))}
        {filteredItems.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-xs">
                No items in this phase yet.
            </div>
        )}
      </div>
    </div>
  );
};

export default Checklist;