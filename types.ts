export enum ProjectType {
  RESIDENTIAL = 'Residential',
  COMMERCIAL = 'Commercial',
  MIXED_USE = 'Mixed Use',
  INDUSTRIAL = 'Industrial'
}

export enum FacingDirection {
  NORTH = 'North',
  SOUTH = 'South',
  EAST = 'East',
  WEST = 'West'
}

export enum FinishQuality {
  ECONOMY = 'Economy',
  STANDARD = 'Standard',
  PREMIUM = 'Premium',
  LUXURY = 'Luxury'
}

export enum PlotMode {
  AREA_BASED = 'Area (Katha)',
  DIMENSION_BASED = 'Dimensions (ft)'
}

export interface Road {
  id: string;
  direction: FacingDirection;
  width: number;
}

export interface ProjectParams {
  clientName: string; // New Field
  city: string;
  areaZone: string;
  plotMode: PlotMode;
  landAreaKatha: number;
  plotDimensions: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  roads: Road[]; 
  projectType: ProjectType;
  proposedStories: number;
  landPricePerKatha?: number;
  finishQuality: FinishQuality;
  unitsPerFloor: number;
}

export interface UnitConfiguration {
  type: string;
  count: number;
  areaPerUnit: number;
  description: string;
}

export interface AuthorityInfo {
  development: string;
  cityCorp: string;
  water: string;
  power: string;
  gas: string;
}

export interface MepSpecs {
  electrical: {
    loadPerUnitKw: number;
    totalConnectedLoadKw: number;
    substationRequired: boolean;
    estimatedGeneratorKva: number;
  };
  mechanical: {
    acTonnagePerUnit: number;
    liftCount: number;
    liftCapacityPersons: number;
    liftNote?: string;
  };
  plumbing: {
    dailyWaterDemand: number;
    overheadTankLiters: number;
    undergroundTankLiters: number;
    suggestedPumpHp: number;
    // New Detailed Dimensions
    ugTankDims: { lengthFt: number; widthFt: number; depthFt: number };
    ohTankDims: { lengthFt: number; widthFt: number; depthFt: number };
  };
}

export interface StructuralSpecs {
  foundationType: string;
  approxColumnCount: number;
  suggestedGridSpanFt: string;
  slabSystem: string;
}

export interface FinancialSpecs {
  estimatedLandValue: number;
  estimatedConstructionCost: number;
  totalProjectCost: number;
  estimatedSaleValuePerSft: number;
  totalProjectedRevenue: number;
  estimatedProfit: number;
  roiPercent: number;
  registrationCostEstimate: number;
  landPriceUsed: number;
  isDefaultLandPrice: boolean;
}

export interface ConstructionEstimate {
  totalCost: number;
  costPerSqFt: number;
  materials: {
    cement: number;
    steel: number;
    bricks: number;
    sand: number;
    stone: number;
    tiles: number;
    paint: number;
  }
}

export interface RoomBreakdown {
    id: string;
    name: string;
    category: 'Bedroom' | 'Living' | 'Service' | 'Outdoor';
    count: number;
    width: number;
    length: number;
    areaSqFt: number; 
}

export interface CalculationResult {
  landAreaSqFt: number;
  estimatedPlotDimensions: { width: number, depth: number, n: number, s: number, e: number, w: number };
  maxGroundCoveragePercent: number;
  maxGroundCoverageSqFt: number;
  limitingFactor: 'Setback Constraints' | 'Percentage Limit';
  far: number;
  maxBuildableAreaSqFt: number;
  projectedTotalAreaSqFt: number;
  isCornerPlot: boolean;
  setbacks: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  setbackRationale: {
    north: string;
    south: string;
    east: string;
    west: string;
  };
  mandatoryGreenSpace: number;
  utility: {
    requiredParking: number;
    // New: Parking Feasibility
    parkingCapacityGround: number;
    parkingStrategy: string;
    solarPotentialKw: number;
    estimatedOccupancy: number;
    govtApprovalFeeEstimate: number;
  };
  mep: MepSpecs;
  structural: StructuralSpecs;
  suggestedUnits: UnitConfiguration[];
  roomEstimates: RoomBreakdown[]; 
  authorities: AuthorityInfo;
  financial: FinancialSpecs;
  construction: ConstructionEstimate;
}

export interface ConstructionPhase {
  phase: string;
  durationMonths: number;
  description: string;
}

export interface ChecklistItem {
  id: string;
  phase: 'Pre-Design' | 'Pre-Construction';
  category: 'Legal' | 'Technical' | 'Environmental' | 'Financial' | 'Permits' | 'Logistics';
  task: string;
  description: string;
  required: boolean;
  completed: boolean;
}