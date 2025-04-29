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
    <div className="container px-4 py-6 mx-auto">
      <div className="flex flex-col items-start justify-between gap-4 mb-6 sm:flex-row sm:items-center">
        <div className="flex items-center">
          <Package className="w-6 h-6 mr-2 text-blue-600" />
          <h1 className="text-2xl font-bold tracking-tight">
            Home Services Management
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/home-service/add">
            <button className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              <Plus className="w-4 h-4 mr-2" />
              Add New Service
            </button>
          </Link>
          <Link to="/home-service/list">
            <button className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              <List className="w-4 h-4 mr-2" />
              View All Services
            </button>
          </Link>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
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

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3">
        <div className="p-6 bg-white rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Add Service</h2>
            <Plus className="w-5 h-5 text-blue-600" />
          </div>
          <p className="mb-4 text-sm text-gray-600">
            Create a new home service with name, content, image, and service
            number.
          </p>
          <Link to="/home-service/add">
            <button className="inline-flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              Add New Service
            </button>
          </Link>
        </div>

        <div className="p-6 bg-white rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Manage Services</h2>
            <Settings className="w-5 h-5 text-blue-600" />
          </div>
          <p className="mb-4 text-sm text-gray-600">
            View, edit, or delete existing home services from your website.
          </p>
          <Link to="/home-service/list">
            <button className="inline-flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              Manage Services
            </button>
          </Link>
        </div>

        {/* <div className="p-6 bg-white rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">View on Website</h2>
            <ExternalLink className="w-5 h-5 text-blue-600" />
          </div>
          <p className="mb-4 text-sm text-gray-600">
            See how your home services appear on your website's homepage.
          </p>
          <a href="/" target="_blank" rel="noopener noreferrer">
            <button className="inline-flex items-center justify-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              View Homepage
            </button>
          </a>
        </div> */}
      </div>

      {/* Current Services Overview */}
      <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center text-lg font-medium">
            <Layers className="w-5 h-5 mr-2 text-blue-600" />
            Current Services
          </h2>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {loading ? "Loading..." : `${services.length} Services`}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 border-t-2 border-b-2 border-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : services.length === 0 ? (
          <div className="py-8 text-center">
            <Package className="w-12 h-12 mx-auto mb-2 text-gray-400" />
            <p className="text-gray-500">
              No services found. Add your first service to get started.
            </p>
            <Link to="/home-service/add">
              <button className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800">
                Add your first service
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.id}
                className="overflow-hidden border rounded-lg"
              >
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="relative flex-shrink-0 w-12 h-12 overflow-hidden rounded-md">
                      <img
                        src={service.imageUrl || "/placeholder.svg"}
                        alt={service.name}
                        className="absolute inset-0 object-cover w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium truncate">
                          {service.name}
                        </h3>
                        <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-semibold text-gray-800 bg-gray-100 rounded-full">
                          {service.number}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500 line-clamp-2">
                        {service.content}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between px-4 py-2 bg-gray-50">
                  <Link to={`/home-service/edit/${service.id}`}>
                    <button className="text-xs font-medium text-blue-600 hover:text-blue-800">
                      Edit
                    </button>
                  </Link>
                  <Link to={`/home-service/preview/${service.id}`}>
                    <button className="flex items-center text-xs font-medium text-gray-600 hover:text-gray-800">
                      <Eye className="w-3 h-3 mr-1" />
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
      <div className="p-6 bg-white rounded-lg shadow-md">
        <div className="flex items-center mb-4">
          <Eye className="w-5 h-5 mr-2 text-blue-600" />
          <h2 className="text-lg font-medium">Services Preview</h2>
        </div>

        <div className="p-4 border rounded-lg bg-gray-50">
          <h3 className="mb-4 text-sm font-medium">
            How services appear on your homepage:
          </h3>

          <div className="p-4 bg-white rounded-lg shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row">
              {services.slice(0, 2).map((service) => (
                <div
                  key={service.id}
                  className="flex flex-col items-start flex-1 p-4 bg-white shadow rounded-xl"
                >
                  <div className="flex flex-row items-center justify-between w-full gap-2">
                    <div className="relative w-10 h-10 overflow-hidden rounded-md">
                      <img
                        src={service.imageUrl || "/placeholder.svg"}
                        alt={service.name}
                        className="absolute inset-0 object-cover w-full h-full"
                      />
                    </div>
                    <span className="text-3xl font-extrabold text-gray-300">
                      {service.number}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold">
                    {service.name}
                  </h3>
                  <p className="mt-1 text-xs text-gray-600 line-clamp-2">
                    {service.content}
                  </p>
                </div>
              ))}

              {services.length === 0 && (
                <>
                  <div className="flex flex-col items-start flex-1 p-4 bg-white border border-gray-300 border-dashed shadow rounded-xl">
                    <div className="flex flex-row items-center justify-between w-full gap-2">
                      <div className="w-10 h-10 bg-gray-200 rounded-md"></div>
                      <span className="text-3xl font-extrabold text-gray-300">
                        01
                      </span>
                    </div>
                    <div className="w-24 h-4 mt-2 bg-gray-200 rounded"></div>
                    <div className="w-full h-3 mt-1 bg-gray-200 rounded"></div>
                    <div className="w-3/4 h-3 mt-1 bg-gray-200 rounded"></div>
                  </div>

                  <div className="flex flex-col items-start flex-1 p-4 bg-white border border-gray-300 border-dashed shadow rounded-xl">
                    <div className="flex flex-row items-center justify-between w-full gap-2">
                      <div className="w-10 h-10 bg-gray-200 rounded-md"></div>
                      <span className="text-3xl font-extrabold text-gray-300">
                        02
                      </span>
                    </div>
                    <div className="w-24 h-4 mt-2 bg-gray-200 rounded"></div>
                    <div className="w-full h-3 mt-1 bg-gray-200 rounded"></div>
                    <div className="w-3/4 h-3 mt-1 bg-gray-200 rounded"></div>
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
