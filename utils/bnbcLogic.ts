import { ProjectParams, CalculationResult, ProjectType, FinishQuality, ConstructionEstimate, UnitConfiguration, ChecklistItem, AuthorityInfo, MepSpecs, FinancialSpecs, FacingDirection, StructuralSpecs, PlotMode, RoomBreakdown } from '../types';

const KATHA_TO_SQFT = 720;
const M_TO_FT = 3.28084;

export const getAuthorityInfo = (city: string, zone: string): AuthorityInfo => {
  if (city === 'Dhaka') {
    if (['Uttara', 'Bashundhara', 'Gulshan/Banani', 'Mirpur', 'Purbachal'].includes(zone)) {
      return {
        development: 'RAJUK (Capital Development Authority)',
        cityCorp: 'DNCC (Dhaka North City Corp)',
        water: 'DWASA (Dhaka WASA)',
        power: 'DESCO',
        gas: 'Titas Gas (New connections frozen)'
      };
    } else {
      return {
        development: 'RAJUK (Capital Development Authority)',
        cityCorp: 'DSCC (Dhaka South City Corp)',
        water: 'DWASA (Dhaka WASA)',
        power: 'DPDC',
        gas: 'Titas Gas (New connections frozen)'
      };
    }
  } else if (city === 'Chittagong') {
    return {
      development: 'CDA (Chittagong Development Authority)',
      cityCorp: 'CCC (Chattogram City Corp)',
      water: 'CWASA',
      power: 'BPDB / PDB',
      gas: 'Karnaphuli Gas'
    };
  } else if (city === 'Sylhet') {
    return {
      development: 'SCC (Sylhet City Corp - Engr Dept)',
      cityCorp: 'SCC',
      water: 'Sylhet WASA',
      power: 'BPDB',
      gas: 'Jalalabad Gas'
    };
  }
  
  return {
    development: 'Local Pourashava / Municipality',
    cityCorp: 'N/A',
    water: 'Local Municipality',
    power: 'REB / Palli Bidyut',
    gas: 'LPG Only'
  };
};

export const calculateConstructionCost = (totalBuiltAreaSqFt: number, quality: FinishQuality): ConstructionEstimate => {
  let rate = 2800;
  if (quality === FinishQuality.ECONOMY) rate = 2400;
  else if (quality === FinishQuality.PREMIUM) rate = 4500;
  else if (quality === FinishQuality.LUXURY) rate = 6500;

  const cement = totalBuiltAreaSqFt * 0.45;
  const steel = (totalBuiltAreaSqFt * 4.5) / 1000; 
  const bricks = totalBuiltAreaSqFt * 9; 
  const sand = totalBuiltAreaSqFt * 1.2; 
  const stone = totalBuiltAreaSqFt * 0.9; 
  const tiles = totalBuiltAreaSqFt * 0.7; 
  const paint = totalBuiltAreaSqFt * 0.12; 

  return {
    totalCost: totalBuiltAreaSqFt * rate,
    costPerSqFt: rate,
    materials: {
      cement: Math.ceil(cement),
      steel: Number(steel.toFixed(2)),
      bricks: Math.ceil(bricks),
      sand: Math.ceil(sand),
      stone: Math.ceil(stone),
      tiles: Math.ceil(tiles),
      paint: Math.ceil(paint)
    }
  };
};

export const calculateFinancials = (landAreaKatha: number, builtAreaSqFt: number, zone: string, constructionCost: number, userLandPrice?: number): FinancialSpecs => {
    let pricePerKatha = 50; 
    let isDefaultLandPrice = true;

    if (userLandPrice && userLandPrice > 0) {
        pricePerKatha = userLandPrice;
        isDefaultLandPrice = false;
    } else {
        if (zone === 'Gulshan/Banani') pricePerKatha = 600;
        else if (zone === 'Dhanmondi') pricePerKatha = 450;
        else if (zone === 'Bashundhara') pricePerKatha = 150;
        else if (zone === 'Uttara') pricePerKatha = 120;
        else if (zone === 'Mirpur') pricePerKatha = 80;
    }

    const landValue = landAreaKatha * pricePerKatha * 100000;
    let salePricePerSft = 6000;
    if (zone === 'Gulshan/Banani') salePricePerSft = 18000;
    else if (zone === 'Dhanmondi') salePricePerSft = 14000;
    else if (zone === 'Bashundhara') salePricePerSft = 9500;
    else if (zone === 'Uttara') salePricePerSft = 8500;
    else if (zone === 'Mirpur') salePricePerSft = 7000;

    const totalProjectCost = landValue + constructionCost;
    
    // Revenue Calculation: 
    // In BD, 'Saleable Area' typically equals Gross Built Area (including common space loading).
    // So we use 100% of builtAreaSqFt for revenue estimation.
    const totalProjectedRevenue = builtAreaSqFt * salePricePerSft; 
    
    const estimatedProfit = totalProjectedRevenue - totalProjectCost;
    const roiPercent = Number(((estimatedProfit / totalProjectCost) * 100).toFixed(2));
    const registrationCostEstimate = totalProjectedRevenue * 0.11;

    return {
        estimatedLandValue: landValue,
        estimatedConstructionCost: constructionCost,
        totalProjectCost,
        estimatedSaleValuePerSft: salePricePerSft,
        totalProjectedRevenue,
        estimatedProfit,
        roiPercent,
        registrationCostEstimate,
        landPriceUsed: pricePerKatha,
        isDefaultLandPrice
    };
};

export const calculateStructural = (stories: number, projectType: ProjectType, groundCoverageSqFt: number): StructuralSpecs => {
    let foundationType = "Individual Footing";
    if (stories > 9) foundationType = "Deep Piling (Cast-in-situ) + Mat";
    else if (stories > 6) foundationType = "Piling + Pile Caps";
    else if (stories > 4) foundationType = "Combined Footing / Mat";
    const approxColumnCount = Math.ceil(groundCoverageSqFt / 280);
    let suggestedGridSpanFt = "15' - 18'";
    let slabSystem = "Beam-Slab (RCC)";
    if (projectType === ProjectType.COMMERCIAL || projectType === ProjectType.INDUSTRIAL) {
        suggestedGridSpanFt = "20' - 25'"; 
        if (stories > 6) slabSystem = "Flat Plate / Waffle Slab";
    }
    return { foundationType, approxColumnCount, suggestedGridSpanFt, slabSystem };
};

// Imarat Nirman Bidhimala 2008 & DAP Gazette Logic
const getBidhimalaSetbacks = (katha: number): { frontM: number, rearM: number, sideM: number } => {
    // Up to 2 Katha
    if (katha <= 2) return { frontM: 1.5, rearM: 1.0, sideM: 0.8 };
    // 2 to 3 Katha
    if (katha <= 3) return { frontM: 1.5, rearM: 1.0, sideM: 1.0 };
    // 3 to 4 Katha
    if (katha <= 4) return { frontM: 1.5, rearM: 1.5, sideM: 1.0 };
    // 4 to 5 Katha
    if (katha <= 5) return { frontM: 1.5, rearM: 2.0, sideM: 1.25 };
    // Above 5 Katha (Standard up to 10)
    if (katha <= 10) return { frontM: 1.5, rearM: 2.0, sideM: 1.25 }; 
    // Large Plots (>10 Katha)
    return { frontM: 1.5, rearM: 3.0, sideM: 1.5 }; 
};

// Precise Room Size Logic with Defaults
const calculateRoomBreakdown = (unitAreaSqFt: number, type: ProjectType): RoomBreakdown[] => {
    if (type !== ProjectType.RESIDENTIAL) {
        return [
            { id: '1', name: "Open Office", count: 1, width: 30, length: 40, category: 'Living', areaSqFt: 1200 },
            { id: '2', name: "Conference", count: 1, width: 12, length: 16, category: 'Living', areaSqFt: 192 },
            { id: '3', name: "Toilet", count: 2, width: 5, length: 8, category: 'Service', areaSqFt: 40 }
        ];
    }
    
    if (unitAreaSqFt > 2200) {
        return [
            { id: '1', name: "Master Bed", count: 1, width: 14, length: 16, category: 'Bedroom', areaSqFt: 224 },
            { id: '2', name: "Bedroom 2", count: 1, width: 12, length: 14, category: 'Bedroom', areaSqFt: 168 },
            { id: '3', name: "Bedroom 3", count: 1, width: 12, length: 14, category: 'Bedroom', areaSqFt: 168 },
            { id: '4', name: "Guest Bed", count: 1, width: 11, length: 13, category: 'Bedroom', areaSqFt: 143 },
            { id: '5', name: "Formal Living", count: 1, width: 16, length: 20, category: 'Living', areaSqFt: 320 },
            { id: '6', name: "Family Living", count: 1, width: 14, length: 16, category: 'Living', areaSqFt: 224 },
            { id: '7', name: "Dining", count: 1, width: 12, length: 16, category: 'Living', areaSqFt: 192 },
            { id: '8', name: "Kitchen", count: 1, width: 10, length: 14, category: 'Service', areaSqFt: 140 },
            { id: '9', name: "Att. Toilet", count: 3, width: 5, length: 8, category: 'Service', areaSqFt: 40 },
            { id: '10', name: "Com. Toilet", count: 1, width: 5, length: 8, category: 'Service', areaSqFt: 40 },
            { id: '11', name: "Veranda", count: 4, width: 4, length: 10, category: 'Outdoor', areaSqFt: 40 },
            { id: '12', name: "Maid Room", count: 1, width: 6, length: 8, category: 'Service', areaSqFt: 48 },
        ];
    } else if (unitAreaSqFt > 1500) {
        return [
            { id: '1', name: "Master Bed", count: 1, width: 13, length: 15, category: 'Bedroom', areaSqFt: 195 },
            { id: '2', name: "Bedroom 2", count: 1, width: 12, length: 14, category: 'Bedroom', areaSqFt: 168 },
            { id: '3', name: "Bedroom 3", count: 1, width: 11, length: 12, category: 'Bedroom', areaSqFt: 132 },
            { id: '4', name: "Living", count: 1, width: 14, length: 18, category: 'Living', areaSqFt: 252 },
            { id: '5', name: "Dining", count: 1, width: 12, length: 14, category: 'Living', areaSqFt: 168 },
            { id: '6', name: "Kitchen", count: 1, width: 8, length: 12, category: 'Service', areaSqFt: 96 },
            { id: '7', name: "Att. Toilet", count: 2, width: 5, length: 7, category: 'Service', areaSqFt: 35 },
            { id: '8', name: "Com. Toilet", count: 1, width: 5, length: 7, category: 'Service', areaSqFt: 35 },
            { id: '9', name: "Veranda", count: 3, width: 4, length: 9, category: 'Outdoor', areaSqFt: 36 },
        ];
    } else {
        return [
            { id: '1', name: "Master Bed", count: 1, width: 11, length: 13, category: 'Bedroom', areaSqFt: 143 },
            { id: '2', name: "Bedroom 2", count: 1, width: 10, length: 12, category: 'Bedroom', areaSqFt: 120 },
            { id: '3', name: "Living/Dining", count: 1, width: 12, length: 18, category: 'Living', areaSqFt: 216 },
            { id: '4', name: "Kitchen", count: 1, width: 6, length: 9, category: 'Service', areaSqFt: 54 },
            { id: '5', name: "Toilet", count: 2, width: 4, length: 7, category: 'Service', areaSqFt: 28 },
            { id: '6', name: "Veranda", count: 2, width: 3, length: 8, category: 'Outdoor', areaSqFt: 24 },
        ];
    }
};

export const calculateBuildingMetrics = (params: ProjectParams): CalculationResult => {
  const { landAreaKatha, roads, projectType, proposedStories, city, areaZone, landPricePerKatha, finishQuality, unitsPerFloor, plotMode, plotDimensions } = params;
  const landAreaSqFt = landAreaKatha * KATHA_TO_SQFT;

  // 1. Plot Geometry
  let plotN = 0, plotS = 0, plotE = 0, plotW = 0;
  
  if (plotMode === PlotMode.DIMENSION_BASED && plotDimensions) {
      plotN = plotDimensions.north;
      plotS = plotDimensions.south;
      plotE = plotDimensions.east;
      plotW = plotDimensions.west;
  } else {
      // If Area Based, approximate square/rectangular ratio
      const w = Math.sqrt(landAreaSqFt / 1.5);
      const d = w * 1.5;
      plotN = Number(w.toFixed(2)); plotS = Number(w.toFixed(2));
      plotE = Number(d.toFixed(2)); plotW = Number(d.toFixed(2));
  }
  const avgWidth = (plotN + plotS) / 2;
  const avgDepth = (plotE + plotW) / 2;

  const roadDirections = new Set(roads.map(r => r.direction));
  const isCornerPlot = roads.length > 1;

  // 2. Setbacks (Bidhimala 2008)
  const requiredM = getBidhimalaSetbacks(landAreaKatha);
  
  // Rule: Building must be 4.5m from Road Center
  const getFrontSetbackFeet = (roadWidthFt: number) => {
      const roadWidthM = roadWidthFt / M_TO_FT;
      const distFromCenterM = 4.5;
      const halfRoadM = roadWidthM / 2;
      
      // Basic Front Setback is 1.5m
      const baseSetbackM = 1.5;
      
      // Calculate requirement from PL based on Center Line logic
      const reqFromPLM = distFromCenterM - halfRoadM;
      
      // We must take the maximum of Base 1.5m OR the Result of Center Line Logic
      const finalSetbackM = Math.max(baseSetbackM, reqFromPLM);
      
      const isWidened = finalSetbackM > baseSetbackM;
      return { val: Number((finalSetbackM * M_TO_FT).toFixed(2)), isWidened, roadWidthM };
  };
  
  const sideSetbackFt = Number((requiredM.sideM * M_TO_FT).toFixed(2));
  const rearSetbackFt = Number((requiredM.rearM * M_TO_FT).toFixed(2));

  const setbacks = { north: 0, south: 0, east: 0, west: 0 };
  const setbackRationale = { north: '', south: '', east: '', west: '' };
  const getRoadOnSide = (dir: FacingDirection) => roads.find(r => r.direction === dir);

  ['North', 'South', 'East', 'West'].forEach((dir) => {
      const direction = dir as FacingDirection;
      const road = getRoadOnSide(direction);
      const key = dir.toLowerCase() as keyof typeof setbacks;
      
      if (road) {
          const { val, isWidened, roadWidthM } = getFrontSetbackFeet(road.width);
          setbacks[key] = val;
          setbackRationale[key] = isWidened 
            ? `Widened to ${val}ft (4.5m from Rd Center, Rd is ${(roadWidthM).toFixed(1)}m)` 
            : `Standard Front (1.5m)`;
      } else {
          // Identify if Rear or Side
          let isBack = false;
          // Simple logic: If road is North, South is Back.
          if (!isCornerPlot) {
             const roadDir = roads[0]?.direction;
             if (roadDir === FacingDirection.NORTH && direction === FacingDirection.SOUTH) isBack = true;
             if (roadDir === FacingDirection.SOUTH && direction === FacingDirection.NORTH) isBack = true;
             if (roadDir === FacingDirection.EAST && direction === FacingDirection.WEST) isBack = true;
             if (roadDir === FacingDirection.WEST && direction === FacingDirection.EAST) isBack = true;
          }
          
          if (isBack) {
              setbacks[key] = rearSetbackFt;
              setbackRationale[key] = `Rear Setback (${requiredM.rearM}m)`;
          } else {
              setbacks[key] = sideSetbackFt;
              setbackRationale[key] = `Side Setback (${requiredM.sideM}m)`;
          }
      }
  });

  // 3. Areas & MGC (Maximum Ground Coverage)
  let mgcPercentRule = 60; 
  if (projectType === ProjectType.RESIDENTIAL) {
    if (landAreaKatha <= 2) mgcPercentRule = 67.5;
    else if (landAreaKatha <= 5) mgcPercentRule = 62.5; // Updated to 62.5% per request
    else if (landAreaKatha <= 10) mgcPercentRule = 60.0;
    else mgcPercentRule = 50.0; // Large plots have reduced MGC
  } else {
    mgcPercentRule = 50;
  }

  const areaByPercentage = (landAreaSqFt * mgcPercentRule) / 100;
  const buildableWidth = Math.max(0, avgWidth - setbacks.east - setbacks.west);
  const buildableDepth = Math.max(0, avgDepth - setbacks.north - setbacks.south);
  const areaBySetbacks = buildableWidth * buildableDepth;

  let maxGroundCoverageSqFt = 0;
  let limitingFactor: 'Setback Constraints' | 'Percentage Limit' = 'Percentage Limit';

  if (areaBySetbacks < areaByPercentage) {
      maxGroundCoverageSqFt = areaBySetbacks;
      limitingFactor = 'Setback Constraints';
  } else {
      maxGroundCoverageSqFt = areaByPercentage;
      limitingFactor = 'Percentage Limit';
  }

  // FAR Calculation (Based on Road Width - DAP/Bidhimala standard practice)
  let far = 3.15; 
  const maxRoadWidth = roads.length > 0 ? Math.max(...roads.map(r => r.width)) : 0;
  if (maxRoadWidth < 20) far = 2.5; // < 6m road
  else if (maxRoadWidth < 25) far = 3.0; 
  else if (maxRoadWidth < 40) far = 3.5;
  else if (maxRoadWidth < 60) far = 4.5;
  else far = 6.0; 

  const maxBuildableAreaSqFt = landAreaSqFt * far; 
  const projectedTotalAreaSqFt = maxGroundCoverageSqFt * (proposedStories || 1);

  // 4. Calculations
  const construction = calculateConstructionCost(projectedTotalAreaSqFt, finishQuality || FinishQuality.STANDARD);
  const financial = calculateFinancials(landAreaKatha, projectedTotalAreaSqFt, areaZone, construction.totalCost, landPricePerKatha);
  const structural = calculateStructural(proposedStories || 1, projectType, maxGroundCoverageSqFt);

  // MEP
  let estimatedOccupancy = 0;
  let requiredParking = 0;
  let waterDemandPerCapita = 135; 
  if (projectType === ProjectType.RESIDENTIAL) {
      estimatedOccupancy = Math.ceil(projectedTotalAreaSqFt / 193); 
      if (landAreaKatha >= 3) requiredParking = Math.floor(projectedTotalAreaSqFt / 2500);
  } else if (projectType === ProjectType.COMMERCIAL) {
      estimatedOccupancy = Math.ceil(projectedTotalAreaSqFt / 100);
      waterDemandPerCapita = 45; 
      requiredParking = Math.floor(projectedTotalAreaSqFt / 800);
  } else {
      estimatedOccupancy = Math.ceil(projectedTotalAreaSqFt / 150);
      waterDemandPerCapita = 100;
      requiredParking = Math.floor(projectedTotalAreaSqFt / 1500);
  }
  const solarPotentialKw = Number(((maxGroundCoverageSqFt * 0.4) / 100).toFixed(2));
  const govtApprovalFeeEstimate = Math.ceil(projectedTotalAreaSqFt * (projectType === ProjectType.COMMERCIAL ? 25 : 15));
  const dailyWaterDemand = estimatedOccupancy * waterDemandPerCapita;
  const undergroundTankLiters = Math.ceil(dailyWaterDemand * 1.5);
  const overheadTankLiters = Math.ceil(dailyWaterDemand * 0.5);
  const suggestedPumpHp = proposedStories > 9 ? 5.5 : proposedStories > 6 ? 3 : 1.5;
  const netFloorArea = maxGroundCoverageSqFt * 0.85; 
  const loadPerUnitKw = Number(((netFloorArea / 1000) * 5).toFixed(2)); 
  const totalConnectedLoadKw = Math.ceil(((projectedTotalAreaSqFt * 6) / 1000) * 1.2); 
  const substationRequired = totalConnectedLoadKw > 50; 
  const estimatedGeneratorKva = Math.ceil(totalConnectedLoadKw * 0.6); 
  const acTonnagePerUnit = Number((netFloorArea / 140).toFixed(2));
  let liftCount = 0;
  let liftCapacityPersons = 8;
  let liftNote = "";
  if (proposedStories > 6) {
      if (maxGroundCoverageSqFt > 3500 || proposedStories >= 10) {
          liftCount = 2; liftCapacityPersons = 13; liftNote = "1 Passenger + 1 Stretcher";
      } else {
          liftCount = 1; liftCapacityPersons = 8; liftNote = "Mandatory > 6 Stories";
      }
  } else if (projectType === ProjectType.COMMERCIAL && proposedStories > 3) {
      liftCount = 1; liftNote = "Recommended";
  }

  // --- NEW: Tank & Parking Logic ---
  const calculateTankDims = (liters: number) => {
      // 1 cft = 28.31 liters. Depth assumed 7ft. Width assumed 10ft.
      const volCft = liters / 28.31;
      const depth = 7;
      const width = 10;
      const length = Math.ceil(volCft / (depth * width));
      return { lengthFt: length, widthFt: width, depthFt: depth };
  };
  
  const parkingCapacityGround = Math.floor(maxGroundCoverageSqFt / 350); // 350sft/car
  const parkingStrategy = parkingCapacityGround >= requiredParking 
    ? "Ground Floor Sufficient" 
    : "Semi-Basement Required";

  const mep: MepSpecs = {
      electrical: { loadPerUnitKw, totalConnectedLoadKw, substationRequired, estimatedGeneratorKva },
      mechanical: { acTonnagePerUnit, liftCount, liftCapacityPersons, liftNote },
      plumbing: { 
          dailyWaterDemand, 
          overheadTankLiters, 
          undergroundTankLiters, 
          suggestedPumpHp,
          ugTankDims: calculateTankDims(undergroundTankLiters),
          ohTankDims: calculateTankDims(overheadTankLiters)
      }
  };

  // 5. Units & Room Estimates
  const suggestedUnits: UnitConfiguration[] = [];
  const unitCount = unitsPerFloor || 1;
  const areaPerUnit = Math.floor(netFloorArea / unitCount);
  const roomEstimates = calculateRoomBreakdown(areaPerUnit, projectType);
  
  if (projectType === ProjectType.RESIDENTIAL) {
      let desc = "";
      if (unitCount === 1) desc = "Luxury floor / Penthouse style.";
      else if (unitCount === 2) desc = "Standard Family units.";
      else if (unitCount === 3) desc = "Efficient 3-Unit Layout.";
      else desc = "Economy / Studio units.";
      suggestedUnits.push({ type: `${unitCount} Unit${unitCount > 1 ? 's' : ''}/Floor`, count: unitCount, areaPerUnit, description: desc });
  } else {
      suggestedUnits.push({ type: "Commercial", count: unitCount, areaPerUnit, description: "Divisible space." });
  }

  const authorities = getAuthorityInfo(city, areaZone);

  return {
    landAreaSqFt,
    estimatedPlotDimensions: { width: avgWidth, depth: avgDepth, n: plotN, s: plotS, e: plotE, w: plotW },
    maxGroundCoveragePercent: mgcPercentRule,
    maxGroundCoverageSqFt,
    limitingFactor,
    far,
    maxBuildableAreaSqFt,
    projectedTotalAreaSqFt,
    isCornerPlot,
    setbacks,
    setbackRationale,
    mandatoryGreenSpace: 100 - mgcPercentRule,
    utility: { 
        requiredParking, 
        solarPotentialKw, 
        estimatedOccupancy, 
        govtApprovalFeeEstimate,
        parkingCapacityGround,
        parkingStrategy
    },
    mep,
    structural,
    suggestedUnits,
    roomEstimates, 
    authorities,
    financial,
    construction
  };
};

export const getInitialChecklist = (): ChecklistItem[] => [
  { id: '1', phase: 'Pre-Design', category: 'Legal', task: 'CS/RS/BS Khatian Verification', description: 'Verify land ownership.', required: true, completed: false },
  { id: '2', phase: 'Pre-Design', category: 'Legal', task: 'Update Land Tax (Khajna)', description: 'Ensure all land taxes are paid.', required: true, completed: false },
  { id: '3', phase: 'Pre-Design', category: 'Technical', task: 'Digital Topographical Survey', description: 'Hire a surveyor.', required: true, completed: false },
  { id: '4', phase: 'Pre-Design', category: 'Technical', task: 'Soil Test Report', description: 'Geotechnical investigation.', required: true, completed: false },
  { id: '5', phase: 'Pre-Design', category: 'Legal', task: 'Mouza Map Collection', description: 'Original mouza map.', required: true, completed: false },
  { id: '6', phase: 'Pre-Construction', category: 'Permits', task: 'Plan Approval Submission', description: 'Submit Arch/Struct drawings to RAJUK/Authority.', required: true, completed: false },
  { id: '7', phase: 'Pre-Construction', category: 'Permits', task: 'Fire Service NOC', description: 'Fire safety plan approval.', required: true, completed: false },
  { id: '8', phase: 'Pre-Construction', category: 'Technical', task: 'Detailed Engineering Assessment (DEA)', description: 'For existing foundations if extension.', required: false, completed: false },
  { id: '9', phase: 'Pre-Construction', category: 'Logistics', task: 'Site Hoarding & Fencing', description: 'Secure the site perimeter.', required: true, completed: false },
  { id: '10', phase: 'Pre-Construction', category: 'Logistics', task: 'Temporary Utility Connection', description: 'Construction water & electricity.', required: true, completed: false },
  { id: '11', phase: 'Pre-Construction', category: 'Financial', task: 'Final Contractor BoQ', description: 'Bill of Quantities for tendering.', required: true, completed: false },
];