
export interface CalculationInputs {
  initialCost: number;
  annualCost: number;
  numEmployees: number;
  hoursPerWeek: number;
  hourlyWage: number;
  timeSavings: number; // percentage
  annualRevenue: number;
  revenueIncrease: number; // percentage
  industry: string;
  customIndustry?: string;
}

export interface CalculationResults {
  roi: number;
  totalAnnualGain: number;
  netFirstYearGain: number;
  annualCostSavings: number;
  annualRevenueGain: number;
}

export interface IndustryBenchmark {
    avgROI: number;
    avgTimeSavings: number;
    avgRevenueIncrease: number;
}
