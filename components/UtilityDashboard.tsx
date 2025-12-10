import React from 'react';
import { CalculationResult } from '../types';
import { Car, Droplets, Zap, Component, BoxSelect, ArrowDownSquare, Power, ArrowUpCircle } from 'lucide-react';

interface UtilityDashboardProps {
  metrics: CalculationResult;
}

const UtilityDashboard: React.FC<UtilityDashboardProps> = ({ metrics }) => {
  const { utility, mep, structural } = metrics;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1 h-6 bg-cyan-500 rounded-full block"></span>
            MEP & Utility Specs
        </h3>
        <span className="text-[10px] font-bold text-cyan-600 bg-cyan-50 px-2 py-1 rounded uppercase tracking-wider">
            Engineering Data
        </span>
      </div>

      <div className="space-y-6">

        {/* 1. Structural */}
        <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                <Component className="w-3 h-3" /> Structural
            </h4>
            <div className="bg-slate-800 rounded-lg p-3 text-white">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Foundation Type</p>
                        <p className="text-sm font-bold text-white leading-tight">{structural.foundationType}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Slab System</p>
                        <p className="text-sm font-bold text-white leading-tight">{structural.slabSystem}</p>
                    </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-700 flex justify-between items-center">
                    <span className="text-[10px] text-slate-400">Est. Columns: <strong className="text-white">{structural.approxColumnCount}</strong></span>
                    <span className="text-[10px] text-slate-400">Grid: <strong className="text-white">{structural.suggestedGridSpanFt}</strong></span>
                </div>
            </div>
        </div>

        {/* 2. Mechanical (Lift) & Electrical */}
        <div className="grid grid-cols-2 gap-4">
            {/* Electrical */}
            <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-100">
                <h4 className="text-xs font-bold text-yellow-700 uppercase mb-2 flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Electrical
                </h4>
                <div className="space-y-2">
                     <div>
                         <p className="text-[10px] text-yellow-600 font-bold uppercase">Connected Load</p>
                         <p className="text-sm font-bold text-slate-900">{mep.electrical.totalConnectedLoadKw} KW</p>
                     </div>
                     <div>
                         <p className="text-[10px] text-yellow-600 font-bold uppercase">Substation</p>
                         <p className={`text-xs font-bold ${mep.electrical.substationRequired ? 'text-red-600' : 'text-slate-500'}`}>
                             {mep.electrical.substationRequired ? 'REQUIRED' : 'NOT REQ'}
                         </p>
                     </div>
                     <div>
                         <p className="text-[10px] text-yellow-600 font-bold uppercase">Generator</p>
                         <p className="text-xs font-bold text-slate-900">{mep.electrical.estimatedGeneratorKva} kVA</p>
                     </div>
                </div>
            </div>

            {/* Mechanical / Lift */}
            <div className="bg-indigo-50 rounded-lg p-3 border border-indigo-100">
                <h4 className="text-xs font-bold text-indigo-700 uppercase mb-2 flex items-center gap-1">
                    <ArrowUpCircle className="w-3 h-3" /> Mechanical
                </h4>
                 <div className="space-y-2">
                     <div>
                         <p className="text-[10px] text-indigo-600 font-bold uppercase">Lifts / Elevators</p>
                         <p className="text-sm font-bold text-slate-900">{mep.mechanical.liftCount} Nos.</p>
                     </div>
                     <div>
                         <p className="text-[10px] text-indigo-600 font-bold uppercase">Capacity</p>
                         <p className="text-xs font-bold text-slate-900">{mep.mechanical.liftCapacityPersons} Persons</p>
                     </div>
                     {mep.mechanical.liftNote && (
                         <div className="pt-1 border-t border-indigo-200">
                             <p className="text-[9px] text-indigo-500 font-medium italic">{mep.mechanical.liftNote}</p>
                         </div>
                     )}
                </div>
            </div>
        </div>

        {/* 3. Plumbing (Water Tanks) */}
        <div>
             <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                <Droplets className="w-3 h-3" /> Water Reservoirs
            </h4>
            <div className="bg-cyan-50 border border-cyan-100 rounded-lg p-3">
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white p-2 rounded border border-cyan-100">
                        <p className="text-[10px] text-cyan-800 font-bold uppercase mb-1">Underground (UG)</p>
                        <p className="text-lg font-bold text-slate-900 leading-none">{mep.plumbing.undergroundTankLiters.toLocaleString()} L</p>
                        <div className="mt-2 flex items-center gap-1 text-xs text-slate-600 bg-cyan-50 px-1.5 py-0.5 rounded">
                            <BoxSelect className="w-3 h-3" />
                            <strong>{mep.plumbing.ugTankDims.lengthFt}' x {mep.plumbing.ugTankDims.widthFt}' x {mep.plumbing.ugTankDims.depthFt}'</strong>
                        </div>
                    </div>
                    <div className="bg-white p-2 rounded border border-cyan-100">
                        <p className="text-[10px] text-cyan-800 font-bold uppercase mb-1">Overhead (OH)</p>
                        <p className="text-lg font-bold text-slate-900 leading-none">{mep.plumbing.overheadTankLiters.toLocaleString()} L</p>
                         <div className="mt-2 flex items-center gap-1 text-xs text-slate-600 bg-cyan-50 px-1.5 py-0.5 rounded">
                            <BoxSelect className="w-3 h-3" />
                            <strong>{mep.plumbing.ohTankDims.lengthFt}' x {mep.plumbing.ohTankDims.widthFt}' x {mep.plumbing.ohTankDims.depthFt}'</strong>
                        </div>
                    </div>
                </div>
                <div className="mt-2 text-center flex justify-between px-2">
                     <span className="text-[10px] font-bold text-slate-500">Pump Power: <span className="text-slate-900">{mep.plumbing.suggestedPumpHp} HP</span></span>
                     <span className="text-[10px] font-bold text-slate-500">Demand: <span className="text-slate-900">{mep.plumbing.dailyWaterDemand.toLocaleString()} L/day</span></span>
                </div>
            </div>
        </div>

        {/* 4. Parking */}
        <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-bold text-slate-700 uppercase">Parking Strategy</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded text-white ${utility.parkingStrategy.includes('Basement') ? 'bg-orange-500' : 'bg-green-500'}`}>
                    {utility.parkingStrategy}
                </span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
                <span>Required: <strong>{utility.requiredParking}</strong></span>
                <span>Ground Capacity: <strong>~{utility.parkingCapacityGround}</strong></span>
            </div>
             {utility.parkingStrategy.includes('Basement') && (
                 <p className="mt-2 text-[10px] text-orange-600 flex items-center gap-1">
                     <ArrowDownSquare className="w-3 h-3" /> Semi-basement recommended.
                 </p>
             )}
        </div>

      </div>
    </div>
  );
};

export default UtilityDashboard;