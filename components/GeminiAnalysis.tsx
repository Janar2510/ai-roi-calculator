import React from 'react';

interface GeminiAnalysisProps {
  analysis: string;
  isLoading: boolean;
  error: string | null;
  t: any;
}

const LoadingSpinner: React.FC<{ t: any }> = ({ t }) => (
    <div className="flex items-center justify-center space-x-2">
        <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse [animation-delay:-0.3s]"></div>
        <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse [animation-delay:-0.15s]"></div>
        <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse"></div>
        <span className="text-slate-500 dark:text-slate-400 ml-2">{t.geminiThinking}</span>
    </div>
);

export const FormattedAnalysis: React.FC<{ text: string }> = ({ text }) => {
    // Improved regex to handle optional newlines and ensure proper splitting
    const sections = text.split(/###\s+/).filter(Boolean);
    return (
        <div className="space-y-4">
            {sections.map((section, index) => {
                const parts = section.split('\n');
                const title = parts[0].trim();
                const content = parts.slice(1).join('\n').trim();
                return (
                    <div key={index}>
                        <h4 className="font-semibold text-indigo-700 dark:text-indigo-400 text-lg mb-2">{title}</h4>
                        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{content}</p>
                    </div>
                );
            })}
        </div>
    );
};

export const GeminiAnalysis: React.FC<GeminiAnalysisProps> = ({ analysis, isLoading, error, t }) => {
  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
      <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">
        {t.geminiAnalysis} <span className="text-indigo-600 dark:text-indigo-400">{t.analysis}</span>
      </h3>
      <div className="prose prose-slate dark:prose-invert max-w-none">
        {isLoading && <LoadingSpinner t={t} />}
        {error && <div className="text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">{error}</div>}
        {!isLoading && analysis && <FormattedAnalysis text={analysis} />}
      </div>
    </div>
  );
};