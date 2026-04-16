/**
 * 文件位置：frontend/consumer/src/utils/request.ts
 * 同样适用于：frontend/farmer/src/utils/request.ts
 *             frontend/admin/src/utils/request.ts
 *
 * 修复：401 Unauthorized —— 请求未携带 Authorization: Bearer token
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

class RequestError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

function getToken(): string {
  return localStorage.getItem('token') || ''
}

function buildHeaders(isFormData = false): Record<string, string> {
  const token = getToken()
  const headers: Record<string, string> = {}

  // 只有非 FormData 时才设置 Content-Type
  // FormData 需要浏览器自动设置 boundary
  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  // ← 关键：每次请求都从 localStorage 读取最新 token
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return headers
}

async function handleResponse(res: Response) {
  if (res.status === 401) {
    // Token 过期或无效，清除登录状态并跳转登录页
    console.warn('[request] 401 Unauthorized，Token 可能已过期，请重新登录')
    // 不自动跳转，让页面自己处理
    throw new RequestError('未登录或登录已过期，请重新登录', 401)
  }

  if (!res.ok) {
    let errorMsg = `请求失败（${res.status}）`
    try {
      const errData = await res.json()
      errorMsg = errData.detail || errData.message || errorMsg
    } catch {}
    throw new RequestError(errorMsg, res.status)
  }

  // 204 No Content
  if (res.status === 204) return null

  try {
    return await res.json()
  } catch {
    return null
  }
}

const request = {
  async get(url: string, options: { params?: Record<string, any> } = {}) {
    let fullUrl = BASE_URL + url
    if (options.params) {
      const query = Object.entries(options.params)
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join('&')
      if (query) fullUrl += '?' + query
    }
    const res = await fetch(fullUrl, {
      method: 'GET',
      headers: buildHeaders(),
    })
    return handleResponse(res)
  },

  async post(url: string, data?: any) {
    const isFormData = data instanceof FormData
    const res = await fetch(BASE_URL + url, {
      method: 'POST',
      headers: buildHeaders(isFormData),
      body: isFormData ? data : (data !== undefined ? JSON.stringify(data) : undefined),
    })
    return handleResponse(res)
  },

  async put(url: string, data?: any) {
    const isFormData = data instanceof FormData
    const res = await fetch(BASE_URL + url, {
      method: 'PUT',
      headers: buildHeaders(isFormData),
      body: isFormData ? data : (data !== undefined ? JSON.stringify(data) : undefined),
    })
    return handleResponse(res)
  },

  async delete(url: string) {
    const res = await fetch(BASE_URL + url, {
      method: 'DELETE',
      headers: buildHeaders(),
    })
    return handleResponse(res)
  },
}

export default request