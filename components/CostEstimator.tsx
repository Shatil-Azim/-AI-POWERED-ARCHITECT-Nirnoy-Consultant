import React from 'react';
import { CalculationResult, FinishQuality, ProjectParams } from '../types';
import { Calculator, BrickWall, Hammer, DollarSign, Grid, PaintBucket, Mountain, Truck } from 'lucide-react';

interface CostEstimatorProps {
  metrics: CalculationResult;
  params: ProjectParams;
  onChange: (newParams: ProjectParams) => void;
}

const CostEstimator: React.FC<CostEstimatorProps> = ({ metrics, params, onChange }) => {
  const estimate = metrics.construction;
  const quality = params.finishQuality || FinishQuality.STANDARD;
  const usableBuildableArea = metrics.projectedTotalAreaSqFt;
  const isOverLimit = usableBuildableArea > metrics.maxBuildableAreaSqFt;

  const handleQualityChange = (newQuality: FinishQuality) => {
    onChange({ ...params, finishQuality: newQuality });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(amount);
  };

  const formatNumber = (num: number) => new Intl.NumberFormat('en-US').format(num);
  const formatDecimal = (num: number) => num % 1 === 0 ? num.toString() : num.toFixed(2);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between mb-6 gap-3">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1 h-6 bg-orange-500 rounded-full block"></span>
            Construction
        </h3>
        {/* Buttons hidden in print */}
        <div className="flex bg-slate-100 rounded-lg p-1 print:hidden self-start xl:self-auto overflow-x-auto max-w-full">
            {Object.values(FinishQuality).map((q) => (
                <button
                    key={q}
                    onClick={() => handleQualityChange(q)}
                    className={`px-2 py-1 text-[10px] font-medium rounded-md transition-all whitespace-nowrap ${
                        quality === q 
                        ? 'bg-white text-slate-900 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                    {q}
                </button>
            ))}
        </div>
      </div>

      {/* Main Budget Card */}
      <div className="bg-slate-900 rounded-xl p-5 text-white mb-6 relative overflow-hidden print:bg-white print:text-black print:border-2 print:border-slate-300 print:shadow-none">
        <div className="absolute top-0 right-0 p-4 opacity-10 print:opacity-0">
            <Calculator className="w-20 h-20" />
        </div>
        <div className="relative z-10">
            <p className="text-slate-400 text-xs font-medium mb-1 print:text-slate-600">Total Budget</p>
            <h2 className="text-2xl xl:text-3xl font-bold mb-2 tracking-tight text-white print:text-black">
                {formatCurrency(estimate.totalCost)}
            </h2>
            <div className="flex flex-col xl:flex-row xl:items-center gap-1 xl:gap-2 text-xs text-slate-400 print:text-slate-700">
                <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700 print:bg-slate-100 print:border-slate-300 w-fit">
                    {formatCurrency(estimate.costPerSqFt)} / sft
                </span>
                <span>Area: {formatNumber(Math.floor(usableBuildableArea))} sft</span>
            </div>
        </div>
      </div>

      {isOverLimit && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <div className="bg-red-100 p-1 rounded-full text-red-600 mt-0.5 flex-shrink-0">
                  <DollarSign className="w-3 h-3" />
              </div>
              <p className="text-[10px] text-red-700 leading-relaxed">
                  <strong>Warning:</strong> Cost for {params.proposedStories} stories. Exceeds FAR limit.
              </p>
          </div>
      )}

      {/* Material Grid - Responsive for 3-Column Parent Layout */}
      {/* Since parent is 1/3 width, we default to 2 cols to fit content nicely */}
      <div className="grid grid-cols-2 xl:grid-cols-2 gap-3 mb-2 print:grid print:grid-cols-4">
         {/* Bricks */}
         <div className="bg-orange-50 p-2.5 rounded-lg border border-orange-100 print:border-slate-200 print:bg-white">
            <div className="flex items-center gap-1.5 mb-1">
                <BrickWall className="w-3.5 h-3.5 text-orange-600" />
                <span className="text-[9px] font-bold text-orange-800 uppercase">Bricks</span>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-none">{formatNumber(estimate.materials.bricks)}</p>
         </div>
         {/* Steel */}
         <div className="bg-blue-50 p-2.5 rounded-lg border border-blue-100 print:border-slate-200 print:bg-white">
            <div className="flex items-center gap-1.5 mb-1">
                <Hammer className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-[9px] font-bold text-blue-800 uppercase">Steel</span>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-none">{formatDecimal(estimate.materials.steel)} T</p>
         </div>
         {/* Cement */}
         <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-200 print:border-slate-200 print:bg-white">
            <div className="flex items-center gap-1.5 mb-1">
                <Truck className="w-3.5 h-3.5 text-gray-600" />
                <span className="text-[9px] font-bold text-gray-800 uppercase">Cement</span>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-none">{formatNumber(estimate.materials.cement)}</p>
         </div>
         {/* Sand */}
         <div className="bg-amber-50 p-2.5 rounded-lg border border-amber-100 print:border-slate-200 print:bg-white">
            <div className="flex items-center gap-1.5 mb-1">
                <Mountain className="w-3.5 h-3.5 text-amber-600" />
                <span className="text-[9px] font-bold text-amber-800 uppercase">Sand</span>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-none">{formatNumber(estimate.materials.sand)}</p>
         </div>
         {/* Stone */}
         <div className="bg-slate-100 p-2.5 rounded-lg border border-slate-200 print:border-slate-200 print:bg-white">
            <div className="flex items-center gap-1.5 mb-1">
                <Grid className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-[9px] font-bold text-slate-800 uppercase">Stone</span>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-none">{formatNumber(estimate.materials.stone)}</p>
         </div>
         {/* Tiles */}
         <div className="bg-cyan-50 p-2.5 rounded-lg border border-cyan-100 print:border-slate-200 print:bg-white">
            <div className="flex items-center gap-1.5 mb-1">
                <Grid className="w-3.5 h-3.5 text-cyan-600" />
                <span className="text-[9px] font-bold text-cyan-800 uppercase">Tiles</span>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-none">{formatNumber(estimate.materials.tiles)}</p>
         </div>
         {/* Paint */}
         <div className="bg-purple-50 p-2.5 rounded-lg border border-purple-100 print:border-slate-200 print:bg-white">
            <div className="flex items-center gap-1.5 mb-1">
                <PaintBucket className="w-3.5 h-3.5 text-purple-600" />
                <span className="text-[9px] font-bold text-purple-800 uppercase">Paint</span>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-none">{formatNumber(estimate.materials.paint)} L</p>
         </div>
      </div>
    </div>
  );
};

export default CostEstimator;