"use client";

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getHomeService,
  updateHomeService,
} from "../firebase/homeServiceService";
import {
  Package,
  ImageIcon,
  Save,
  X,
  ArrowLeft,
  Plus,
  FileText,
  Hash,
} from "lucide-react";

function HomeServiceEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    serviceName: "",
    serviceContent: "",
    serviceNumber: "",
  });

  const [currentImageUrl, setCurrentImageUrl] = useState("");
  const [serviceImage, setServiceImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (id) {
      fetchServiceData();
    } else {
      setLoading(false);
      setError("Service ID is required");
    }
  }, [id]);

  const fetchServiceData = async () => {
    try {
      const service = await getHomeService(id);

      setFormData({
        serviceName: service.name || "",
        serviceContent: service.content || "",
        serviceNumber: service.number || "",
      });

      setCurrentImageUrl(service.imageUrl || "");
      setImagePreview(service.imageUrl || "");
    } catch (error) {
      console.error("Error fetching service:", error);
      setError("Failed to load service data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB");
        return;
      }

      setServiceImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      // Validate form
      if (!formData.serviceName.trim()) {
        throw new Error("Service name is required");
      }

      if (!formData.serviceContent.trim()) {
        throw new Error("Service content is required");
      }

      if (!formData.serviceNumber.trim()) {
        throw new Error("Service number is required");
      }

      if (!currentImageUrl && !serviceImage) {
        throw new Error("Service image is required");
      }

      // Prepare service data
      const serviceData = {
        name: formData.serviceName,
        content: formData.serviceContent,
        number: formData.serviceNumber,
      };

      // Update service in Firestore
      await updateHomeService(id, serviceData, serviceImage);

      setSuccess("Service updated successfully!");

      // Redirect after a short delay
      setTimeout(() => {
        navigate("/home-services");
      }, 1500);
    } catch (error) {
      console.error("Error updating service:", error);
      setError(error.message || "Failed to update service");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading service data...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate("/home-services")}
          className="mr-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Back to services"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold flex items-center">
          <Package className="h-6 w-6 mr-2 text-blue-600" />
          Edit Home Service
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <X className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-green-500"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">{success}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Basic Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <FileText className="h-5 w-5 mr-2 text-blue-600" />
            <h2 className="text-lg font-medium">Service Information</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="serviceName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Service Name*
              </label>
              <input
                type="text"
                id="serviceName"
                name="serviceName"
                value={formData.serviceName}
                onChange={handleInputChange}
                required
                placeholder="e.g. Personal Pick up"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="serviceContent"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Service Content*
              </label>
              <textarea
                id="serviceContent"
                name="serviceContent"
                value={formData.serviceContent}
                onChange={handleInputChange}
                required
                rows={4}
                placeholder="e.g. If you're located in the city, you have the convenient option to personally collect your order from our office."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent white-space: pre-wrap"
              />
            </div>

            <div>
              <label
                htmlFor="serviceNumber"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Service Number*
              </label>
              <div className="flex items-center">
                <Hash className="h-5 w-5 text-gray-400 mr-2" />
                <input
                  type="text"
                  id="serviceNumber"
                  name="serviceNumber"
                  value={formData.serviceNumber}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. 01"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                This will be displayed as the service number (e.g. "01", "02")
              </p>
            </div>
          </div>
        </div>

        {/* Service Image */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <ImageIcon className="h-5 w-5 mr-2 text-blue-600" />
            <h2 className="text-lg font-medium">Service Image</h2>
          </div>

          <div>
            <label
              htmlFor="serviceImage"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Update Image
            </label>
            <div className="flex items-center">
              <input
                type="file"
                id="serviceImage"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <label
                htmlFor="serviceImage"
                className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="h-4 w-4 mr-2" />
                Choose New File
              </label>
              <span className="ml-3 text-sm text-gray-500">
                {serviceImage ? serviceImage.name : "Keep current image"}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Recommended size: 50x50 pixels. Max file size: 5MB.
            </p>

            {imagePreview && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Image Preview:
                </p>
                <div className="relative w-24 h-24 rounded-md overflow-hidden border border-gray-200">
                  <img
                    src={imagePreview || "/placeholder.svg"}
                    alt="Service preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate("/home-services")}
            disabled={submitting}
            className="px-4 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Save className="h-4 w-4 mr-2" />
            {submitting ? "Saving..." : "Update Service"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default HomeServiceEdit;
