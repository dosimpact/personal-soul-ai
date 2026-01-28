'use client'

import { useState, ReactNode } from 'react'
import type { AdminV2FormProps } from '../types/admin-v2.types'

interface AdminFormProps extends AdminV2FormProps {
  children: ReactNode
  onSubmit: (data: Record<string, unknown>) => void
  onCancel?: () => void
  submitText?: string
  cancelText?: string
  loading?: boolean
}

export function AdminForm({
  children,
  onSubmit,
  onCancel,
  submitText = '제출',
  cancelText = '취소',
  loading = false,
  className = '',
}: AdminFormProps) {
  const [formData, setFormData] = useState<Record<string, unknown>>({})

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleInputChange = (name: string, value: unknown) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${className}`}>
      {/* 폼 필드들을 렌더링하고 onChange 핸들러 연결 */}
      {Array.isArray(children) 
        ? children.map((child, index) => {
            if (typeof child === 'object' && child !== null && 'props' in child) {
              return {
                ...child,
                props: {
                  ...child.props,
                  onChange: (value: unknown) => {
                    if (child.props.name) {
                      handleInputChange(child.props.name, value)
                    }
                    // 원래 onChange가 있다면 호출
                    if (child.props.onChange) {
                      child.props.onChange(value)
                    }
                  }
                }
              }
            }
            return child
          })
        : children
      }

      {/* 폼 액션 버튼들 */}
      <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {cancelText}
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              <span>처리 중...</span>
            </div>
          ) : (
            submitText
          )}
        </button>
      </div>
    </form>
  )
}

// 폼 필드 컴포넌트들
export function FormField({ label, children, required, error, className = '' }: {
  label: string
  children: ReactNode
  required?: boolean
  error?: string
  className?: string
}) {
  return (
    <div className={className}>
      <div className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </div>
      {children}
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

export function TextInput({ 
  name, 
  value, 
  onChange, 
  placeholder, 
  type = 'text',
  disabled = false,
  className = '' 
}: {
  name: string
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  type?: string
  disabled?: boolean
  className?: string
}) {
  return (
    <input
      type={type}
      name={name}
      value={value || ''}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 ${className}`}
    />
  )
}

export function TextArea({ 
  name, 
  value, 
  onChange, 
  placeholder, 
  rows = 4,
  disabled = false,
  className = '' 
}: {
  name: string
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  rows?: number
  disabled?: boolean
  className?: string
}) {
  return (
    <textarea
      name={name}
      value={value || ''}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      disabled={disabled}
      className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 ${className}`}
    />
  )
}

export function Select({ 
  name, 
  value, 
  onChange, 
  options, 
  placeholder,
  disabled = false,
  className = '' 
}: {
  name: string
  value?: string
  onChange?: (value: string) => void
  options: Array<{ value: string; label: string }>
  placeholder?: string
  disabled?: boolean
  className?: string
}) {
  return (
    <select
      name={name}
      value={value || ''}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
      className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 ${className}`}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

export function Checkbox({ 
  name, 
  checked, 
  onChange, 
  label,
  disabled = false,
  className = '' 
}: {
  name: string
  checked?: boolean
  onChange?: (checked: boolean) => void
  label: string
  disabled?: boolean
  className?: string
}) {
  return (
    <div className={`flex items-center ${className}`}>
      <input
        type="checkbox"
        name={name}
        checked={checked || false}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
      />
      <label className="ml-2 block text-sm text-gray-900">
        {label}
      </label>
    </div>
  )
}

export function RadioGroup({ 
  name, 
  value, 
  onChange, 
  options,
  disabled = false,
  className = '' 
}: {
  name: string
  value?: string
  onChange?: (value: string) => void
  options: Array<{ value: string; label: string }>
  disabled?: boolean
  className?: string
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {options.map((option) => (
        <div key={option.value} className="flex items-center">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={disabled}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 disabled:opacity-50"
          />
          <label className="ml-2 block text-sm text-gray-900">
            {option.label}
          </label>
        </div>
      ))}
    </div>
  )
}
