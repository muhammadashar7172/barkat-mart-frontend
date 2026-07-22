const API_BASE = import.meta.env.VITE_API_URL || '/api'

const getToken = () => localStorage.getItem('token')

const headers = (extra = {}) => {
  const h = { 'Content-Type': 'application/json', ...extra }
  const token = getToken()
  if (token) h['Authorization'] = `Bearer ${token}`
  return h
}

export const api = {
  get: async (url) => {
    const res = await fetch(`${API_BASE}${url}`, { headers: headers() })
    if (!res.ok) throw await res.json()
    return res.json()
  },

  post: async (url, body) => {
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'POST', headers: headers(), body: JSON.stringify(body)
    })
    if (!res.ok) throw await res.json()
    return res.json()
  },

  put: async (url, body) => {
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'PUT', headers: headers(), body: JSON.stringify(body)
    })
    if (!res.ok) throw await res.json()
    return res.json()
  },

  delete: async (url) => {
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'DELETE', headers: headers()
    })
    if (!res.ok) throw await res.json()
    return res.json()
  },

  upload: async (url, formData) => {
    const h = {}
    const token = getToken()
    if (token) h['Authorization'] = `Bearer ${token}`
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'POST', headers: h, body: formData
    })
    if (!res.ok) throw await res.json()
    return res.json()
  },

  uploadPut: async (url, formData) => {
    const h = {}
    const token = getToken()
    if (token) h['Authorization'] = `Bearer ${token}`
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'PUT', headers: h, body: formData
    })
    if (!res.ok) throw await res.json()
    return res.json()
  },
}
