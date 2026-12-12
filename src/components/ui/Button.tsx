import type { ComponentPropsWithoutRef } from 'react';

const variants = {
  primary: 'bg-acca text-white hover:bg-acca-dark',
  outline: 'border border-acca text-acca hover:bg-acca hover:text-white',
  link: 'text-acca hover:underline',
};

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: keyof typeof variants;
  size?: 'normal' | 'large' | 'compact';
};

export function Button({
  variant = 'primary', size = 'normal', type = 'button', className = '', ...props
}: ButtonProps) {
  const sizes = {
    normal: 'rounded-md px-4 py-2 font-medium',
    large: 'rounded-md px-4 py-4 font-bold',
    compact: 'rounded px-4 py-2 text-sm font-bold',
  };
  const shape = variant === 'link' ? 'font-medium' : sizes[size];
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${shape} ${className}`}
      {...props}
    />
  );
}
