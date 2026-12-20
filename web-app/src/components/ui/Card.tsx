import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padded?: boolean;
  children: ReactNode;
}

export function Card({
  hoverable = false,
  padded = true,
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.07] bg-[#131317] shadow-sm ${
        padded ? 'p-5 sm:p-6' : ''
      } ${
        hoverable
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f5d7a1]/35 hover:shadow-lg hover:shadow-black/30'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
