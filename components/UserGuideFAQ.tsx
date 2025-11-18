
import React from 'react';

interface AccordionItemProps {
    title: string;
    children: React.ReactNode;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ title, children }) => {
    return (
        <details className="group border-b border-slate-200 dark:border-slate-700 last:border-b-0 py-2">
            <summary className="flex justify-between items-center font-medium cursor-pointer list-none text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <span>{title}</span>
                <span className="transition-transform transform group-open:rotate-180">
                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </span>
            </summary>
            <div className="text-slate-600 dark:text-slate-300 mt-2 text-sm leading-relaxed">
                {children}
            </div>
        </details>
    );
};

interface UserGuideFAQProps {
  t: any;
}

export const UserGuideFAQ: React.FC<UserGuideFAQProps> = ({ t }) => {
  return (
    <div className="space-y-4">
        <div>
            <h3 className="text-lg font-semibold text-indigo-700 dark:text-indigo-400 mb-2">{t.guideTitle}</h3>
            <div className="space-y-1">
                <AccordionItem title={t.guideStep1Title}><p>{t.guideStep1}</p></AccordionItem>
                <AccordionItem title={t.guideStep2Title}><p>{t.guideStep2}</p></AccordionItem>
                <AccordionItem title={t.guideStep3Title}><p>{t.guideStep3}</p></AccordionItem>
            </div>
        </div>
        <div>
            <h3 className="text-lg font-semibold text-indigo-700 dark:text-indigo-400 mb-2 mt-4">{t.faqTitle}</h3>
              <div className="space-y-1">
                <AccordionItem title={t.faq1Title}><p>{t.faq1}</p></AccordionItem>
                <AccordionItem title={t.faq2Title}><p>{t.faq2}</p></AccordionItem>
                <AccordionItem title={t.faq3Title}><p>{t.faq3}</p></AccordionItem>
            </div>
        </div>
    </div>
  );
};
