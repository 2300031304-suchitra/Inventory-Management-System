"use client"
import { useState, useEffect } from "react"
import { BarChart3, Download, Calendar } from "lucide-react"
import { productAPI, supplierAPI, movementAPI } from "../services/api"
import LoadingSpinner from "../components/LoadingSpinner"
import ErrorMessage from "../components/ErrorMessage"

const Reports = () => {
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchReportData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [productsRes, suppliersRes, movementsRes, totalValueRes] = await Promise.all([
        productAPI.getAll(),
        supplierAPI.getAll(),
        movementAPI.getRecent(),
        productAPI.getTotalValue(),
      ])

      const products = productsRes.data
      const suppliers = suppliersRes.data
      const movements = movementsRes.data
      const totalValue = totalValueRes.data

      // Calculate additional metrics
      const lowStockCount = products.filter((p) => p.lowStock).length
      const outOfStockCount = products.filter((p) => p.quantity === 0).length
      const averagePrice = products.length > 0 ? products.reduce((sum, p) => sum + p.price, 0) / products.length : 0

      // Movement statistics
      const movementStats = movements.reduce((acc, movement) => {
        acc[movement.type] = (acc[movement.type] || 0) + 1
        return acc
      }, {})

      setReportData({
        products,
        suppliers,
        movements,
        totalValue,
        lowStockCount,
        outOfStockCount,
        averagePrice,
        movementStats,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const exportReport = () => {
    if (!reportData) return

    const reportContent = `
INVENTORY MANAGEMENT REPORT
Generated on: ${new Date().toLocaleDateString()}

SUMMARY STATISTICS:
- Total Products: ${reportData.products.length}
- Total Suppliers: ${reportData.suppliers.length}
- Total Inventory Value: $${reportData.totalValue.toLocaleString()}
- Low Stock Items: ${reportData.lowStockCount}
- Out of Stock Items: ${reportData.outOfStockCount}
- Average Product Price: $${reportData.averagePrice.toFixed(2)}

PRODUCT DETAILS:
${reportData.products
  .map((p) => `${p.name} - Qty: ${p.quantity}, Price: $${p.price}, Status: ${p.lowStock ? "Low Stock" : "In Stock"}`)
  .join("\n")}

SUPPLIER DETAILS:
${reportData.suppliers.map((s) => `${s.name} - Contact: ${s.contactInfo || "N/A"}`).join("\n")}

RECENT MOVEMENTS:
${reportData.movements
  .map(
    (m) =>
      `${m.productName} - ${m.type} - Qty: ${m.quantityChanged} - Date: ${new Date(m.timestamp).toLocaleDateString()}`,
  )
  .join("\n")}
    `

    const blob = new Blob([reportContent], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `inventory-report-${new Date().toISOString().split("T")[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    fetchReportData()
  }, [])

  if (loading) return <LoadingSpinner size="lg" />
  if (error) return <ErrorMessage message={error} onRetry={fetchReportData} />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <BarChart3 className="h-8 w-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        </div>
        <div className="flex space-x-3">
          <button onClick={exportReport} className="btn-secondary">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
          <button onClick={fetchReportData} className="btn-primary">
            <Calendar className="h-4 w-4 mr-2" />
            Refresh Data
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary-600">{reportData?.products.length || 0}</p>
              <p className="text-sm text-gray-600">Total Products</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">${(reportData?.totalValue || 0).toLocaleString()}</p>
              <p className="text-sm text-gray-600">Inventory Value</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-600">{reportData?.lowStockCount || 0}</p>
              <p className="text-sm text-gray-600">Low Stock Items</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">{reportData?.outOfStockCount || 0}</p>
              <p className="text-sm text-gray-600">Out of Stock</p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products by Value */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Top Products by Value</h3>
          </div>
          <div className="card-content">
            <div className="space-y-3">
              {reportData?.products
                .sort((a, b) => b.quantity * b.price - a.quantity * a.price)
                .slice(0, 5)
                .map((product, index) => (
                  <div key={product.id} className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-600">
                        Qty: {product.quantity} × ${product.price}
                      </p>
                    </div>
                    <p className="font-bold text-primary-600">${(product.quantity * product.price).toFixed(2)}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Movement Statistics */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Movement Statistics</h3>
          </div>
          <div className="card-content">
            <div className="space-y-3">
              {Object.entries(reportData?.movementStats || {}).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-gray-900">{type}</span>
                  <span className="font-bold text-primary-600">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stock Status Overview */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Stock Status Overview</h3>
        </div>
        <div className="card-content">
          <div className="overflow-x-auto">
            <table className="table">
              <thead className="table-header">
                <tr>
                  <th className="table-head">Product</th>
                  <th className="table-head">Current Stock</th>
                  <th className="table-head">Reorder Level</th>
                  <th className="table-head">Unit Price</th>
                  <th className="table-head">Total Value</th>
                  <th className="table-head">Status</th>
                </tr>
              </thead>
              <tbody>
                {reportData?.products.map((product) => (
                  <tr key={product.id} className="table-row">
                    <td className="table-cell font-medium">{product.name}</td>
                    <td className="table-cell">{product.quantity}</td>
                    <td className="table-cell">{product.reorderLevel}</td>
                    <td className="table-cell">${product.price}</td>
                    <td className="table-cell">${(product.quantity * product.price).toFixed(2)}</td>
                    <td className="table-cell">
                      {product.quantity === 0 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Out of Stock
                        </span>
                      ) : product.lowStock ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          In Stock
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Reports
