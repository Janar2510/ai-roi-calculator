
import React from 'react';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  className?: string;
  error?: string;
}

export const NumberInput: React.FC<NumberInputProps> = ({ label, value, onChange, prefix, className, error }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Don't allow non-digit characters to be entered.
    // This is more restrictive than `type="number"` but prevents `e`, `.`, `-` etc.
    if (val !== '' && !/^\d+$/.test(val)) {
      return; // Don't update state if input is invalid
    }
    const numValue = val === '' ? 0 : parseInt(val, 10);
    onChange(numValue);
  };

  const errorClasses = 'border-red-500 dark:border-red-500 focus:ring-red-500 focus:border-red-500';
  const defaultClasses = 'border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500';

  return (
    <div className={`w-full ${className}`}>
      <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 dark:text-slate-400">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value === 0 && !document.activeElement?.isSameNode(event?.target as Node) ? '' : value}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-md shadow-sm transition bg-white dark:bg-slate-700 dark:text-white dark:placeholder-slate-400 ${prefix ? 'pl-7' : ''} ${error ? errorClasses : defaultClasses}`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};
