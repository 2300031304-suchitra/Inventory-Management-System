"use client"
import { Package, Users, DollarSign, AlertTriangle, TrendingUp, Activity } from "lucide-react"
import { dashboardAPI } from "../services/api"
import { useApi } from "../hooks/useApi"
import LoadingSpinner from "../components/LoadingSpinner"
import ErrorMessage from "../components/ErrorMessage"

const Dashboard = () => {
  const { data: stats, loading, error, refetch } = useApi(() => dashboardAPI.getStats())

  const statCards = [
    {
      title: "Total Products",
      value: stats?.totalProducts || 0,
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Total Suppliers",
      value: stats?.totalSuppliers || 0,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Inventory Value",
      value: `$${(stats?.totalInventoryValue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Low Stock Items",
      value: stats?.lowStockProducts || 0,
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ]

  if (loading) return <LoadingSpinner size="lg" />
  if (error) return <ErrorMessage message={error} onRetry={refetch} />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <button onClick={refetch} className="btn-primary">
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="card">
              <div className="card-content">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 ${stat.bgColor} p-3 rounded-lg`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Recent Movements
            </h3>
          </div>
          <div className="card-content">
            {stats?.recentMovements && stats.recentMovements.length > 0 ? (
              <div className="space-y-3">
                {stats.recentMovements.slice(0, 5).map((movement) => (
                  <div key={movement.id} className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{movement.productName}</p>
                      <p className="text-xs text-gray-500">
                        {movement.type} • {new Date(movement.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        movement.type === "IN" || movement.type === "RETURN" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {movement.type === "IN" || movement.type === "RETURN" ? "+" : "-"}
                      {movement.quantityChanged}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No recent movements</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Quick Actions
            </h3>
          </div>
          <div className="card-content">
            <div className="space-y-3">
              <button className="w-full btn-primary text-left">Add New Product</button>
              <button className="w-full btn-secondary text-left">Record Stock Movement</button>
              <button className="w-full btn-secondary text-left">Add Supplier</button>
              <button className="w-full btn-secondary text-left">View Low Stock Items</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
