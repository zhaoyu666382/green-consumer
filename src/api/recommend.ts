// frontend/consumer/src/api/recommend.ts

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export interface RecommendItem {
  id: number
  name: string
  price: number
  unit: string
  category: string | null
  origin: string | null
  organic_certified: boolean
  image_url: string | null
  reason: string
}

export interface RecommendResponse {
  items: RecommendItem[]
  signals: {
    view_cat: string | null
    buy_cat: string | null
  }
}

export async function fetchRecommendations(): Promise<RecommendResponse> {
  const res = await fetch(`${BASE}/api/recommendations/`, {
    headers: { ...authHeaders() },
  })
  if (!res.ok) throw new Error(`推荐接口请求失败: ${res.status}`)
  return res.json()
}