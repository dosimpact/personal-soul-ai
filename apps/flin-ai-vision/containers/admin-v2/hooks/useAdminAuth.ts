'use client'

import { useState, useEffect, useCallback } from 'react'

interface AdminUser {
  id: string
  email: string
  name: string
  role: 'admin' | 'super_admin' | 'moderator'
  permissions: string[]
}

interface AdminAuthState {
  user: AdminUser | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export function useAdminAuth() {
  const [authState, setAuthState] = useState<AdminAuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  })

  // 인증 상태 확인
  const checkAuth = useCallback(async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
      
      // TODO: 실제 인증 API 호출
      // const response = await fetch('/api/admin/auth/check')
      // const data = await response.json()
      
      // 임시 데이터 (실제 구현 시 제거)
      const mockUser: AdminUser = {
        id: '1',
        email: 'admin@example.com',
        name: '관리자',
        role: 'admin',
        permissions: ['read', 'write', 'delete', 'manage_users'],
      }

      setAuthState({
        user: mockUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      })
    } catch (error) {
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof Error ? error.message : '인증 확인 중 오류가 발생했습니다.',
      })
    }
  }, [])

  // 로그인
  const login = useCallback(async (email: string, password: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
      
      // TODO: 실제 로그인 API 호출
      // const response = await fetch('/api/admin/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email, password }),
      // })
      // const data = await response.json()
      
      // 임시 로그인 로직 (실제 구현 시 제거)
      if (email === 'admin@example.com' && password === 'password') {
        const mockUser: AdminUser = {
          id: '1',
          email: 'admin@example.com',
          name: '관리자',
          role: 'admin',
          permissions: ['read', 'write', 'delete', 'manage_users'],
        }

        setAuthState({
          user: mockUser,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        })
        
        // 로컬 스토리지에 토큰 저장 (실제 구현 시)
        localStorage.setItem('admin_token', 'mock_token')
        
        return { success: true }
      }
      
      throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '로그인 중 오류가 발생했습니다.'
      setAuthState(prev => ({ ...prev, isLoading: false, error: errorMessage }))
      return { success: false, error: errorMessage }
    }
  }, [])

  // 로그아웃
  const logout = useCallback(async () => {
    try {
      // TODO: 실제 로그아웃 API 호출
      // await fetch('/api/admin/auth/logout', { method: 'POST' })
      
      // 로컬 스토리지에서 토큰 제거
      localStorage.removeItem('admin_token')
      
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      })
      
      return { success: true }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '로그아웃 중 오류가 발생했습니다.'
      setAuthState(prev => ({ ...prev, error: errorMessage }))
      return { success: false, error: errorMessage }
    }
  }, [])

  // 권한 확인
  const hasPermission = useCallback((permission: string) => {
    if (!authState.user) return false
    return authState.user.permissions.includes(permission)
  }, [authState.user])

  // 역할 확인
  const hasRole = useCallback((role: AdminUser['role']) => {
    if (!authState.user) return false
    return authState.user.role === role
  }, [authState.user])

  // 초기 인증 상태 확인
  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    if (token) {
      checkAuth()
    } else {
      setAuthState(prev => ({ ...prev, isLoading: false }))
    }
  }, [checkAuth])

  return {
    ...authState,
    login,
    logout,
    checkAuth,
    hasPermission,
    hasRole,
  }
}
