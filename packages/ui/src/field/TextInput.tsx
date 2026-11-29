/** @jsxRuntime automatic */
import { forwardRef, type InputHTMLAttributes } from 'react';
import './form-controls.css';


/** Native controls preserve browser validation, labels, refs and keyboard behavior. */
export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function TextInput({ className = '', ...props }, ref) {
  return <input {...props} ref={ref} className={`studio-control ${className}`} />;
});