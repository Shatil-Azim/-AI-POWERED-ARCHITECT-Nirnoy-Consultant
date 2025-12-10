import React from 'react';
import { ProjectParams, ProjectType, FacingDirection, Road, PlotMode } from '../types';
import { MapPin, Box, Building, ArrowUpFromLine, RotateCcw, Plus, Trash2, ArrowRight, LayoutGrid, User, Settings2 } from 'lucide-react';

interface InputFormProps {
  params: ProjectParams;
  onChange: (newParams: ProjectParams) => void;
  onReset?: () => void;
}

const InputForm: React.FC<InputFormProps> = ({ params, onChange, onReset }) => {
  const handleChange = (field: keyof ProjectParams, value: any) => {
    onChange({ ...params, [field]: value });
  };
  
  const handleDimensionChange = (side: 'north' | 'south' | 'east' | 'west', value: number) => {
      const newDims = { ...params.plotDimensions, [side]: value };
      const avgWidth = (newDims.east + newDims.west) / 2;
      const avgDepth = (newDims.north + newDims.south) / 2;
      const areaSqFt = avgWidth * avgDepth;
      const areaKatha = Number((areaSqFt / 720).toFixed(2));
      onChange({ ...params, plotDimensions: newDims, landAreaKatha: areaKatha });
  };

  const addRoad = () => {
    if (params.roads.length >= 4) return;
    const availableDirections = Object.values(FacingDirection).filter(d => !params.roads.some(r => r.direction === d));
    if (availableDirections.length === 0) return;
    const newRoad: Road = { id: Math.random().toString(36).substr(2, 9), direction: availableDirections[0], width: 20 };
    handleChange('roads', [...params.roads, newRoad]);
  };

  const removeRoad = (id: string) => { handleChange('roads', params.roads.filter(r => r.id !== id)); };

  const updateRoad = (id: string, field: keyof Road, value: any) => {
      handleChange('roads', params.roads.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const inputClass = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 font-semibold bg-white focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition shadow-sm hover:border-slate-400";
  const labelClass = "text-xs font-bold text-slate-500 flex items-center gap-1.5 mb-1.5 uppercase tracking-wide";

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-0 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
        <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-blue-600" />
                Project Parameters
            </h2>
            <p className="text-xs text-slate-500">Define site conditions & constraints</p>
        </div>
        {onReset && (
            <button onClick={onReset} className="text-slate-500 hover:text-red-600 transition-colors px-3 py-1.5 rounded-md hover:bg-red-50 text-xs font-bold flex items-center gap-2" title="Reset All">
                <RotateCcw className="w-3 h-3" /> Reset
            </button>
        )}
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* GROUP 1: Client & Location */}
            <div className="space-y-4 border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0 md:pr-4">
                <div>
                    <label className={labelClass}><User className="w-3.5 h-3.5" /> Client</label>
                    <input type="text" className={inputClass} placeholder="Client Name" value={params.clientName} onChange={(e) => handleChange('clientName', e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className={labelClass}><MapPin className="w-3.5 h-3.5" /> City</label>
                        <select className={inputClass} value={params.city} onChange={(e) => handleChange('city', e.target.value)}>
                            <option value="Dhaka">Dhaka</option>
                            <option value="Chittagong">Chittagong</option>
                            <option value="Sylhet">Sylhet</option>
                        </select>
                    </div>
                    <div>
                        <label className={labelClass}>Zone</label>
                        <select className={inputClass} value={params.areaZone} onChange={(e) => handleChange('areaZone', e.target.value)}>
                            <option value="Gulshan/Banani">Gulshan</option>
                            <option value="Dhanmondi">Dhanmondi</option>
                            <option value="Bashundhara">Bashundhara</option>
                            <option value="Uttara">Uttara</option>
                            <option value="Mirpur">Mirpur</option>
                            <option value="Purbachal">Purbachal</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* GROUP 2: Land Metrics */}
            <div className="space-y-4 border-b md:border-b-0 lg:border-r border-slate-100 pb-4 md:pb-0 md:pr-4">
                 <div className="flex justify-between items-center h-[26px]">
                     <label className={labelClass}><Box className="w-3.5 h-3.5" /> Land Mode</label>
                     <div className="flex bg-slate-100 p-0.5 rounded-lg scale-90 origin-right">
                         <button onClick={() => handleChange('plotMode', PlotMode.AREA_BASED)} className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${params.plotMode === PlotMode.AREA_BASED ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}>Area</button>
                         <button onClick={() => handleChange('plotMode', PlotMode.DIMENSION_BASED)} className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${params.plotMode === PlotMode.DIMENSION_BASED ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}>Dims</button>
                     </div>
                 </div>

                 {params.plotMode === PlotMode.AREA_BASED ? (
                     <div className="grid grid-cols-2 gap-2">
                         <div>
                            <input type="number" step="0.1" className={inputClass} value={params.landAreaKatha} onChange={(e) => handleChange('landAreaKatha', parseFloat(e.target.value) || 0)} />
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">Area (Katha)</span>
                         </div>
                         <div>
                            <input type="number" className={inputClass} value={params.landPricePerKatha || ''} onChange={(e) => handleChange('landPricePerKatha', parseFloat(e.target.value))} placeholder="Auto" />
                             <span className="text-[10px] text-slate-400 font-bold block mt-1">Price (Lac)</span>
                         </div>
                     </div>
                ) : (
                    <div className="grid grid-cols-2 gap-2">
                         <input type="number" className={inputClass} placeholder="N" value={params.plotDimensions.north} onChange={(e) => handleDimensionChange('north', parseFloat(e.target.value))} />
                         <input type="number" className={inputClass} placeholder="S" value={params.plotDimensions.south} onChange={(e) => handleDimensionChange('south', parseFloat(e.target.value))} />
                         <input type="number" className={inputClass} placeholder="E" value={params.plotDimensions.east} onChange={(e) => handleDimensionChange('east', parseFloat(e.target.value))} />
                         <input type="number" className={inputClass} placeholder="W" value={params.plotDimensions.west} onChange={(e) => handleDimensionChange('west', parseFloat(e.target.value))} />
                    </div>
                )}
            </div>

            {/* GROUP 3: Building Structure */}
            <div className="space-y-4 border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0 md:pr-4">
                <div className="grid grid-cols-2 gap-2">
                     <div>
                        <label className={labelClass}><Building className="w-3.5 h-3.5" /> Type</label>
                        <select className={inputClass} value={params.projectType} onChange={(e) => handleChange('projectType', e.target.value as ProjectType)}>
                            {Object.values(ProjectType).map((t) => (<option key={t} value={t}>{t}</option>))}
                        </select>
                     </div>
                     <div>
                        <label className={labelClass}><ArrowUpFromLine className="w-3.5 h-3.5" /> Stories</label>
                        <input type="number" className={inputClass} value={params.proposedStories} onChange={(e) => handleChange('proposedStories', parseInt(e.target.value) || 1)} />
                     </div>
                </div>
                <div>
                    <label className={labelClass}><LayoutGrid className="w-3.5 h-3.5" /> Units / Floor</label>
                    <select className={inputClass} value={params.unitsPerFloor} onChange={(e) => handleChange('unitsPerFloor', parseInt(e.target.value))}>
                        <option value={1}>1 Unit (Single)</option>
                        <option value={2}>2 Units (Type A/B)</option>
                        <option value={3}>3 Units</option>
                        <option value={4}>4 Units</option>
                    </select>
                </div>
            </div>

            {/* GROUP 4: Road Configuration */}
            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                 <div className="flex justify-between items-center mb-2">
                     <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                        <ArrowRight className="w-3.5 h-3.5" /> Roads
                     </label>
                     <button onClick={addRoad} disabled={params.roads.length >= 4} className="text-[10px] font-bold bg-blue-600 hover:bg-blue-500 text-white px-2 py-0.5 rounded transition-colors flex items-center gap-1">
                         <Plus className="w-3 h-3" /> Add
                     </button>
                 </div>
                 
                 <div className="space-y-2 max-h-[100px] overflow-y-auto custom-scrollbar">
                     {params.roads.map((road) => (
                         <div key={road.id} className="flex gap-1 items-center bg-white p-1 rounded border border-slate-200 shadow-sm">
                             <select className="bg-transparent text-slate-700 text-[10px] font-bold border-none focus:ring-0 w-20 py-0" value={road.direction} onChange={(e) => updateRoad(road.id, 'direction', e.target.value)}>
                                {Object.values(FacingDirection).map(d => (<option key={d} value={d} disabled={params.roads.some(r => r.direction === d && r.id !== road.id)}>{d}</option>))}
                             </select>
                             <div className="h-4 w-[1px] bg-slate-200"></div>
                             <input type="number" value={road.width} onChange={(e) => updateRoad(road.id, 'width', parseFloat(e.target.value))} className="w-12 text-slate-900 text-[10px] font-bold border-none focus:ring-0 py-0 text-right" />
                             <span className="text-[9px] text-slate-400 mr-1">ft</span>
                             <button onClick={() => removeRoad(road.id)} className="text-slate-400 hover:text-red-500 ml-auto"><Trash2 className="w-3 h-3" /></button>
                         </div>
                     ))}
                     {params.roads.length === 0 && <p className="text-[10px] text-red-400 text-center py-1">Required</p>}
                 </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default InputForm;