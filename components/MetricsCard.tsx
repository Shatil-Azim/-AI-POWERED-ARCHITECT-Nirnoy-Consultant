import React from 'react';
import { CalculationResult } from '../types';
import { Scale, Layers, Maximize, ShieldCheck, AlertTriangle, ChevronRight } from 'lucide-react';

interface MetricsCardProps {
  metrics: CalculationResult;
  onViewReport?: () => void;
}

const MetricsCard: React.FC<MetricsCardProps> = ({ metrics, onViewReport }) => {
  const isCompliant = metrics.projectedTotalAreaSqFt <= metrics.maxBuildableAreaSqFt;
  const usagePercent = (metrics.projectedTotalAreaSqFt / metrics.maxBuildableAreaSqFt) * 100;
  
  const isSetbackLimited = metrics.limitingFactor === 'Setback Constraints';

  // Helper for clean cards
  const Card = ({ title, value, sub, icon: Icon, colorClass, borderClass, footer }: any) => (
      <div className={`bg-white rounded-xl p-5 border shadow-sm flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow ${borderClass}`}>
          <div className={`absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500`}>
             <Icon className={`w-16 h-16 ${colorClass}`} />
          </div>
          
          <div>
              <div className="flex items-center gap-2 mb-2">
                  <div className={`p-1.5 rounded-lg ${colorClass.replace('text-', 'bg-').replace('600', '100')}`}>
                      <Icon className={`w-4 h-4 ${colorClass}`} />
                  </div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{title}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                  <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
                  {sub && <span className="text-sm font-medium text-slate-400">{sub}</span>}
              </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-slate-50">
             {footer}
          </div>
      </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* FAR Card */}
      <Card 
        title="Floor Area Ratio"
        value={metrics.far.toFixed(2)}
        icon={Scale}
        colorClass="text-blue-600"
        borderClass="border-blue-100"
        footer={
            <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Max Allowable</span>
                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">Limit: {metrics.far}</span>
            </div>
        }
      />

      {/* Coverage Card */}
      <Card 
        title="Ground Coverage"
        value={metrics.maxGroundCoverageSqFt.toFixed(0)}
        sub="sft"
        icon={Maximize}
        colorClass={isSetbackLimited ? "text-amber-600" : "text-emerald-600"}
        borderClass={isSetbackLimited ? "border-amber-100" : "border-emerald-100"}
        footer={
            <div className="flex flex-col gap-1">
                 <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Percentage</span>
                    <span className="font-bold text-slate-700">{metrics.maxGroundCoveragePercent}%</span>
                 </div>
                 {isSetbackLimited && <span className="text-[9px] text-amber-600 font-bold">⚠ Restricted by Setbacks</span>}
            </div>
        }
      />

      {/* Built Area Card */}
      <Card 
        title="Proposed Built Area"
        value={(metrics.projectedTotalAreaSqFt / 1000).toFixed(1) + 'k'}
        sub="sft"
        icon={Layers}
        colorClass={!isCompliant ? "text-red-600" : "text-purple-600"}
        borderClass={!isCompliant ? "border-red-200" : "border-purple-100"}
        footer={
            <div className="space-y-1.5">
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${!isCompliant ? 'bg-red-500' : 'bg-purple-500'}`} style={{ width: `${Math.min(usagePercent, 100)}%` }}></div>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>Used: {usagePercent.toFixed(0)}%</span>
                    <span>Max: {(metrics.maxBuildableAreaSqFt / 1000).toFixed(1)}k</span>
                </div>
            </div>
        }
      />

      {/* Status Card */}
      <div className={`rounded-xl p-5 border shadow-sm flex flex-col justify-between relative overflow-hidden transition-colors ${!isCompliant ? 'bg-red-600 border-red-700 text-white' : 'bg-emerald-600 border-emerald-700 text-white'}`}>
         <div className="absolute top-0 right-0 p-4 opacity-20">
             {!isCompliant ? <AlertTriangle className="w-16 h-16 text-white" /> : <ShieldCheck className="w-16 h-16 text-white" />}
         </div>
         
         <div>
             <div className="flex items-center gap-2 mb-2">
                  <div className="p-1.5 rounded-lg bg-white/20">
                      {!isCompliant ? <AlertTriangle className="w-4 h-4 text-white" /> : <ShieldCheck className="w-4 h-4 text-white" />}
                  </div>
                  <span className="text-xs font-bold text-white/80 uppercase tracking-wide">Compliance</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">
                  {isCompliant ? "Passed" : "Failed"}
              </h3>
              <p className="text-xs text-white/70">
                  {isCompliant ? "Design meets BNBC codes" : "Exceeds FAR limits"}
              </p>
         </div>

         <button 
            onClick={onViewReport}
            className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between group cursor-pointer hover:bg-white/10 rounded px-1 -mx-1 transition-colors"
         >
             <span className="text-xs font-medium text-white/90 group-hover:text-white">View Full Report</span>
             <ChevronRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
         </button>
      </div>
    </div>
  );
};

export default MetricsCard;