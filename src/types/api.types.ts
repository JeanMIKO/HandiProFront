export interface ApiResponse<T = any> {
  data: T
  status: number
  statusText: string
  headers: any
  config: any
}

export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>
  detail?: string
}

export interface PaginatedResponse<T> {
  results: T[]
  count: number
  next: string | null
  previous: string | null
  page: number
  total_pages: number
}

export interface QueryParams {
  page?: number
  page_size?: number
  search?: string
  ordering?: string
  [key: string]: any
}