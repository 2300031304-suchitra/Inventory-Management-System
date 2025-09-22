"use client"
import { useState } from "react"
import { X } from "lucide-react"

const MovementModal = ({ products, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    productId: "",
    quantityChanged: 0,
    type: "IN",
    notes: "",
  })
  const [errors, setErrors] = useState({})

  const movementTypes = [
    { value: "IN", label: "Stock In" },
    { value: "OUT", label: "Stock Out" },
    { value: "RETURN", label: "Return" },
    { value: "ADJUSTMENT", label: "Adjustment" },
  ]

  const validateForm = () => {
    const newErrors = {}

    if (!formData.productId) {
      newErrors.productId = "Please select a product"
    }

    if (formData.quantityChanged <= 0) {
      newErrors.quantityChanged = "Quantity must be greater than 0"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      onSave({
        ...formData,
        productId: Number.parseInt(formData.productId),
        quantityChanged: Number.parseInt(formData.quantityChanged),
      })
    }
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number.parseInt(value) || 0 : value,
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={onClose} />
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Record Inventory Movement</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product *</label>
              <select
                name="productId"
                value={formData.productId}
                onChange={handleChange}
                className={`input ${errors.productId ? "border-red-500" : ""}`}
              >
                <option value="">Select a product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} (Current: {product.quantity})
                  </option>
                ))}
              </select>
              {errors.productId && <p className="text-red-500 text-xs mt-1">{errors.productId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Movement Type *</label>
              <select name="type" value={formData.type} onChange={handleChange} className="input">
                {movementTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
              <input
                type="number"
                name="quantityChanged"
                value={formData.quantityChanged}
                onChange={handleChange}
                min="1"
                className={`input ${errors.quantityChanged ? "border-red-500" : ""}`}
                placeholder="Enter quantity"
              />
              {errors.quantityChanged && <p className="text-red-500 text-xs mt-1">{errors.quantityChanged}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="input"
                placeholder="Enter any additional notes"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Record Movement
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default MovementModal
