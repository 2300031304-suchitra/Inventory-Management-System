import axios from "axios"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9091/api"

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 second timeout
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error("[API Request Error]", error)
    return Promise.reject(error)
  },
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error("[API Response Error]", error)

    // Handle different error scenarios
    if (error.code === "ECONNABORTED") {
      error.message = "Request timeout - please check your connection"
    } else if (error.response?.status === 404) {
      error.message = "Resource not found"
    } else if (error.response?.status === 500) {
      error.message = "Server error - please try again later"
    } else if (error.response?.status >= 400 && error.response?.status < 500) {
      error.message = error.response?.data?.message || "Client error occurred"
    } else if (!error.response) {
      error.message = "Unable to connect to server - please check if the backend is running"
    }

    return Promise.reject(error)
  },
)

// Health check function
export const healthCheck = async () => {
  try {
    const response = await api.get("/dashboard/stats")
    return { status: "connected", data: response.data }
  } catch (error) {
    return { status: "disconnected", error: error.message }
  }
}

// Product API
export const productAPI = {
  getAll: () => api.get("/products"),
  getById: (id) => api.get(`/products/${id}`),
  create: (product) => api.post("/products", product),
  update: (id, product) => api.put(`/products/${id}`, product),
  delete: (id) => api.delete(`/products/${id}`),
  getLowStock: () => api.get("/products/low-stock"),
  search: (name) => api.get(`/products/search?name=${encodeURIComponent(name)}`),
  getTotalValue: () => api.get("/products/stats/total-value"),
  getCount: () => api.get("/products/stats/count"),
}

// Supplier API
export const supplierAPI = {
  getAll: () => api.get("/suppliers"),
  getById: (id) => api.get(`/suppliers/${id}`),
  create: (supplier) => api.post("/suppliers", supplier),
  update: (id, supplier) => api.put(`/suppliers/${id}`, supplier),
  delete: (id) => api.delete(`/suppliers/${id}`),
  search: (name) => api.get(`/suppliers/search?name=${encodeURIComponent(name)}`),
  getCount: () => api.get("/suppliers/stats/count"),
}

// Movement API
export const movementAPI = {
  getAll: () => api.get("/movements"),
  getRecent: () => api.get("/movements/recent"),
  getByProduct: (productId) => api.get(`/movements/product/${productId}`),
  getByType: (type) => api.get(`/movements/type/${type}`),
  getByDateRange: (start, end) => api.get(`/movements/date-range?start=${start}&end=${end}`),
  create: (movement) => api.post("/movements", movement),
}

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get("/dashboard/stats"),
}

export default api
