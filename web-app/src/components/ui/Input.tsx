import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

interface BaseFieldProps {
  label?: string;
  error?: string;
  className?: string;
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement>, BaseFieldProps {
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export function Input({
  label,
  error,
  leftIcon,
  rightSlot,
  className = '',
  id,
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold uppercase tracking-wider text-neutral-400"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 text-neutral-400">
            {leftIcon}
          </span>
        )}
        <input
          id={id}
          className={`w-full rounded-xl border bg-[#1e1e24] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 transition-colors focus:outline-none focus:ring-2 ${
            leftIcon ? 'pl-10' : ''
          } ${rightSlot ? 'pr-10' : ''} ${
            error
              ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
              : 'border-white/10 focus:border-[#f5d7a1] focus:ring-[#f5d7a1]/20'
          } disabled:opacity-60 ${className}`}
          {...props}
        />
        {rightSlot && <span className="absolute right-3 flex items-center">{rightSlot}</span>}
      </div>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, BaseFieldProps {
  children: ReactNode;
}

export function Select({ label, error, className = '', id, children, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold uppercase tracking-wider text-neutral-400"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-xl border border-white/10 bg-[#1e1e24] px-3.5 py-2.5 text-sm text-white transition-colors focus:border-[#f5d7a1] focus:outline-none focus:ring-2 focus:ring-[#f5d7a1]/20 ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, BaseFieldProps {}

export function Textarea({ label, error, className = '', id, ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold uppercase tracking-wider text-neutral-400"
        >
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`min-h-[100px] w-full rounded-xl border border-white/10 bg-[#1e1e24] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 transition-colors focus:border-[#f5d7a1] focus:outline-none focus:ring-2 focus:ring-[#f5d7a1]/20 ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}
