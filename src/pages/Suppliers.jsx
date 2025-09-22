"use client"
import { useState, useEffect } from "react"
import { Plus, Search, Edit, Trash2, Users } from "lucide-react"
import { supplierAPI } from "../services/api"
import LoadingSpinner from "../components/LoadingSpinner"
import ErrorMessage from "../components/ErrorMessage"
import SupplierModal from "../components/SupplierModal"

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)

  const fetchSuppliers = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await supplierAPI.getAll()
      setSuppliers(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchSuppliers()
      return
    }

    try {
      setLoading(true)
      const response = await supplierAPI.search(searchTerm)
      setSuppliers(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) return

    try {
      await supplierAPI.delete(id)
      setSuppliers(suppliers.filter((s) => s.id !== id))
    } catch (err) {
      alert("Failed to delete supplier: " + err.message)
    }
  }

  const handleSave = async (supplierData) => {
    try {
      if (editingSupplier) {
        const response = await supplierAPI.update(editingSupplier.id, supplierData)
        setSuppliers(suppliers.map((s) => (s.id === editingSupplier.id ? response.data : s)))
      } else {
        const response = await supplierAPI.create(supplierData)
        setSuppliers([...suppliers, response.data])
      }
      setShowModal(false)
      setEditingSupplier(null)
    } catch (err) {
      alert("Failed to save supplier: " + err.message)
    }
  }

  useEffect(() => {
    fetchSuppliers()
  }, [])

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (searchTerm) {
        handleSearch()
      } else {
        fetchSuppliers()
      }
    }, 500)

    return () => clearTimeout(delayedSearch)
  }, [searchTerm])

  if (loading && suppliers.length === 0) return <LoadingSpinner size="lg" />
  if (error && suppliers.length === 0) return <ErrorMessage message={error} onRetry={fetchSuppliers} />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Suppliers</h1>
        <button
          onClick={() => {
            setEditingSupplier(null)
            setShowModal(true)
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Supplier
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center space-x-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search suppliers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="card">
        <div className="card-content p-0">
          {loading ? (
            <div className="p-8">
              <LoadingSpinner />
            </div>
          ) : suppliers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No suppliers found</h3>
              <p className="text-gray-600">Get started by adding your first supplier.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-head">Name</th>
                    <th className="table-head">Contact Info</th>
                    <th className="table-head">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((supplier) => (
                    <tr key={supplier.id} className="table-row">
                      <td className="table-cell font-medium">{supplier.name}</td>
                      <td className="table-cell text-gray-600">{supplier.contactInfo || "-"}</td>
                      <td className="table-cell">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setEditingSupplier(supplier)
                              setShowModal(true)
                            }}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(supplier.id)} className="text-red-600 hover:text-red-900">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Supplier Modal */}
      {showModal && (
        <SupplierModal
          supplier={editingSupplier}
          onSave={handleSave}
          onClose={() => {
            setShowModal(false)
            setEditingSupplier(null)
          }}
        />
      )}
    </div>
  )
}

export default Suppliers
