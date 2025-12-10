import React from 'react';
import { CalculationResult, ProjectParams, FacingDirection } from '../types';
import { BookOpen } from 'lucide-react';

interface SetbackVisualizerProps {
  metrics: CalculationResult;
  params: ProjectParams;
}

const SetbackVisualizer: React.FC<SetbackVisualizerProps> = ({ metrics, params }) => {
  const { setbacks, setbackRationale, estimatedPlotDimensions, maxGroundCoverageSqFt } = metrics;
  
  // Dimensions
  const n = estimatedPlotDimensions.n || 60;
  const s = estimatedPlotDimensions.s || 60;
  const e = estimatedPlotDimensions.e || 80;
  const w = estimatedPlotDimensions.w || 80;

  // Viewport setup for SVG
  const svgSize = 350;
  const padding = 60; 
  const drawArea = svgSize - (padding * 2);
  
  // Scaling: Ensure the largest dimension fits within the draw area
  const maxW = Math.max(n, s);
  const maxH = Math.max(e, w);
  const scale = Math.min(drawArea / maxW, drawArea / maxH);
  
  // Center point
  const cx = svgSize / 2;
  const cy = svgSize / 2;

  // Calculate Corners individually to support irregular shapes
  // We center the North and South sides horizontally.
  // We center the West and East sides vertically based on their specific lengths.
  
  // North-West Corner
  const pNW = { 
      x: cx - (n * scale) / 2, 
      y: cy - (w * scale) / 2 
  };
  
  // North-East Corner
  const pNE = { 
      x: cx + (n * scale) / 2, 
      y: cy - (e * scale) / 2 
  };
  
  // South-West Corner
  const pSW = { 
      x: cx - (s * scale) / 2, 
      y: cy + (w * scale) / 2 
  };
  
  // South-East Corner
  const pSE = { 
      x: cx + (s * scale) / 2, 
      y: cy + (e * scale) / 2 
  };

  // Plot Polygon String
  const plotPoly = `${pNW.x},${pNW.y} ${pNE.x},${pNE.y} ${pSE.x},${pSE.y} ${pSW.x},${pSW.y}`;

  // Setbacks - Apply offsets
  // Note: This simple offset approximation assumes corners are roughly 90 degrees. 
  // For highly skewed plots, true geometric inset would be required, but this suffices for schematic visualization.
  const sbN = setbacks.north * scale;
  const sbS = setbacks.south * scale;
  const sbE = setbacks.east * scale;
  const sbW = setbacks.west * scale;

  const bNW = { x: pNW.x + sbW, y: pNW.y + sbN };
  const bNE = { x: pNE.x - sbE, y: pNE.y + sbN };
  const bSW = { x: pSW.x + sbW, y: pSW.y - sbS };
  const bSE = { x: pSE.x - sbE, y: pSE.y - sbS };

  const buildPoly = `${bNW.x},${bNW.y} ${bNE.x},${bNE.y} ${bSE.x},${bSE.y} ${bSW.x},${bSW.y}`;

  // --- Road Geometry Generation ---
  const roadWidthPx = 25; 
  const getRoadPoly = (side: FacingDirection) => {
      if (side === FacingDirection.NORTH) {
          return `${pNW.x},${pNW.y - roadWidthPx} ${pNE.x},${pNE.y - roadWidthPx} ${pNE.x},${pNE.y} ${pNW.x},${pNW.y}`;
      }
      if (side === FacingDirection.SOUTH) {
          return `${pSW.x},${pSW.y} ${pSE.x},${pSE.y} ${pSE.x},${pSE.y + roadWidthPx} ${pSW.x},${pSW.y + roadWidthPx}`;
      }
      if (side === FacingDirection.WEST) {
          return `${pNW.x - roadWidthPx},${pNW.y} ${pNW.x},${pNW.y} ${pSW.x},${pSW.y} ${pSW.x - roadWidthPx},${pSW.y}`;
      }
      if (side === FacingDirection.EAST) {
          return `${pNE.x},${pNE.y} ${pNE.x + roadWidthPx},${pNE.y} ${pSE.x + roadWidthPx},${pSE.y} ${pSE.x},${pSE.y}`;
      }
      return '';
  };

  // --- Label Positioning (Midpoints with slant correction) ---
  const midN = { x: (pNW.x + pNE.x) / 2, y: (pNW.y + pNE.y) / 2 - 10 };
  const midS = { x: (pSW.x + pSE.x) / 2, y: (pSW.y + pSE.y) / 2 + 18 };
  const midW = { x: (pNW.x + pSW.x) / 2 - 12, y: (pNW.y + pSW.y) / 2 };
  const midE = { x: (pNE.x + pSE.x) / 2 + 12, y: (pNE.y + pSE.y) / 2 };

  // Get Active Roads
  const roads = params.roads || [];
  const roadN = roads.find(r => r.direction === FacingDirection.NORTH);
  const roadS = roads.find(r => r.direction === FacingDirection.SOUTH);
  const roadE = roads.find(r => r.direction === FacingDirection.EAST);
  const roadW = roads.find(r => r.direction === FacingDirection.WEST);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1 h-6 bg-purple-600 rounded-full block"></span>
            Plot Geometry & Setbacks
        </h3>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">North Up</span>
      </div>

      {/* SVG Container */}
      <div className="flex-grow flex flex-col items-center justify-center bg-slate-50/50 rounded-lg border border-slate-200 border-dashed p-4 relative overflow-hidden min-h-[350px]">
         <svg viewBox={`0 0 ${svgSize} ${svgSize}`} className="w-full h-auto max-w-[350px]">
             
             {/* Draw Roads */}
             {roadN && <polygon points={getRoadPoly(FacingDirection.NORTH)} fill="#64748b" opacity="0.3" />}
             {roadS && <polygon points={getRoadPoly(FacingDirection.SOUTH)} fill="#64748b" opacity="0.3" />}
             {roadW && <polygon points={getRoadPoly(FacingDirection.WEST)} fill="#64748b" opacity="0.3" />}
             {roadE && <polygon points={getRoadPoly(FacingDirection.EAST)} fill="#64748b" opacity="0.3" />}

             {/* Road Labels */}
             {roadN && <text x={midN.x} y={midN.y - 15} textAnchor="middle" fontSize="9" fill="#475569" fontWeight="bold">ROAD ({roadN.width}ft)</text>}
             {roadS && <text x={midS.x} y={midS.y + 15} textAnchor="middle" fontSize="9" fill="#475569" fontWeight="bold">ROAD ({roadS.width}ft)</text>}
             {roadW && <text x={midW.x - 15} y={midW.y} textAnchor="middle" fontSize="9" fill="#475569" fontWeight="bold" transform={`rotate(-90, ${midW.x - 15}, ${midW.y})`}>ROAD ({roadW.width}ft)</text>}
             {roadE && <text x={midE.x + 15} y={midE.y} textAnchor="middle" fontSize="9" fill="#475569" fontWeight="bold" transform={`rotate(90, ${midE.x + 15}, ${midE.y})`}>ROAD ({roadE.width}ft)</text>}

             {/* Plot Shape */}
             <polygon points={plotPoly} fill="#f0fdf4" stroke="#16a34a" strokeWidth="2" />
             
             {/* Setback Lines (Dashed Guide) */}
             <line x1={pNW.x} y1={pNW.y} x2={bNW.x} y2={bNW.y} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3" />
             <line x1={pNE.x} y1={pNE.y} x2={bNE.x} y2={bNE.y} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3" />
             <line x1={pSW.x} y1={pSW.y} x2={bSW.x} y2={bSW.y} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3" />
             <line x1={pSE.x} y1={pSE.y} x2={bSE.x} y2={bSE.y} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3" />

             {/* Buildable Shape */}
             <polygon points={buildPoly} fill="rgba(79, 70, 229, 0.1)" stroke="#4f46e5" strokeWidth="2" />

             {/* Dimension Labels (All 4 Sides) */}
             <text x={midN.x} y={midN.y} textAnchor="middle" fontSize="10" fill="#64748b" fontWeight="bold">{n.toFixed(1)}'</text>
             <text x={midS.x} y={midS.y} textAnchor="middle" fontSize="10" fill="#64748b" fontWeight="bold">{s.toFixed(1)}'</text>
             <text x={midW.x} y={midW.y} textAnchor="end" fontSize="10" fill="#64748b" fontWeight="bold">{w.toFixed(1)}'</text>
             <text x={midE.x} y={midE.y} textAnchor="start" fontSize="10" fill="#64748b" fontWeight="bold">{e.toFixed(1)}'</text>

             {/* Setback Value Labels (Internal) */}
             {/* Position them relative to the buildable box lines */}
             <text x={cx} y={bNW.y - 6} textAnchor="middle" fontSize="9" fill="#dc2626" fontWeight="bold">{setbacks.north.toFixed(2)}'</text>
             <text x={cx} y={bSW.y + 12} textAnchor="middle" fontSize="9" fill="#dc2626" fontWeight="bold">{setbacks.south.toFixed(2)}'</text>
             <text x={bNW.x + 8} y={cy} textAnchor="start" fontSize="9" fill="#dc2626" fontWeight="bold">{setbacks.west.toFixed(2)}'</text>
             <text x={bNE.x - 8} y={cy} textAnchor="end" fontSize="9" fill="#dc2626" fontWeight="bold">{setbacks.east.toFixed(2)}'</text>

             {/* Center Area Label */}
             <text x={cx} y={cy} textAnchor="middle" fontSize="12" fill="#1e293b" fontWeight="bold">
                 {maxGroundCoverageSqFt.toFixed(0)} sft
             </text>
             <text x={cx} y={cy + 12} textAnchor="middle" fontSize="8" fill="#64748b">
                 BUILDABLE FOOTPRINT
             </text>
         </svg>
      </div>
      
      {/* Rationale List */}
      <div className="mt-4 border-t border-slate-100 pt-3">
          <h4 className="text-xs font-bold text-slate-900 mb-2 flex items-center gap-1">
              <BookOpen className="w-3 h-3" /> Setback Rationale (Rule Check)
          </h4>
          <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
              {['north', 'south', 'east', 'west'].map((dir) => {
                  const d = dir as keyof typeof setbacks;
                  return (
                    <div key={dir} className="grid grid-cols-[50px_1fr] gap-3 text-[10px] items-start border-b last:border-0 border-slate-200 pb-2 last:pb-0">
                        <div className="flex flex-col items-center pt-0.5">
                            <span className="font-bold text-slate-600 uppercase">{dir}</span>
                            <span className="font-bold text-red-600 bg-red-50 px-1 rounded">{setbacks[d].toFixed(2)} ft</span>
                        </div>
                        <div className="text-slate-500 leading-tight">
                            {setbackRationale[d]}
                        </div>
                    </div>
                  );
              })}
          </div>
      </div>
    </div>
  );
};

export default SetbackVisualizer;