
import React from 'react';
import type { CalculationInputs, CalculationResults, IndustryBenchmark } from '../types';
import { FormattedAnalysis } from './GeminiAnalysis';

interface ReportPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  inputs: CalculationInputs;
  results: CalculationResults;
  benchmark: IndustryBenchmark | null;
  analysis: string;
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

const ReportValue: React.FC<{ label: string; value: string | number; className?: string }> = ({ label, value, className }) => (
    <div className="flex justify-between items-center py-2 border-b border-slate-200 dark:border-slate-700">
        <p className="text-sm text-slate-600 dark:text-slate-300">{label}</p>
        <p className={`text-sm font-semibold text-slate-800 dark:text-slate-100 ${className}`}>{value}</p>
    </div>
);

const BenchmarkRow: React.FC<{ label: string, userValue: string, benchmarkValue: string }> = ({ label, userValue, benchmarkValue }) => (
    <div className="grid grid-cols-3 items-center text-center py-2 border-b border-slate-200 dark:border-slate-700">
        <p className="text-sm text-slate-600 dark:text-slate-300 text-left">{label}</p>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{userValue}</p>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{benchmarkValue}</p>
    </div>
);


export const ReportPreview: React.FC<ReportPreviewProps> = ({ isOpen, onClose, inputs, results, benchmark, analysis, t, language }) => {
  if (!isOpen) return null;

  const handleDownload = () => {
    window.print();
  };

  const industryName = inputs.industry === 'custom' ? inputs.customIndustry : t[inputs.industry];
  const generatedDate = new Intl.DateTimeFormat(language === 'et' ? 'et-EE' : 'en-US', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date());

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose}></div>
      <div id="report-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
          <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center no-print">
            <h2 className="text-xl font-bold">{t.reportPreview}</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </header>

          <main id="report-content-wrapper" className="overflow-y-auto p-6">
            <div id="report-content">
              <div className="report-section">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{t.analysisReport}</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.reportGeneratedOn} {generatedDate}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                <div className="report-section">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">{t.inputsSummary}</h3>
                  <div className="space-y-1">
                    <ReportValue label={t.industry} value={industryName || ''} />
                    <ReportValue label={t.initialCost} value={formatCurrency(inputs.initialCost, language)} />
                    <ReportValue label={t.annualCost} value={formatCurrency(inputs.annualCost, language)} />
                    <ReportValue label={t.numEmployees} value={inputs.numEmployees} />
                    <ReportValue label={t.hourlyWage} value={formatCurrency(inputs.hourlyWage, language)} />
                    <ReportValue label={t.hoursPerWeek} value={inputs.hoursPerWeek} />
                    <ReportValue label={t.timeSavings} value={`${inputs.timeSavings}%`} />
                    <ReportValue label={t.annualRevenue} value={formatCurrency(inputs.annualRevenue, language)} />
                    <ReportValue label={t.revenueIncrease} value={`${inputs.revenueIncrease}%`} />
                  </div>
                </div>
                <div className="report-section">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">{t.resultsSummary}</h3>
                  <div className="space-y-1">
                    <ReportValue label={t.roi} value={`${isFinite(results.roi) ? results.roi.toFixed(0) : '∞'}%`} className={results.roi >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'} />
                    <ReportValue label={t.netGain} value={formatCurrency(results.netFirstYearGain, language)} className="text-indigo-700 dark:text-indigo-400" />
                    <ReportValue label={t.totalAnnualGain} value={formatCurrency(results.totalAnnualGain, language)} />
                    <ReportValue label={t.costSavings} value={formatCurrency(results.annualCostSavings, language)} />
                    <ReportValue label={t.revenueGain} value={formatCurrency(results.annualRevenueGain, language)} />
                  </div>
                </div>
              </div>
              
              {benchmark && (
                <div className="report-section mt-8">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">{t.benchmarkComparison}</h3>
                  <div className="grid grid-cols-3 items-center text-center pb-2">
                      <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 text-left">Metric</p>
                      <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t.yourMetric}</p>
                      <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">{t.industryAverage}</p>
                  </div>
                  <BenchmarkRow label={t.roi} userValue={`${results.roi.toFixed(0)}%`} benchmarkValue={`${benchmark.avgROI}%`} />
                  <BenchmarkRow label={t.timeSavings} userValue={`${inputs.timeSavings}%`} benchmarkValue={`${benchmark.avgTimeSavings}%`} />
                  <BenchmarkRow label={t.revenueIncrease} userValue={`${inputs.revenueIncrease}%`} benchmarkValue={`${benchmark.avgRevenueIncrease}%`} />
                </div>
              )}

              <div className="report-section mt-8">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">{t.geminiAnalysis} {t.analysis}</h3>
                <FormattedAnalysis text={analysis} />
              </div>
            </div>
          </main>

          <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4 no-print">
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 font-semibold">{t.close}</button>
            <button onClick={handleDownload} className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-semibold">{t.downloadPDF}</button>
          </footer>
        </div>
      </div>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #report-modal {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            display: block;
            padding: 0;
            margin: 0;
          }
          #report-content-wrapper, #report-content-wrapper * {
            visibility: visible;
          }
          #report-content-wrapper {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            overflow-y: visible;
            box-shadow: none;
            border: none;
            padding: 1.5rem;
          }
          .no-print {
            display: none !important;
          }
          /* Force white background and black text for printing */
          #report-content, #report-content * {
            background-color: white !important;
          }
          #report-content h1, #report-content h2, #report-content h3, #report-content h4, #report-content p, #report-content div, #report-content span, #report-content li {
            color: black !important;
          }
          #report-content .text-indigo-700, #report-content .dark\\:text-indigo-400 { color: #4338ca !important; }
          #report-content .text-green-600, #report-content .dark\\:text-green-400 { color: #16a34a !important; }
          #report-content .text-red-600, #report-content .dark\\:text-red-400 { color: #dc2626 !important; }
          #report-content .text-slate-500, #report-content .dark\\:text-slate-400 { color: #666 !important; }
          
          .report-section {
            page-break-inside: avoid;
          }
        }
      `}</style>
    </>
  );
};
