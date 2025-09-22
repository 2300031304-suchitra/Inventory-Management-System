"use client"
import { useState, useEffect } from "react"
import { X } from "lucide-react"

const SupplierModal = ({ supplier, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    contactInfo: "",
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (supplier) {
      setFormData({
        name: supplier.name || "",
        contactInfo: supplier.contactInfo || "",
      })
    }
  }, [supplier])

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = "Supplier name is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      onSave(formData)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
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
            <h3 className="text-lg font-medium text-gray-900">{supplier ? "Edit Supplier" : "Add New Supplier"}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`input ${errors.name ? "border-red-500" : ""}`}
                placeholder="Enter supplier name"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Information</label>
              <textarea
                name="contactInfo"
                value={formData.contactInfo}
                onChange={handleChange}
                rows={4}
                className="input"
                placeholder="Enter contact information (phone, email, address, etc.)"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {supplier ? "Update" : "Create"} Supplier
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default SupplierModal
