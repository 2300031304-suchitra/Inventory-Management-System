"use client"
import { useState, useEffect } from "react"
import { AlertTriangle, RefreshCw } from "lucide-react"
import { productAPI } from "../services/api"
import LoadingSpinner from "../components/LoadingSpinner"
import ErrorMessage from "../components/ErrorMessage"

const LowStock = () => {
  const [lowStockProducts, setLowStockProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchLowStockProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await productAPI.getLowStock()
      setLowStockProducts(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLowStockProducts()
  }, [])

  if (loading) return <LoadingSpinner size="lg" />
  if (error) return <ErrorMessage message={error} onRetry={fetchLowStockProducts} />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <AlertTriangle className="h-8 w-8 text-red-600" />
          <h1 className="text-3xl font-bold text-gray-900">Low Stock Alert</h1>
        </div>
        <button onClick={fetchLowStockProducts} className="btn-primary">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </button>
      </div>

      {lowStockProducts.length === 0 ? (
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 text-green-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">All products are well stocked!</h3>
          <p className="text-gray-600">No products are currently below their reorder levels.</p>
        </div>
      ) : (
        <>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
              <p className="text-red-800">
                <strong>{lowStockProducts.length}</strong> product{lowStockProducts.length !== 1 ? "s" : ""} need
                {lowStockProducts.length === 1 ? "s" : ""} restocking
              </p>
            </div>
          </div>

          <div className="card">
            <div className="card-content p-0">
              <div className="overflow-x-auto">
                <table className="table">
                  <thead className="table-header">
                    <tr>
                      <th className="table-head">Product Name</th>
                      <th className="table-head">Current Stock</th>
                      <th className="table-head">Reorder Level</th>
                      <th className="table-head">Shortage</th>
                      <th className="table-head">Value at Risk</th>
                      <th className="table-head">Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockProducts.map((product) => {
                      const shortage = product.reorderLevel - product.quantity
                      const valueAtRisk = shortage * product.price
                      const priority = product.quantity === 0 ? "Critical" : shortage > 10 ? "High" : "Medium"
                      const priorityColor =
                        priority === "Critical"
                          ? "bg-red-100 text-red-800"
                          : priority === "High"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-yellow-100 text-yellow-800"

                      return (
                        <tr key={product.id} className="table-row">
                          <td className="table-cell font-medium">{product.name}</td>
                          <td className="table-cell">
                            <span className={product.quantity === 0 ? "text-red-600 font-bold" : "text-orange-600"}>
                              {product.quantity}
                            </span>
                          </td>
                          <td className="table-cell">{product.reorderLevel}</td>
                          <td className="table-cell text-red-600 font-medium">{shortage}</td>
                          <td className="table-cell">${valueAtRisk.toFixed(2)}</td>
                          <td className="table-cell">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColor}`}
                            >
                              {priority}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-blue-900 mb-2">Recommended Actions</h3>
            <ul className="text-blue-800 space-y-1">
              <li>• Contact suppliers for urgent restocking of critical items</li>
              <li>• Review reorder levels for frequently low-stock products</li>
              <li>• Consider increasing safety stock for high-priority items</li>
              <li>• Set up automated alerts for better inventory management</li>
            </ul>
          </div>
        </>
      )}
    </div>
  )
}

export default LowStock
