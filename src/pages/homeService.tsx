"use client";

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getHomeServices,
  type HomeService,
} from "../firebase/homeServiceService";
import {
  Package,
  Plus,
  List,
  Settings,
  ExternalLink,
  Layers,
  AlertTriangle,
  RefreshCw,
  Eye,
} from "lucide-react";

function HomeServiceManagement() {
  const [services, setServices] = useState<HomeService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const servicesData = await getHomeServices();
      setServices(servicesData);
    } catch (error) {
      console.error("Error fetching services:", error);
      setError("Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchServices();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex items-center">
          <Package className="h-6 w-6 mr-2 text-blue-600" />
          <h1 className="text-2xl font-bold tracking-tight">
            Home Services Management
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/home-service/add">
            <button className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              <Plus className="h-4 w-4 mr-2" />
              Add New Service
            </button>
          </Link>
          <Link to="/home-service/list">
            <button className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              <List className="h-4 w-4 mr-2" />
              View All Services
            </button>
          </Link>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Add Service</h2>
            <Plus className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-gray-600 text-sm mb-4">
            Create a new home service with name, content, image, and service
            number.
          </p>
          <Link to="/home-service/add">
            <button className="w-full inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              Add New Service
            </button>
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Manage Services</h2>
            <Settings className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-gray-600 text-sm mb-4">
            View, edit, or delete existing home services from your website.
          </p>
          <Link to="/home-service/list">
            <button className="w-full inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              Manage Services
            </button>
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">View on Website</h2>
            <ExternalLink className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-gray-600 text-sm mb-4">
            See how your home services appear on your website's homepage.
          </p>
          <a href="/" target="_blank" rel="noopener noreferrer">
            <button className="w-full inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              View Homepage
            </button>
          </a>
        </div>
      </div>

      {/* Current Services Overview */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium flex items-center">
            <Layers className="h-5 w-5 mr-2 text-blue-600" />
            Current Services
          </h2>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {loading ? "Loading..." : `${services.length} Services`}
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-8">
            <Package className="h-12 w-12 mx-auto text-gray-400 mb-2" />
            <p className="text-gray-500">
              No services found. Add your first service to get started.
            </p>
            <Link to="/home-service/add">
              <button className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium">
                Add your first service
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="border rounded-lg overflow-hidden"
              >
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 relative rounded-md overflow-hidden flex-shrink-0">
                      <img
                        src={service.imageUrl || "/placeholder.svg"}
                        alt={service.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium truncate">
                          {service.name}
                        </h3>
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-800 text-xs font-semibold">
                          {service.number}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {service.content}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-2 flex justify-between">
                  <Link to={`/home-service/edit/${service.id}`}>
                    <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                      Edit
                    </button>
                  </Link>
                  <Link to={`/home-service/preview/${service.id}`}>
                    <button className="text-xs text-gray-600 hover:text-gray-800 font-medium flex items-center">
                      <Eye className="h-3 w-3 mr-1" />
                      Preview
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center mb-4">
          <Eye className="h-5 w-5 mr-2 text-blue-600" />
          <h2 className="text-lg font-medium">Services Preview</h2>
        </div>

        <div className="border rounded-lg p-4 bg-gray-50">
          <h3 className="text-sm font-medium mb-4">
            How services appear on your homepage:
          </h3>

          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              {services.slice(0, 2).map((service) => (
                <div
                  key={service.id}
                  className="bg-white shadow rounded-xl p-4 flex-1 flex flex-col items-start"
                >
                  <div className="flex flex-row items-center justify-between gap-2 w-full">
                    <div className="w-10 h-10 relative rounded-md overflow-hidden">
                      <img
                        src={service.imageUrl || "/placeholder.svg"}
                        alt={service.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-gray-300 text-3xl font-extrabold">
                      {service.number}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold mt-2">
                    {service.name}
                  </h3>
                  <p className="text-gray-600 text-xs mt-1 line-clamp-2">
                    {service.content}
                  </p>
                </div>
              ))}

              {services.length === 0 && (
                <>
                  <div className="bg-white shadow rounded-xl p-4 flex-1 flex flex-col items-start border border-dashed border-gray-300">
                    <div className="flex flex-row items-center justify-between gap-2 w-full">
                      <div className="w-10 h-10 bg-gray-200 rounded-md"></div>
                      <span className="text-gray-300 text-3xl font-extrabold">
                        01
                      </span>
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-24 mt-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mt-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4 mt-1"></div>
                  </div>

                  <div className="bg-white shadow rounded-xl p-4 flex-1 flex flex-col items-start border border-dashed border-gray-300">
                    <div className="flex flex-row items-center justify-between gap-2 w-full">
                      <div className="w-10 h-10 bg-gray-200 rounded-md"></div>
                      <span className="text-gray-300 text-3xl font-extrabold">
                        02
                      </span>
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-24 mt-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mt-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4 mt-1"></div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-4 text-xs text-gray-500">
            <p>
              This is a simplified preview. The actual appearance may vary based
              on your website's theme and layout.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomeServiceManagement;
