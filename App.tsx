import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import InputForm from './components/InputForm';
import MetricsCard from './components/MetricsCard';
import SetbackVisualizer from './components/SetbackVisualizer';
import ZoningVisualizer from './components/ZoningVisualizer';
import Checklist from './components/Checklist';
import AiConsultant from './components/AiConsultant';
import CostEstimator from './components/CostEstimator';
import UtilityDashboard from './components/UtilityDashboard';
import UnitMix from './components/UnitMix';
import AuthorityGuide from './components/AuthorityGuide';
import FinancialAnalyzer from './components/FinancialAnalyzer';
import PrintReport from './components/PrintReport';
import { ProjectParams, ProjectType, CalculationResult, FacingDirection, FinishQuality, PlotMode } from './types';
import { calculateBuildingMetrics, getInitialChecklist } from './utils/bnbcLogic';
import { Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const defaultParams: ProjectParams = {
    clientName: '',
    city: 'Dhaka',
    areaZone: 'Bashundhara',
    plotMode: PlotMode.AREA_BASED,
    landAreaKatha: 5,
    plotDimensions: { north: 60, south: 60, east: 60, west: 60 },
    projectType: ProjectType.RESIDENTIAL,
    proposedStories: 6,
    finishQuality: FinishQuality.STANDARD,
    unitsPerFloor: 1, 
    roads: [
        { id: 'default-1', direction: FacingDirection.SOUTH, width: 25 }
    ]
  };

  const [params, setParams] = useState<ProjectParams>(() => {
    try {
        const saved = localStorage.getItem('nirnoy_project_params');
        if (saved) {
            const parsed = JSON.parse(saved);
            const merged = { ...defaultParams, ...parsed };
            if (!merged.clientName) merged.clientName = ''; 
            if (!merged.plotDimensions) merged.plotDimensions = defaultParams.plotDimensions;
            if (!merged.roads || !Array.isArray(merged.roads)) merged.roads = defaultParams.roads;
            if (!merged.plotMode) merged.plotMode = PlotMode.AREA_BASED;
            return merged;
        }
        return defaultParams;
    } catch (e) {
        return defaultParams;
    }
  });

  const [metrics, setMetrics] = useState<CalculationResult | null>(null);
  const [unitAreas, setUnitAreas] = useState<number[]>([]);
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    localStorage.setItem('nirnoy_project_params', JSON.stringify(params));
    const safeParams = { ...params };
    if (safeParams.roads.length === 0) {
        safeParams.roads = [{ id: 'fallback', direction: FacingDirection.NORTH, width: 20 }];
    }
    const results = calculateBuildingMetrics(safeParams);
    setMetrics(results);

    // Initialize or Reset Unit Areas when major parameters change
    setUnitAreas(prev => {
        const count = safeParams.unitsPerFloor || 1;
        const total = results.maxGroundCoverageSqFt;
        const avg = Math.floor(total / count);
        
        // If unit count changed or total area changed significantly (>10 sqft), reset distribution
        const currentTotal = prev.reduce((a, b) => a + b, 0);
        if (prev.length !== count || Math.abs(currentTotal - total) > 10) {
            const newAreas = Array(count).fill(avg);
            // Adjust last unit to absorb rounding errors
            const sum = newAreas.reduce((a, b) => a + b, 0);
            if (sum !== total) {
                newAreas[count - 1] += (total - sum);
            }
            return newAreas;
        }
        return prev;
    });

  }, [params]);

  const handleReset = () => {
      if(window.confirm("Are you sure you want to reset all project data?")) {
        setParams(defaultParams);
      }
  };

  const handleUnitAreaChange = (newAreas: number[]) => {
      setUnitAreas(newAreas);
  };

  const handleViewReport = () => {
    setShowReport(true);
    window.scrollTo(0, 0);
  };

  const handleBackToDashboard = () => {
      setShowReport(false);
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans">
        <Layout 
            showReport={showReport} 
            onBack={handleBackToDashboard}
            onPrint={() => window.print()}
        >
          {showReport ? (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                 {metrics && <PrintReport params={params} metrics={metrics} unitAreas={unitAreas} />}
             </div>
          ) : (
            <div className="space-y-8 pb-12 max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Professional Hero Section */}
                <div className="bg-white rounded-3xl p-8 lg:p-10 border border-slate-200 shadow-xl relative overflow-hidden group mb-6">
                    <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-50"></div>
                    <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-60"></div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-slate-900 text-white px-3 py-1 rounded-full text-xs font-bold mb-4 tracking-wide shadow-lg shadow-blue-900/20">
                                <Sparkles className="w-3 h-3 text-yellow-400" /> 
                                AI-POWERED ARCHITECT
                            </div>
                            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-3">
                                Nirnoy <span className="text-slate-400 font-light">Consultant</span>
                            </h1>
                            <p className="text-slate-500 max-w-xl text-lg leading-relaxed">
                                Professional BNBC compliance analysis, feasibility studies, and automated schematic zoning for architects and developers in Bangladesh.
                            </p>
                        </div>
                    </div>
                </div>

                {/* MAIN DASHBOARD LAYOUT */}
                
                {/* ROW 1: Project Parameters */}
                <div className="w-full">
                    <InputForm params={params} onChange={setParams} onReset={handleReset} />
                </div>

                {metrics && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col gap-8">
                        
                        {/* ROW 2: Calculation Metrics */}
                        <div className="w-full">
                            <MetricsCard metrics={metrics} onViewReport={handleViewReport} />
                        </div>

                        {/* ROW 3: Plot Geometry & Schematic Zone */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="w-full min-h-[450px]">
                                <SetbackVisualizer metrics={metrics} params={params} />
                            </div>
                            <div className="w-full min-h-[450px]">
                                <ZoningVisualizer metrics={metrics} params={params} unitAreas={unitAreas} />
                            </div>
                        </div>

                        {/* ROW 4: Unit Room Planner */}
                        <div className="w-full">
                            <UnitMix 
                                units={metrics.suggestedUnits} 
                                totalFloorArea={metrics.maxGroundCoverageSqFt} 
                                roomEstimates={metrics.roomEstimates} 
                                unitAreas={unitAreas}
                                onUnitAreasChange={handleUnitAreaChange}
                            />
                        </div>

                        {/* ROW 5: MEP, Cost, Financial */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="w-full">
                                <UtilityDashboard metrics={metrics} />
                            </div>
                            <div className="w-full">
                                <CostEstimator metrics={metrics} params={params} onChange={setParams} />
                            </div>
                            <div className="w-full">
                                <FinancialAnalyzer financial={metrics.financial} />
                            </div>
                        </div>

                        {/* ROW 6: Checklist & Authority */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="w-full h-full">
                                <Checklist items={getInitialChecklist()} />
                            </div>
                            <div className="w-full h-full">
                                <AuthorityGuide authorities={metrics.authorities} city={params.city} />
                            </div>
                        </div>

                        {/* ROW 7: AI Consultant */}
                        <div className="w-full">
                            <AiConsultant params={params} metrics={metrics} />
                        </div>

                    </div>
                )}
            </div>
          )}
        </Layout>
    </div>
  );
};

export default App;