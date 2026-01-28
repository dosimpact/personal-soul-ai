'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

interface AdminDataState<T> {
  data: T[]
  isLoading: boolean
  error: string | null
  hasMore: boolean
  totalCount: number
}

interface AdminDataOptions {
  pageSize?: number
  autoRefresh?: boolean
  refreshInterval?: number
  onError?: (error: string) => void
}

export function useAdminData<T>(
  fetchFunction: (params: {
    page: number
    pageSize: number
    search?: string
    filters?: Record<string, unknown>
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }) => Promise<{
    data: T[]
    totalCount: number
    hasMore: boolean
  }>,
  options: AdminDataOptions = {}
) {
  const {
    pageSize = 20,
    autoRefresh = false,
    refreshInterval = 30000, // 30초
    onError,
  } = options

  const [state, setState] = useState<AdminDataState<T>>({
    data: [],
    isLoading: false,
    error: null,
    hasMore: false,
    totalCount: 0,
  })

  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({})
  const [sortBy, setSortBy] = useState('')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const refreshTimerRef = useRef<NodeJS.Timeout>(undefined)
  const abortControllerRef = useRef<AbortController>(undefined)

  // 데이터 로드
  const loadData = useCallback(async (
    page: number = 1,
    resetData: boolean = false
  ) => {
    try {
      // 이전 요청 취소
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }

      abortControllerRef.current = new AbortController()

      setState(prev => ({
        ...prev,
        isLoading: true,
        error: null,
      }))

      const result = await fetchFunction({
        page,
        pageSize,
        search: searchTerm,
        filters,
        sortBy,
        sortOrder,
      })

      setState(prev => ({
        ...prev,
        data: resetData ? result.data : [...prev.data, ...result.data],
        isLoading: false,
        hasMore: result.hasMore,
        totalCount: result.totalCount,
      }))

      setCurrentPage(page)
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return // 요청이 취소된 경우
      }

      const errorMessage = error instanceof Error ? error.message : '데이터를 불러오는 중 오류가 발생했습니다.'
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }))

      onError?.(errorMessage)
    }
  }, [fetchFunction, pageSize, searchTerm, filters, sortBy, sortOrder, onError])

  // 초기 데이터 로드
  useEffect(() => {
    loadData(1, true)
  }, [loadData])

  // 자동 새로고침 설정
  useEffect(() => {
    if (autoRefresh) {
      refreshTimerRef.current = setInterval(() => {
        loadData(1, true)
      }, refreshInterval)

      return () => {
        if (refreshTimerRef.current) {
          clearInterval(refreshTimerRef.current)
        }
      }
    }
  }, [autoRefresh, refreshInterval, loadData])

  // 다음 페이지 로드
  const loadNextPage = useCallback(() => {
    if (!state.isLoading && state.hasMore) {
      loadData(currentPage + 1, false)
    }
  }, [loadData, currentPage, state.isLoading, state.hasMore])

  // 첫 페이지로 새로고침
  const refresh = useCallback(() => {
    loadData(1, true)
  }, [loadData])

  // 검색
  const search = useCallback((term: string) => {
    setSearchTerm(term)
    setCurrentPage(1)
    // 검색어가 변경되면 첫 페이지부터 다시 로드
    setTimeout(() => loadData(1, true), 300) // 디바운싱
  }, [loadData])

  // 필터 적용
  const applyFilters = useCallback((newFilters: Record<string, unknown>) => {
    setFilters(newFilters)
    setCurrentPage(1)
    // 필터가 변경되면 첫 페이지부터 다시 로드
    setTimeout(() => loadData(1, true), 300)
  }, [loadData])

  // 정렬 변경
  const changeSort = useCallback((field: string, order: 'asc' | 'desc') => {
    setSortBy(field)
    setSortOrder(order)
    setCurrentPage(1)
    // 정렬이 변경되면 첫 페이지부터 다시 로드
    setTimeout(() => loadData(1, true), 300)
  }, [loadData])

  // 특정 항목 업데이트
  const updateItem = useCallback((id: string | number, updates: Partial<T>) => {
    setState(prev => ({
      ...prev,
      data: prev.data.map(item => {
        if ((item as any).id === id) {
          return { ...item, ...updates }
        }
        return item
      }),
    }))
  }, [])

  // 특정 항목 삭제
  const removeItem = useCallback((id: string | number) => {
    setState(prev => ({
      ...prev,
      data: prev.data.filter(item => (item as any).id !== id),
      totalCount: prev.totalCount - 1,
    }))
  }, [])

  // 특정 항목 추가
  const addItem = useCallback((item: T) => {
    setState(prev => ({
      ...prev,
      data: [item, ...prev.data],
      totalCount: prev.totalCount + 1,
    }))
  }, [])

  // 정리
  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  return {
    // 상태
    ...state,
    currentPage,
    searchTerm,
    filters,
    sortBy,
    sortOrder,

    // 액션
    loadData,
    loadNextPage,
    refresh,
    search,
    applyFilters,
    changeSort,
    updateItem,
    removeItem,
    addItem,

    // 유틸리티
    isFirstPage: currentPage === 1,
    isLastPage: !state.hasMore,
    totalPages: Math.ceil(state.totalCount / pageSize),
  }
}

// 단일 항목 데이터 훅
export function useAdminSingleData<T>(
  fetchFunction: (id: string | number) => Promise<T>,
  id?: string | number
) {
  const [state, setState] = useState<{
    data: T | null
    isLoading: boolean
    error: string | null
  }>({
    data: null,
    isLoading: false,
    error: null,
  })

  const loadData = useCallback(async () => {
    if (!id) return

    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }))
      const data = await fetchFunction(id)
      setState({ data, isLoading: false, error: null })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '데이터를 불러오는 중 오류가 발생했습니다.'
      setState(prev => ({ ...prev, isLoading: false, error: errorMessage }))
    }
  }, [fetchFunction, id])

  useEffect(() => {
    loadData()
  }, [loadData])

  const refresh = useCallback(() => {
    loadData()
  }, [loadData])

  return {
    ...state,
    refresh,
  }
}
