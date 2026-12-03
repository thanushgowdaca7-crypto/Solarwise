import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'

interface FormFieldProps {
  label: string
  htmlFor: string
  helperText?: string
  errorText?: string
  children: ReactNode
}

export function FormField({
  label,
  htmlFor,
  helperText,
  errorText,
  children,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={htmlFor}
        className="text-sm font-medium text-[#122019]"
      >
        {label}
      </label>
      {children}
      {errorText ? (
        <p className="text-xs text-[#B91C1C]" role="alert">
          {errorText}
        </p>
      ) : helperText ? (
        <p className="text-xs text-[#5F7367]">{helperText}</p>
      ) : null}
    </div>
  )
}

const controlBase =
  'h-10 w-full rounded-lg border border-[#122019]/15 bg-[#FEFBF3] px-3 text-sm text-[#122019] placeholder:text-[#5F7367]/80 transition-colors duration-150 focus:border-[#0F5A36] focus:outline-none focus:ring-2 focus:ring-[#0F5A36]/20'

export function TextInput({
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${controlBase} ${className}`} {...props} />
}

export function SelectInput({
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${controlBase} ${className}`} {...props}>
      {children}
    </select>
  )
}
