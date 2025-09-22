"use client"
import { useState, useEffect } from "react"
import { Plus, Activity, Filter } from "lucide-react"
import { movementAPI, productAPI } from "../services/api"
import LoadingSpinner from "../components/LoadingSpinner"
import ErrorMessage from "../components/ErrorMessage"
import MovementModal from "../components/MovementModal"

const Movements = () => {
  const [movements, setMovements] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [filterType, setFilterType] = useState("")

  const fetchMovements = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await movementAPI.getAll()
      setMovements(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getAll()
      setProducts(response.data)
    } catch (err) {
      console.error("Failed to fetch products:", err)
    }
  }

  const handleFilterByType = async (type) => {
    if (!type) {
      fetchMovements()
      return
    }

    try {
      setLoading(true)
      const response = await movementAPI.getByType(type)
      setMovements(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (movementData) => {
    try {
      const response = await movementAPI.create(movementData)
      setMovements([response.data, ...movements])
      setShowModal(false)
    } catch (err) {
      alert("Failed to save movement: " + err.message)
    }
  }

  useEffect(() => {
    fetchMovements()
    fetchProducts()
  }, [])

  useEffect(() => {
    handleFilterByType(filterType)
  }, [filterType])

  const getMovementTypeColor = (type) => {
    switch (type) {
      case "IN":
        return "bg-green-100 text-green-800"
      case "OUT":
        return "bg-red-100 text-red-800"
      case "RETURN":
        return "bg-blue-100 text-blue-800"
      case "ADJUSTMENT":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading && movements.length === 0) return <LoadingSpinner size="lg" />
  if (error && movements.length === 0) return <ErrorMessage message={error} onRetry={fetchMovements} />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Inventory Movements</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          Record Movement
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input w-auto">
            <option value="">All Types</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>
            <option value="RETURN">Return</option>
            <option value="ADJUSTMENT">Adjustment</option>
          </select>
        </div>
      </div>

      {/* Movements Table */}
      <div className="card">
        <div className="card-content p-0">
          {loading ? (
            <div className="p-8">
              <LoadingSpinner />
            </div>
          ) : movements.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No movements found</h3>
              <p className="text-gray-600">Start by recording your first inventory movement.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-head">Product</th>
                    <th className="table-head">Type</th>
                    <th className="table-head">Quantity</th>
                    <th className="table-head">Date</th>
                    <th className="table-head">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((movement) => (
                    <tr key={movement.id} className="table-row">
                      <td className="table-cell font-medium">
                        {movement.productName || `Product #${movement.productId}`}
                      </td>
                      <td className="table-cell">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getMovementTypeColor(movement.type)}`}
                        >
                          {movement.type}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span
                          className={
                            movement.type === "IN" || movement.type === "RETURN" ? "text-green-600" : "text-red-600"
                          }
                        >
                          {movement.type === "IN" || movement.type === "RETURN" ? "+" : "-"}
                          {movement.quantityChanged}
                        </span>
                      </td>
                      <td className="table-cell text-gray-600">
                        {new Date(movement.timestamp).toLocaleDateString()}{" "}
                        {new Date(movement.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="table-cell text-gray-600">{movement.notes || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Movement Modal */}
      {showModal && <MovementModal products={products} onSave={handleSave} onClose={() => setShowModal(false)} />}
    </div>
  )
}

export default Movements
