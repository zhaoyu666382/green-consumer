// frontend/consumer/src/utils/request.ts
// 统一请求工具：自动带 token、自动拼接 baseURL、统一错误处理

const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')

function getHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }
}

function buildUrl(path: string, params?: Record<string, any>): string {
  const url = new URL(BASE + path)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v))
      }
    })
  }
  return url.toString()
}

async function handleResponse(res: Response) {
  if (!res.ok) {
    let msg = `请求失败 (${res.status})`
    try {
      const err = await res.json()
      msg = err.detail || err.message || msg
    } catch {}
    throw new Error(msg)
  }
  // 204 No Content
  if (res.status === 204) return null
  return res.json()
}

const request = {
  async get(path: string, options?: { params?: Record<string, any> }) {
    const res = await fetch(buildUrl(path, options?.params), {
      method: 'GET',
      headers: getHeaders(),
    })
    return handleResponse(res)
  },

  async post(path: string, body?: any) {
    const res = await fetch(buildUrl(path), {
      method: 'POST',
      headers: getHeaders(),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
    return handleResponse(res)
  },

  async put(path: string, body?: any) {
    const res = await fetch(buildUrl(path), {
      method: 'PUT',
      headers: getHeaders(),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
    return handleResponse(res)
  },

  async delete(path: string) {
    const res = await fetch(buildUrl(path), {
      method: 'DELETE',
      headers: getHeaders(),
    })
    return handleResponse(res)
  },
}

export default request