/** @jsxRuntime automatic */
import { forwardRef, type TextareaHTMLAttributes } from 'react';
import './form-controls.css';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className = '', ...props }, ref) {
  return <textarea {...props} ref={ref} className={`studio-control studio-textarea ${className}`} />;
});