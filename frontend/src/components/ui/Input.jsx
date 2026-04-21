import { forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const Input = forwardRef(({ className, label, error, ...props }, ref) => {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full px-4 py-2.5 border rounded-lg',
          'bg-white dark:bg-gray-800',
          'border-gray-300 dark:border-gray-600',
          'focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          'outline-none transition-all',
          'placeholder:text-gray-400 dark:placeholder:text-gray-500',
          error ? 'border-red-500 focus:ring-red-500' : '',
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export const Textarea = forwardRef(({ className, label, error, ...props }, ref) => {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={cn(
          'w-full px-4 py-2.5 border rounded-lg resize-none',
          'bg-white dark:bg-gray-800',
          'border-gray-300 dark:border-gray-600',
          'focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          'outline-none transition-all',
          'placeholder:text-gray-400 dark:placeholder:text-gray-500',
          error ? 'border-red-500 focus:ring-red-500' : '',
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';

export const Select = forwardRef(({ className, label, error, options = [], ...props }, ref) => {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <select
        ref={ref}
        className={cn(
          'w-full px-4 py-2.5 border rounded-lg',
          'bg-white dark:bg-gray-800',
          'border-gray-300 dark:border-gray-600',
          'focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          'outline-none transition-all',
          error ? 'border-red-500 focus:ring-red-500' : '',
          className
        )}
        {...props}
      >
        <option value="">Select...</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
});

Select.displayName = 'Select';

export const Checkbox = forwardRef(({ className, label, ...props }, ref) => {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <input
        ref={ref}
        type="checkbox"
        className={cn(
          'w-4 h-4 rounded border-gray-300 dark:border-gray-600',
          'text-primary-600 focus:ring-primary-500',
          className
        )}
        {...props}
      />
      {label && (
        <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
      )}
    </label>
  );
});

Checkbox.displayName = 'Checkbox';