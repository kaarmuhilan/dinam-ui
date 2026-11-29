/** @jsxRuntime automatic */
import { forwardRef, type SelectHTMLAttributes } from 'react';
import './form-controls.css';

export const NativeSelect = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function NativeSelect({ className = '', ...props }, ref) {
  return <select {...props} ref={ref} className={`studio-control studio-select ${className}`} />;
});