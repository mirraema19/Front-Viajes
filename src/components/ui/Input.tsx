import type { IconType } from '@/components/icons/types'
import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { fieldClasses } from './field-styles'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: IconType
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { icon: Icon, invalid, className, id, ...rest },
  ref,
) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-icon"
          size={19}
          strokeWidth={1.8}
          aria-hidden
        />
      )}
      <input
        ref={ref}
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={cn(fieldClasses(invalid, !!Icon), className)}
        {...rest}
      />
    </div>
  )
})

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  icon?: IconType
  invalid?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { icon: Icon, invalid, className, id, ...rest },
  ref,
) {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="pointer-events-none absolute top-3.5 left-3.5 text-icon" size={19} strokeWidth={1.8} aria-hidden />
      )}
      <textarea
        ref={ref}
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={cn(fieldClasses(invalid, !!Icon), 'h-auto min-h-24 resize-y py-3 leading-relaxed', className)}
        {...rest}
      />
    </div>
  )
})
