"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { getHomeServices, deleteHomeService, type HomeService } from "../firebase/homeServiceService"
import { Package, Plus, Edit, Trash2, AlertTriangle } from "lucide-react"

function HomeServiceList() {
  const [services, setServices] = useState<HomeService[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      setLoading(true)
      const servicesData = await getHomeServices()
      setServices(servicesData)
    } catch (error) {
      console.error("Error fetching services:", error)
      setError("Failed to load services")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (serviceId: string) => {
    setConfirmDelete(serviceId)
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return

    try {
      await deleteHomeService(confirmDelete)
      setServices(services.filter((service) => service.id !== confirmDelete))
      setConfirmDelete(null)
    } catch (error) {
      console.error("Error deleting service:", error)
      setError("Failed to delete service")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading services...</div>
      </div>
    )
  }

  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="flex flex-col items-start justify-between gap-4 mb-6 sm:flex-row sm:items-center">
        <div className="flex items-center">
          <Package className="w-6 h-6 mr-2 text-blue-600" />
          <h1 className="text-2xl font-bold tracking-tight">Home Services</h1>
        </div>
        <Link to="/home-service/add">
          <button className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            <Plus className="w-4 h-4 mr-2" />
            Add New Service
          </button>
        </Link>
      </div>

      {error && (
        <div className="p-4 mb-6 border-l-4 border-red-500 rounded-md bg-red-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {services.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-lg shadow-md">
          <Package className="w-12 h-12 mx-auto mb-2 text-gray-400" />
          <p className="text-lg text-gray-500">No services found.</p>
          <Link to="/home-service/add">
            <button className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800">
              Add your first service
            </button>
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden bg-white rounded-lg shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left bg-gray-50">
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Image</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Number</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Name</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Content</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {services.map((service) => (
                  <tr key={service.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="relative w-12 h-12 overflow-hidden rounded-md">
                        <img
                          src={service.imageUrl || "/placeholder.svg"}
                          alt={service.name}
                          className="absolute inset-0 object-cover w-full h-full"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <span className="inline-flex items-center justify-center w-8 h-8 font-semibold text-gray-800 bg-gray-100 rounded-full">
                        {service.number}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{service.name}</td>
                    <td className="max-w-xs px-4 py-3 text-sm text-gray-600 truncate">{service.content}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <Link to={`/home-service/edit/${service.id}`}>
                          <button className="inline-flex items-center justify-center p-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                            <Edit className="w-4 h-4" />
                            <span className="sr-only">Edit</span>
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(service.id)}
                          className="inline-flex items-center justify-center p-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="sr-only">Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-lg">
            <h3 className="mb-4 text-lg font-medium">Confirm Delete</h3>
            <p className="mb-6 text-gray-600">
              Are you sure you want to delete this service? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomeServiceList
