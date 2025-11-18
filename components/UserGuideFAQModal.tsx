
import React from 'react';
import { UserGuideFAQ } from './UserGuideFAQ';

interface UserGuideFAQModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: any;
}

export const UserGuideFAQModal: React.FC<UserGuideFAQModalProps> = ({ isOpen, onClose, t }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} aria-hidden="true"></div>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="faq-modal-title"
      >
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
          <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
            <h2 id="faq-modal-title" className="text-xl font-bold">{t.guideFaqTitle}</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700" aria-label={t.close}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </header>

          <main className="overflow-y-auto p-6">
             <UserGuideFAQ t={t} />
          </main>

          <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4">
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 font-semibold">{t.close}</button>
          </footer>
        </div>
      </div>
    </>
  );
};
