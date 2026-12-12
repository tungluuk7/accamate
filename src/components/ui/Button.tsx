import type { ComponentPropsWithoutRef } from 'react';

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: 'primary' | 'outline' | 'link';
  size?: 'normal' | 'large' | 'compact';
};

const variants = { primary: 'btn-primary', outline: 'btn-outline', link: 'btn-link' };
const sizes = { normal: '', compact: 'btn-compact', large: 'btn-large' };

export function Button({
  variant = 'primary', size = 'normal', type = 'button', className = '', ...props
}: ButtonProps) {
  return <button type={type} className={`btn ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}
