'use client'

import { useState, useCallback, useRef } from 'react'
import type { AdminV2Notification } from '../types/admin-v2.types'

interface NotificationOptions {
  autoClose?: boolean
  autoCloseDelay?: number
  maxNotifications?: number
}

export function useAdminNotification(options: NotificationOptions = {}) {
  const {
    autoClose = true,
    autoCloseDelay = 5000,
    maxNotifications = 5,
  } = options

  const [notifications, setNotifications] = useState<AdminV2Notification[]>([])
  const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map())

  // 알림 추가
  const addNotification = useCallback((notification: Omit<AdminV2Notification, 'id'>) => {
    const id = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const newNotification: AdminV2Notification = {
      ...notification,
      id,
      timestamp: new Date().toISOString(),
    }

    setNotifications(prev => {
      const updated = [newNotification, ...prev]
      
      // 최대 알림 수 제한
      if (updated.length > maxNotifications) {
        return updated.slice(0, maxNotifications)
      }
      
      return updated
    })

    // 자동 닫기 설정
    if (autoClose && notification.type !== 'persistent') {
      const timer = setTimeout(() => {
        removeNotification(id)
      }, autoCloseDelay)

      timersRef.current.set(id, timer)
    }

    return id
  }, [autoClose, autoCloseDelay, maxNotifications])

  // 성공 알림
  const showSuccess = useCallback((message: string, title?: string, actions?: AdminV2Notification['actions']) => {
    return addNotification({
      type: 'success',
      message,
      title,
      actions,
    })
  }, [addNotification])

  // 에러 알림
  const showError = useCallback((message: string, title?: string, actions?: AdminV2Notification['actions']) => {
    return addNotification({
      type: 'error',
      message,
      title,
      actions,
    })
  }, [addNotification])

  // 경고 알림
  const showWarning = useCallback((message: string, title?: string, actions?: AdminV2Notification['actions']) => {
    return addNotification({
      type: 'warning',
      message,
      title,
      actions,
    })
  }, [addNotification])

  // 정보 알림
  const showInfo = useCallback((message: string, title?: string, actions?: AdminV2Notification['actions']) => {
    return addNotification({
      type: 'info',
      message,
      title,
      actions,
    })
  }, [addNotification])

  // 지속 알림
  const showPersistent = useCallback((message: string, title?: string, actions?: AdminV2Notification['actions']) => {
    return addNotification({
      type: 'persistent',
      message,
      title,
      actions,
    })
  }, [addNotification])

  // 알림 제거
  const removeNotification = useCallback((id: string) => {
    // 타이머 정리
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }

    setNotifications(prev => prev.filter(notification => notification.id !== id))
  }, [])

  // 모든 알림 제거
  const clearAll = useCallback(() => {
    // 모든 타이머 정리
    timersRef.current.forEach(timer => clearTimeout(timer))
    timersRef.current.clear()

    setNotifications([])
  }, [])

  // 특정 타입의 알림만 제거
  const clearByType = useCallback((type: AdminV2Notification['type']) => {
    const notificationsToRemove = notifications.filter(n => n.type === type)
    
    notificationsToRemove.forEach(notification => {
      const timer = timersRef.current.get(notification.id)
      if (timer) {
        clearTimeout(timer)
        timersRef.current.delete(notification.id)
      }
    })

    setNotifications(prev => prev.filter(notification => notification.type !== type))
  }, [notifications])

  // 알림 업데이트
  const updateNotification = useCallback((id: string, updates: Partial<AdminV2Notification>) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, ...updates }
          : notification
      )
    )
  }, [])

  // 토스트 알림 (간단한 형태)
  const showToast = useCallback((
    message: string,
    type: 'success' | 'error' | 'warning' | 'info' = 'info',
    duration: number = 3000
  ) => {
    const id = addNotification({
      type,
      message,
      autoClose: true,
    })

    // 커스텀 지속 시간 설정
    if (duration !== autoCloseDelay) {
      const timer = timersRef.current.get(id)
      if (timer) {
        clearTimeout(timer)
      }

      const newTimer = setTimeout(() => {
        removeNotification(id)
      }, duration)

      timersRef.current.set(id, newTimer)
    }

    return id
  }, [addNotification, autoCloseDelay, removeNotification])

  // 확인 다이얼로그
  const showConfirm = useCallback((
    message: string,
    title: string = '확인',
    onConfirm: () => void,
    onCancel?: () => void
  ) => {
    const id = addNotification({
      type: 'persistent',
      message,
      title,
      actions: [
        {
          label: '확인',
          variant: 'primary',
          onClick: () => {
            onConfirm()
            removeNotification(id)
          },
        },
        {
          label: '취소',
          variant: 'secondary',
          onClick: () => {
            onCancel?.()
            removeNotification(id)
          },
        },
      ],
    })

    return id
  }, [addNotification, removeNotification])

  // 알림 통계
  const getNotificationStats = useCallback(() => {
    const stats = {
      total: notifications.length,
      byType: {
        success: notifications.filter(n => n.type === 'success').length,
        error: notifications.filter(n => n.type === 'error').length,
        warning: notifications.filter(n => n.type === 'warning').length,
        info: notifications.filter(n => n.type === 'info').length,
        persistent: notifications.filter(n => n.type === 'persistent').length,
      },
    }

    return stats
  }, [notifications])

  return {
    // 상태
    notifications,
    
    // 액션
    addNotification,
    removeNotification,
    clearAll,
    clearByType,
    updateNotification,
    
    // 편의 메서드
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showPersistent,
    showToast,
    showConfirm,
    
    // 유틸리티
    getNotificationStats,
  }
}
