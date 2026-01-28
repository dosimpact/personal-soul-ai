'use client'

import { useState, useCallback, useRef } from 'react'

interface FormField {
  name: string
  value: unknown
  required?: boolean
  validator?: (value: unknown) => string | null
}

interface FormState<T> {
  values: T
  errors: Record<string, string>
  touched: Record<string, boolean>
  isSubmitting: boolean
  isValid: boolean
}

interface FormOptions<T> {
  initialValues: T
  onSubmit: (values: T) => Promise<void> | void
  onValidate?: (values: T) => Record<string, string>
  validateOnChange?: boolean
  validateOnBlur?: boolean
}

export function useAdminForm<T extends Record<string, unknown>>(options: FormOptions<T>) {
  const {
    initialValues,
    onSubmit,
    onValidate,
    validateOnChange = true,
    validateOnBlur = true,
  } = options

  const [state, setState] = useState<FormState<T>>({
    values: initialValues,
    errors: {},
    touched: {},
    isSubmitting: false,
    isValid: true,
  })

  const initialValuesRef = useRef(initialValues)

  // 필드 값 설정
  const setFieldValue = useCallback((name: keyof T, value: unknown) => {
    setState(prev => {
      const newValues = { ...prev.values, [name]: value }
      const newErrors = { ...prev.errors }
      
      // 에러 제거
      if (newErrors[name as string]) {
        delete newErrors[name as string]
      }

      // 유효성 검사
      if (validateOnChange && onValidate) {
        const validationErrors = onValidate(newValues)
        newErrors[name as string] = validationErrors[name as string] || ''
      }

      return {
        ...prev,
        values: newValues,
        errors: newErrors,
        isValid: Object.keys(newErrors).length === 0 || Object.values(newErrors).every(error => !error),
      }
    })
  }, [validateOnChange, onValidate])

  // 필드 터치
  const setFieldTouched = useCallback((name: keyof T, touched: boolean = true) => {
    setState(prev => ({
      ...prev,
      touched: { ...prev.touched, [name]: touched },
    }))
  }, [])

  // 필드 에러 설정
  const setFieldError = useCallback((name: keyof T, error: string) => {
    setState(prev => ({
      ...prev,
      errors: { ...prev.errors, [name]: error },
      isValid: false,
    }))
  }, [])

  // 모든 에러 설정
  const setErrors = useCallback((errors: Record<string, string>) => {
    setState(prev => ({
      ...prev,
      errors,
      isValid: Object.keys(errors).length === 0 || Object.values(errors).every(error => !error),
    }))
  }, [])

  // 폼 제출
  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault()
    }

    // 유효성 검사
    if (onValidate) {
      const validationErrors = onValidate(state.values)
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors)
        return
      }
    }

    setState(prev => ({ ...prev, isSubmitting: true }))

    try {
      await onSubmit(state.values)
      
      // 성공 시 폼 초기화
      setState(prev => ({
        ...prev,
        values: initialValuesRef.current,
        errors: {},
        touched: {},
        isSubmitting: false,
        isValid: true,
      }))
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '폼 제출 중 오류가 발생했습니다.'
      
      // 일반적인 에러 메시지 설정
      setState(prev => ({
        ...prev,
        errors: { ...prev.errors, _form: errorMessage },
        isSubmitting: false,
        isValid: false,
      }))
    }
  }, [state.values, onSubmit, onValidate, setErrors])

  // 폼 리셋
  const resetForm = useCallback(() => {
    setState({
      values: initialValuesRef.current,
      errors: {},
      touched: {},
      isSubmitting: false,
      isValid: true,
    })
  }, [])

  // 필드 리셋
  const resetField = useCallback((name: keyof T) => {
    setState(prev => ({
      ...prev,
      values: { ...prev.values, [name]: initialValuesRef.current[name] },
      errors: { ...prev.errors, [name]: '' },
      touched: { ...prev.touched, [name]: false },
    }))
  }, [])

  // 필드 변경 핸들러
  const handleChange = useCallback((name: keyof T) => (value: unknown) => {
    setFieldValue(name, value)
  }, [setFieldValue])

  // 필드 블러 핸들러
  const handleBlur = useCallback((name: keyof T) => () => {
    setFieldTouched(name, true)
    
    if (validateOnBlur && onValidate) {
      const validationErrors = onValidate(state.values)
      if (validationErrors[name as string]) {
        setFieldError(name, validationErrors[name as string])
      }
    }
  }, [setFieldTouched, validateOnBlur, onValidate, state.values, setFieldError])

  // 필드 값 가져오기
  const getFieldValue = useCallback((name: keyof T) => {
    return state.values[name]
  }, [state.values])

  // 필드 에러 가져오기
  const getFieldError = useCallback((name: keyof T) => {
    return state.errors[name as string] || ''
  }, [state.errors])

  // 필드 터치 상태 가져오기
  const getFieldTouched = useCallback((name: keyof T) => {
    return state.touched[name as string] || false
  }, [state.touched])

  // 폼이 변경되었는지 확인
  const isDirty = useCallback(() => {
    return JSON.stringify(state.values) !== JSON.stringify(initialValuesRef.current)
  }, [state.values])

  // 특정 필드가 변경되었는지 확인
  const isFieldDirty = useCallback((name: keyof T) => {
    return state.values[name] !== initialValuesRef.current[name]
  }, [state.values])

  return {
    // 상태
    values: state.values,
    errors: state.errors,
    touched: state.touched,
    isSubmitting: state.isSubmitting,
    isValid: state.isValid,

    // 액션
    setFieldValue,
    setFieldTouched,
    setFieldError,
    setErrors,
    handleSubmit,
    resetForm,
    resetField,

    // 핸들러
    handleChange,
    handleBlur,

    // 유틸리티
    getFieldValue,
    getFieldError,
    getFieldTouched,
    isDirty,
    isFieldDirty,
  }
}

// 간단한 폼 훅 (기본적인 폼 관리만 필요한 경우)
export function useSimpleForm<T extends Record<string, unknown>>(
  initialValues: T,
  onSubmit: (values: T) => Promise<void> | void
) {
  const [values, setValues] = useState<T>(initialValues)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = useCallback((name: keyof T, value: unknown) => {
    setValues(prev => ({ ...prev, [name]: value }))
  }, [])

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault()
    }

    setIsSubmitting(true)
    try {
      await onSubmit(values)
      setValues(initialValues) // 성공 시 초기화
    } catch (error) {
      console.error('Form submission error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }, [values, onSubmit, initialValues])

  const reset = useCallback(() => {
    setValues(initialValues)
  }, [initialValues])

  return {
    values,
    isSubmitting,
    handleChange,
    handleSubmit,
    reset,
  }
}
