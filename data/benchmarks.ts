import type { IndustryBenchmark } from '../types';

export const industryBenchmarks: Record<string, IndustryBenchmark> = {
  retail: {
    avgROI: 35,
    avgTimeSavings: 25,
    avgRevenueIncrease: 8,
  },
  manufacturing: {
    avgROI: 55,
    avgTimeSavings: 40,
    avgRevenueIncrease: 6,
  },
  healthcare: {
    avgROI: 45,
    avgTimeSavings: 35,
    avgRevenueIncrease: 7,
  },
  finance: {
    avgROI: 60,
    avgTimeSavings: 30,
    avgRevenueIncrease: 10,
  },
};
