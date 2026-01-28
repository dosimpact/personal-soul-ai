'use client'

import { useEffect, ReactNode } from 'react'
import type { AdminV2ModalProps } from '../types/admin-v2.types'

interface AdminModalProps extends AdminV2ModalProps {
  children: ReactNode
  onClose: () => void
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

export function AdminModal({
  children,
  onClose,
  title,
  size = 'md',
  className = '',
}: AdminModalProps) {
  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  // 모달 외부 클릭으로 닫기
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  // 모달 크기 클래스
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-full mx-4',
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* 배경 오버레이 */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleBackdropClick}
      />

      {/* 모달 컨테이너 */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className={`relative w-full ${sizeClasses[size]} bg-white rounded-lg shadow-xl transform transition-all ${className}`}
        >
          {/* 모달 헤더 */}
          {title && (
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="모달 닫기"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          )}

          {/* 모달 내용 */}
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

// 모달 헤더 컴포넌트
export function ModalHeader({ title, onClose, children }: {
  title?: string
  onClose?: () => void
  children?: ReactNode
}) {
  return (
    <div className="flex items-center justify-between p-6 border-b border-gray-200">
      {title && <h3 className="text-lg font-medium text-gray-900">{title}</h3>}
      {children}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="모달 닫기"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  )
}

// 모달 내용 컴포넌트
export function ModalContent({ children, className = '' }: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`p-6 ${className}`}>
      {children}
    </div>
  )
}

// 모달 푸터 컴포넌트
export function ModalFooter({ children, className = '' }: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`flex items-center justify-end space-x-3 p-6 border-t border-gray-200 ${className}`}>
      {children}
    </div>
  )
}

// 확인 모달 컴포넌트
export function ConfirmModal({
  title,
  message,
  confirmText = '확인',
  cancelText = '취소',
  onConfirm,
  onCancel,
  type = 'default',
}: {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onCancel: () => void
  type?: 'default' | 'danger' | 'warning'
}) {
  const typeClasses = {
    default: 'bg-blue-600 hover:bg-blue-700',
    danger: 'bg-red-600 hover:bg-red-700',
    warning: 'bg-yellow-600 hover:bg-yellow-700',
  }

  return (
    <AdminModal onClose={onCancel} title={title} size="sm">
      <div className="space-y-4">
        <p className="text-gray-600">{message}</p>
        <ModalFooter>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${typeClasses[type]}`}
          >
            {confirmText}
          </button>
        </ModalFooter>
      </div>
    </AdminModal>
  )
}
