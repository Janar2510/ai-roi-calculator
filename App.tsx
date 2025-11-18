
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { NumberInput } from './components/NumberInput';
import { InputSlider } from './components/InputSlider';
import { ResultsCard } from './components/ResultsCard';
import { GeminiAnalysis } from './components/GeminiAnalysis';
import { ReportPreview } from './components/ReportPreview';
import { getAnalysis } from './services/geminiService';
import { industryBenchmarks } from './data/benchmarks';
import type { CalculationInputs, CalculationResults, IndustryBenchmark } from './types';
import { translations } from './i18n/translations';
import { SearchableSelect } from './components/SearchableSelect';
import { UserGuideFAQModal } from './components/UserGuideFAQModal';

// --- Feedback Component ---

interface FeedbackCardProps {
  t: any;
}

const StarIcon: React.FC<{ filled: boolean; onMouseEnter: () => void; onClick: () => void; }> = ({ filled, onMouseEnter, onClick }) => (
  <svg 
    onMouseEnter={onMouseEnter}
    onClick={onClick}
    className={`w-8 h-8 cursor-pointer transition-colors ${filled ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600 hover:text-amber-300'}`} 
    fill="currentColor" 
    viewBox="0 0 20 20"
  >
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const FeedbackCard: React.FC<FeedbackCardProps> = ({ t }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    // In a real app, you would send this data to a server
    console.log('Feedback Submitted:', { rating, comment });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 text-center">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">{t.feedbackThanksTitle}</h3>
        <p className="text-slate-600 dark:text-slate-400">{t.feedbackThanksSubtitle}</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
      <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">{t.feedbackTitle}</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-center text-slate-600 dark:text-slate-300 mb-2">{t.feedbackRatingLabel}</label>
          <div className="flex justify-center" onMouseLeave={() => setHoverRating(0)}>
            {[1, 2, 3, 4, 5].map((star) => (
              <StarIcon 
                key={star}
                filled={hoverRating >= star || rating >= star}
                onMouseEnter={() => setHoverRating(star)}
                onClick={() => setRating(star)}
              />
            ))}
          </div>
        </div>
        <div className="mb-4">
          <label htmlFor="feedback-comment" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">{t.feedbackCommentLabel}</label>
          <textarea
            id="feedback-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t.feedbackCommentPlaceholder}
            className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white"
          />
        </div>
        <button 
          type="submit"
          disabled={rating === 0}
          className="w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
        >
          {t.submitFeedback}
        </button>
      </form>
    </div>
  );
};


const App: React.FC = () => {
  const [inputs, setInputs] = useState<CalculationInputs>({
    initialCost: 50000,
    annualCost: 10000,
    numEmployees: 10,
    hoursPerWeek: 5,
    hourlyWage: 25,
    timeSavings: 40,
    annualRevenue: 1000000,
    revenueIncrease: 5,
    industry: 'retail',
    customIndustry: '',
  });

  const [results, setResults] = useState<CalculationResults | null>(null);
  const [benchmark, setBenchmark] = useState<IndustryBenchmark | null>(null);
  const [geminiAnalysis, setGeminiAnalysis] = useState<string>('');
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState<boolean>(false);
  const [errors, setErrors] = useState<Partial<Record<keyof CalculationInputs, string>>>({});

  const [language, setLanguage] = useState<'en' | 'et'>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedTheme = localStorage.getItem('theme');
      if (storedTheme === 'dark' || storedTheme === 'light') {
        return storedTheme;
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  const t = useMemo(() => translations[language], [language]);

  const industryOptions = useMemo(() => {
    const benchmarkIndustries = Object.keys(industryBenchmarks).map(key => ({
      value: key,
      label: t[key] || key.charAt(0).toUpperCase() + key.slice(1),
    }));
    benchmarkIndustries.push({ value: 'custom', label: t.custom });
    return benchmarkIndustries;
  }, [t]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'dark' ? 'light' : 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const handleInputChange = useCallback((field: keyof CalculationInputs, value: number | string) => {
    setInputs(prev => ({ ...prev, [field]: value }));

    setErrors(prevErrors => {
        const newErrors = { ...prevErrors };
        
        if (typeof value === 'number') {
            const validationRules: Partial<Record<keyof CalculationInputs, {min: number; max: number}>> = {
                initialCost: { min: 0, max: 1_000_000_000 },
                annualCost: { min: 0, max: 1_000_000_000 },
                numEmployees: { min: 1, max: 100_000 },
                hoursPerWeek: { min: 0, max: 168 },
                hourlyWage: { min: 0, max: 1_000 },
                annualRevenue: { min: 0, max: 10_000_000_000 },
            };

            const rule = validationRules[field];
            if (rule) {
                if (value < rule.min) {
                    newErrors[field] = `Value must be at least ${rule.min}.`;
                } else if (value > rule.max) {
                    newErrors[field] = `Value must not exceed ${new Intl.NumberFormat('en-US').format(rule.max)}.`;
                } else {
                    delete newErrors[field];
                }
            } else {
                delete newErrors[field];
            }
        } else {
            delete newErrors[field];
        }
        return newErrors;
    });

    setResults(null);
    setBenchmark(null);
    setGeminiAnalysis('');
    setError(null);
  }, []);
  
  const hasErrors = useMemo(() => Object.keys(errors).length > 0, [errors]);

  const handleCalculate = useCallback(() => {
    if (hasErrors) return;

    const { initialCost, annualCost, numEmployees, hoursPerWeek, hourlyWage, timeSavings, annualRevenue, revenueIncrease } = inputs;
    
    const annualHoursSaved = numEmployees * hoursPerWeek * 52;
    const annualCostSavings = annualHoursSaved * hourlyWage * (timeSavings / 100);
    const annualRevenueGain = annualRevenue * (revenueIncrease / 100);
    
    const totalAnnualGain = annualCostSavings + annualRevenueGain;
    const totalFirstYearInvestment = initialCost + annualCost;
    const netFirstYearGain = totalAnnualGain - totalFirstYearInvestment;
    
    const roi = totalFirstYearInvestment > 0 ? (netFirstYearGain / totalFirstYearInvestment) * 100 : Infinity;

    setResults({
      roi: roi,
      totalAnnualGain: totalAnnualGain,
      netFirstYearGain: netFirstYearGain,
      annualCostSavings: annualCostSavings,
      annualRevenueGain: annualRevenueGain
    });

    if (inputs.industry === 'custom') {
        setBenchmark(null);
    } else {
        setBenchmark(industryBenchmarks[inputs.industry]);
    }
    setGeminiAnalysis('');
  }, [inputs, hasErrors]);

  const handleGetAnalysis = useCallback(async () => {
    if (!results) return;

    setIsLoadingAnalysis(true);
    setError(null);
    setGeminiAnalysis('');

    try {
      const analysis = await getAnalysis(inputs, results, benchmark, t, language);
      setGeminiAnalysis(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoadingAnalysis(false);
    }
  }, [inputs, results, benchmark, t, language]);

  const canGetAnalysis = useMemo(() => results !== null && !isLoadingAnalysis && !hasErrors, [results, isLoadingAnalysis, hasErrors]);
  const canPreview = useMemo(() => results !== null && geminiAnalysis !== '' && !isLoadingAnalysis && !hasErrors, [results, geminiAnalysis, isLoadingAnalysis, hasErrors]);

  return (
    <>
      <div className="min-h-screen font-sans p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <header className="mb-8">
            <div className="flex justify-between items-center mb-4">
                <div></div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-full p-1 text-sm">
                        <button onClick={() => setLanguage('en')} className={`px-3 py-1 rounded-full ${language === 'en' ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400'}`}>EN</button>
                        <button onClick={() => setLanguage('et')} className={`px-3 py-1 rounded-full ${language === 'et' ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400'}`}>ET</button>
                    </div>
                    <button onClick={toggleTheme} className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                      {theme === 'light' ? 
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg> :
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                      }
                    </button>
                </div>
            </div>
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                {t.heroTitle}
              </h1>
              <p className="mt-3 text-lg text-slate-500 dark:text-slate-400 max-w-3xl mx-auto">
                {t.heroSubtitle}
              </p>
            </div>
          </header>

          <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:items-start">
            <div className="space-y-8">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6 border-b border-slate-200 dark:border-slate-700 pb-4">{t.financialInputs}</h2>
                
                <div className="space-y-6">
                  <div>
                      <label htmlFor="industry-select" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{t.industry}</label>
                      <SearchableSelect
                          id="industry-select"
                          options={industryOptions}
                          value={inputs.industry}
                          onChange={(value) => handleInputChange('industry', value)}
                          placeholder={t.selectIndustry}
                      />
                      {inputs.industry === 'custom' && (
                          <div className="mt-4">
                              <label htmlFor="custom-industry" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{t.customIndustryName}</label>
                              <input
                                  id="custom-industry"
                                  type="text"
                                  value={inputs.customIndustry || ''}
                                  onChange={(e) => handleInputChange('customIndustry', e.target.value)}
                                  placeholder={t.customIndustryName}
                                  className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                              />
                          </div>
                      )}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-indigo-700 dark:text-indigo-400 mb-3">{t.investmentCosts}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <NumberInput label={t.initialCost} value={inputs.initialCost} onChange={(v) => handleInputChange('initialCost', v)} prefix="$" error={errors.initialCost} />
                      <NumberInput label={t.annualCost} value={inputs.annualCost} onChange={(v) => handleInputChange('annualCost', v)} prefix="$" error={errors.annualCost} />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-indigo-700 dark:text-indigo-400 mb-3">{t.productivityGains}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <NumberInput label={t.numEmployees} value={inputs.numEmployees} onChange={(v) => handleInputChange('numEmployees', v)} error={errors.numEmployees} />
                      <NumberInput label={t.hourlyWage} value={inputs.hourlyWage} onChange={(v) => handleInputChange('hourlyWage', v)} prefix="$" error={errors.hourlyWage} />
                      <NumberInput label={t.hoursPerWeek} value={inputs.hoursPerWeek} onChange={(v) => handleInputChange('hoursPerWeek', v)} error={errors.hoursPerWeek} />
                    </div>
                    <InputSlider label={t.timeSavings} value={inputs.timeSavings} onChange={(v) => handleInputChange('timeSavings', v)} />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-indigo-700 dark:text-indigo-400 mb-3">{t.revenueGrowth}</h3>
                    <NumberInput label={t.annualRevenue} value={inputs.annualRevenue} onChange={(v) => handleInputChange('annualRevenue', v)} prefix="$" error={errors.annualRevenue} />
                    <InputSlider label={t.revenueIncrease} value={inputs.revenueIncrease} onChange={(v) => handleInputChange('revenueIncrease', v)} />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 border-b border-slate-200 dark:border-slate-700 pb-4">{t.calculationAnalysis}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button 
                          onClick={handleCalculate}
                          disabled={hasErrors}
                          className="w-full bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
                      >
                          {t.calculateROI}
                      </button>
                      <button 
                          onClick={handleGetAnalysis}
                          disabled={!canGetAnalysis}
                          className="w-full bg-slate-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-all duration-200 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed disabled:shadow-none"
                      >
                          {isLoadingAnalysis ? t.analyzing : t.getAnalysis}
                      </button>
                  </div>
                   { (results && geminiAnalysis) &&
                    <div className="mt-4">
                        <button 
                            onClick={() => setIsReportModalOpen(true)}
                            disabled={!canPreview}
                            className="w-full bg-green-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed disabled:shadow-none"
                        >
                            {t.previewAndDownload}
                        </button>
                    </div>
                    }
              </div>
            </div>

            <div className="space-y-8">
              {results && <ResultsCard results={results} inputs={inputs} benchmark={benchmark} t={t} language={language} />}
              
              {(isLoadingAnalysis || geminiAnalysis || error) && (
                <GeminiAnalysis analysis={geminiAnalysis} isLoading={isLoadingAnalysis} error={error} t={t} />
              )}
              
              <FeedbackCard t={t} />
            </div>
          </main>
          
          <footer className="mt-12 text-center border-t border-slate-200 dark:border-slate-700 pt-8">
            <button 
                onClick={() => setIsGuideModalOpen(true)}
                className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
            >
                {t.guideFaqLink}
            </button>
          </footer>
        </div>
      </div>
      {isReportModalOpen && results && (
        <ReportPreview 
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          inputs={inputs}
          results={results}
          benchmark={benchmark}
          analysis={geminiAnalysis}
          t={t}
          language={language}
        />
      )}
      {isGuideModalOpen && (
        <UserGuideFAQModal
            isOpen={isGuideModalOpen}
            onClose={() => setIsGuideModalOpen(false)}
            t={t}
        />
      )}
    </>
  );
};

export default App;
