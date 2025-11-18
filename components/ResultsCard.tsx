import React, { useState, useMemo } from 'react';
import type { CalculationResults, CalculationInputs, IndustryBenchmark } from '../types';
import { ROIChart } from './ROIChart';

interface ResultsCardProps {
  results: CalculationResults;
  inputs: CalculationInputs;
  benchmark: IndustryBenchmark | null;
  t: any;
  language: 'en' | 'et';
}

const formatCurrency = (value: number, language: 'en' | 'et') => {
    const locale = language === 'et' ? 'et-EE' : 'en-US';
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
};

const ComparisonRow: React.FC<{ label: string; userValue: string; benchmarkValue: string; isBetter: boolean, t: any }> = ({ label, userValue, benchmarkValue, isBetter, t }) => (
    <div className="grid grid-cols-3 items-center text-center py-2 border-b border-slate-200 dark:border-slate-600 last:border-b-0">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 text-left">{label}</p>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{userValue}</p>
        <div className="flex items-center justify-center gap-2">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{benchmarkValue}</p>
            <span className={`text-xs font-bold ${isBetter ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {isBetter ? '▲' : '▼'}
            </span>
        </div>
    </div>
);

export const ResultsCard: React.FC<ResultsCardProps> = ({ results, inputs, benchmark, t, language }) => {
  const { roi, totalAnnualGain, netFirstYearGain, annualCostSavings, annualRevenueGain } = results;
  const isPositive = roi >= 0;

  const [chartMetric, setChartMetric] = useState<'timeSavings' | 'revenueIncrease'>('timeSavings');
  const [showBenchmarks, setShowBenchmarks] = useState(false);

  const chartData = useMemo(() => {
    const dataPoints = [];
    const step = 5; // Calculate for every 5%

    for (let i = 0; i <= 100; i += step) {
      const tempInputs = { ...inputs, [chartMetric]: i };
      
      const { initialCost, annualCost, numEmployees, hoursPerWeek, hourlyWage, timeSavings, annualRevenue, revenueIncrease } = tempInputs;
      
      const annualHoursSaved = numEmployees * hoursPerWeek * 52;
      const annualCostSavingsCalc = annualHoursSaved * hourlyWage * (timeSavings / 100);
      const annualRevenueGainCalc = annualRevenue * (revenueIncrease / 100);
      
      const totalAnnualGainCalc = annualCostSavingsCalc + annualRevenueGainCalc;
      const totalFirstYearInvestment = initialCost + annualCost;
      const netFirstYearGainCalc = totalAnnualGainCalc - totalFirstYearInvestment;
      
      const calculatedRoi = totalFirstYearInvestment > 0 ? (netFirstYearGainCalc / totalFirstYearInvestment) * 100 : Infinity;

      dataPoints.push({ x: i, y: calculatedRoi });
    }
    return dataPoints;
  }, [inputs, chartMetric]);

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">{t.results}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`p-6 rounded-xl flex flex-col justify-center items-center text-center ${isPositive ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
            <p className="text-sm font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">{t.roi}</p>
            <p className={`text-6xl font-bold ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {isFinite(roi) ? `${roi.toFixed(0)}%` : '∞'}
            </p>
        </div>
        <div className="p-6 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex flex-col justify-center items-center text-center">
            <p className="text-sm font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">{t.netGain}</p>
            <p className="text-4xl font-bold text-indigo-700 dark:text-indigo-400">{formatCurrency(netFirstYearGain, language)}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-center">
          <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.totalAnnualGain}</p>
              <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(totalAnnualGain, language)}</p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.costSavings}</p>
              <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(annualCostSavings, language)}</p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.revenueGain}</p>
              <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(annualRevenueGain, language)}</p>
          </div>
      </div>

      <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">{t.roiProjectionChart}</h3>
        <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{t.visualizeBy}:</span>
            <div className="flex items-center border border-slate-200 dark:border-slate-600 rounded-full p-1 text-sm">
                <button 
                    onClick={() => setChartMetric('timeSavings')} 
                    className={`px-3 py-1 rounded-full text-xs transition-colors ${chartMetric === 'timeSavings' ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                >
                    {t.timeSavings}
                </button>
                <button 
                    onClick={() => setChartMetric('revenueIncrease')} 
                    className={`px-3 py-1 rounded-full text-xs transition-colors ${chartMetric === 'revenueIncrease' ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                >
                    {t.revenueIncrease}
                </button>
            </div>
        </div>
        <ROIChart 
          data={chartData}
          highlightX={inputs[chartMetric]}
          highlightY={results.roi}
          xAxisLabel={chartMetric === 'timeSavings' ? `${t.timeSavings} (%)` : `${t.revenueIncrease} (%)`}
          yAxisLabel={`${t.roi} (%)`}
        />
      </div>

      {benchmark && (
        <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{t.benchmarkComparison} ({t[inputs.industry]})</h3>
                <button
                    onClick={() => setShowBenchmarks(prev => !prev)}
                    className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors p-2 -m-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    aria-expanded={showBenchmarks}
                    aria-controls="benchmark-details"
                >
                    <span>{showBenchmarks ? t.hideComparison : t.showComparison}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${showBenchmarks ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>
            {showBenchmarks && (
                <div id="benchmark-details" className="mt-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <div className="grid grid-cols-3 items-center text-center pb-2">
                        <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 text-left">Metric</p>
                        <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t.yourMetric}</p>
                        <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t.industryAverage}</p>
                    </div>
                    <ComparisonRow label={t.roi} userValue={`${roi.toFixed(0)}%`} benchmarkValue={`${benchmark.avgROI.toFixed(0)}%`} isBetter={roi >= benchmark.avgROI} t={t} />
                    <ComparisonRow label={t.timeSavings} userValue={`${inputs.timeSavings}%`} benchmarkValue={`${benchmark.avgTimeSavings}%`} isBetter={inputs.timeSavings >= benchmark.avgTimeSavings} t={t} />
                    <ComparisonRow label={t.revenueIncrease} userValue={`${inputs.revenueIncrease}%`} benchmarkValue={`${benchmark.avgRevenueIncrease}%`} isBetter={inputs.revenueIncrease >= benchmark.avgRevenueIncrease} t={t} />
                </div>
            )}
        </div>
      )}
    </div>
  );
};