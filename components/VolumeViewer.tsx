import React from 'react';
import { CalculationResult, FacingDirection } from '../types';
import { Cuboid, Compass } from 'lucide-react';

interface VolumeViewerProps {
  metrics: CalculationResult;
  stories: number;
  facing: FacingDirection;
}

const VolumeViewer: React.FC<VolumeViewerProps> = ({ metrics, stories, facing }) => {
  // Scaling factors for the 3D CSS Visualization
  const plotWidth = 180; // Base CSS pixels
  const plotDepth = plotWidth * 1.5;
  
  // Calculate relative building dimensions based on coverage
  // This is a visual approximation
  const coverageRatio = metrics.maxGroundCoverageSqFt / metrics.landAreaSqFt;
  const buildingWidth = plotWidth * Math.sqrt(coverageRatio) * 0.9; 
  const buildingDepth = plotDepth * Math.sqrt(coverageRatio) * 0.9;
  
  // Height scaling
  const floorHeight = 12; // pixels per floor
  const buildingHeight = Math.max(20, stories * floorHeight);

  // Road position calculation
  let rotation = 0;
  switch (facing) {
    case FacingDirection.SOUTH: rotation = 0; break;
    case FacingDirection.EAST: rotation = 90; break;
    case FacingDirection.NORTH: rotation = 180; break;
    case FacingDirection.WEST: rotation = -90; break;
    default: rotation = 0;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1 h-6 bg-indigo-500 rounded-full block"></span>
            3D Volumetric View
        </h3>
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
             <Cuboid className="w-4 h-4" /> Massing Model
        </div>
      </div>

      <div className="flex-grow flex items-center justify-center perspective-container min-h-[300px] bg-gradient-to-b from-slate-50 to-slate-100 rounded-lg border border-slate-200 relative">
        
        {/* 3D Scene Container */}
        <div className="scene relative" style={{ transform: `rotateX(60deg) rotateZ(${rotation}deg)` }}>
            
            {/* The Plot (Ground) */}
            <div 
                className="absolute bg-emerald-50/80 border-2 border-emerald-200 shadow-sm"
                style={{ 
                    width: plotWidth, 
                    height: plotDepth,
                    transform: 'translate(-50%, -50%)',
                    left: '50%',
                    top: '50%'
                }}
            >
                <div className="w-full h-full opacity-30 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:10px_10px]"></div>
            </div>

            {/* The Building Mass */}
            <div 
                className="absolute top-1/2 left-1/2"
                style={{
                    width: buildingWidth,
                    height: buildingDepth,
                    transform: `translate(-50%, -50%) translateZ(${buildingHeight / 2}px)`,
                    transformStyle: 'preserve-3d'
                }}
            >
                {/* Roof */}
                <div className="absolute inset-0 bg-white border border-indigo-200 flex items-center justify-center shadow-inner" style={{ transform: `translateZ(${buildingHeight/2}px)` }}>
                    <span className="text-[10px] font-bold text-indigo-300 -rotate-90">G+{stories}</span>
                </div>
                
                {/* Front Face */}
                <div className="absolute bottom-0 left-0 w-full bg-indigo-50 border border-indigo-200" 
                     style={{ height: buildingHeight, transform: `rotateX(-90deg) translateZ(${buildingDepth}px)`, transformOrigin: 'bottom' }}>
                    {/* Windows Pattern */}
                    <div className="w-full h-full opacity-20 bg-[linear-gradient(transparent_90%,#4f46e5_90%)] [background-size:100%_12px]"></div>
                </div>

                {/* Back Face */}
                <div className="absolute top-0 left-0 w-full bg-indigo-100 border border-indigo-200" 
                     style={{ height: buildingHeight, transform: `rotateX(-90deg) rotateY(180deg) translateZ(0px)`, transformOrigin: 'top' }}></div>

                {/* Right Face */}
                <div className="absolute right-0 top-0 h-full bg-indigo-200 border border-indigo-300" 
                     style={{ width: buildingHeight, transform: `rotateY(90deg) translateZ(${buildingWidth}px)`, transformOrigin: 'right' }}></div>

                {/* Left Face */}
                <div className="absolute left-0 top-0 h-full bg-indigo-100 border border-indigo-200" 
                     style={{ width: buildingHeight, transform: `rotateY(-90deg) translateZ(0px)`, transformOrigin: 'left' }}></div>
            </div>

            {/* Road Indicator */}
            <div 
                className="absolute bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold tracking-widest"
                style={{
                    width: plotWidth * 1.2,
                    height: 40,
                    bottom: -60, // Position relative to plot center... simplified
                    left: '50%',
                    transform: 'translate(-50%, 0)',
                    top: plotDepth / 2 + 20
                }}
            >
                ROAD
            </div>
            
        </div>

        {/* Compass Overlay */}
        <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur p-2 rounded-full border border-slate-200 shadow-sm flex flex-col items-center gap-1">
            <Compass className="w-6 h-6 text-slate-400" />
            <span className="text-[10px] font-bold text-slate-600">{facing}</span>
        </div>

      </div>

      <style>{`
        .perspective-container {
            perspective: 1000px;
        }
        .scene {
            transform-style: preserve-3d;
            transition: transform 1s ease-in-out;
        }
      `}</style>
      
      <div className="mt-4 text-center">
          <p className="text-xs text-slate-400">
              *Conceptual Massing. Actual shape depends on floor plan.
          </p>
      </div>
    </div>
  );
};

export default VolumeViewer;