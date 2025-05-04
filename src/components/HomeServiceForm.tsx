"use client";

import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase/config";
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

function HomeServiceForm() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    serviceName: "",
    serviceContent: "",
    serviceNumber: "",
  });

  const [serviceImage, setServiceImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const fileInputRef = useRef(null);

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

  const resetForm = () => {
    setFormData({
      serviceName: "",
      serviceContent: "",
      serviceNumber: "",
    });
    setServiceImage(null);
    setImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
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

      if (!serviceImage) {
        throw new Error("Service image is required");
      }

      // Upload image to Firebase Storage
      const storageRef = ref(
        storage,
        `homeservices/${Date.now()}_${serviceImage.name}`
      );
      await uploadBytes(storageRef, serviceImage);
      const imageUrl = await getDownloadURL(storageRef);

      // Save data to Firestore
      const serviceData = {
        name: formData.serviceName,
        content: formData.serviceContent,
        number: formData.serviceNumber,
        imageUrl: imageUrl,
        createdAt: new Date(),
      };

      await addDoc(collection(db, "homeservice"), serviceData);

      setSuccess("Service added successfully!");
      resetForm();
    } catch (error) {
      console.error("Error adding service:", error);
      setError(error.message || "Failed to add service");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate("/dashboard")}
          className="p-2 mr-4 transition-colors rounded-full hover:bg-gray-100"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="flex items-center text-2xl font-bold">
          <Package className="w-6 h-6 mr-2 text-blue-600" />
          Add Home Service
        </h1>
      </div>

      {error && (
        <div className="p-4 mb-6 border-l-4 border-red-500 rounded-md bg-red-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <X className="w-5 h-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="p-4 mb-6 border-l-4 border-green-500 rounded-md bg-green-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="w-5 h-5 text-green-500"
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
        <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
          <div className="flex items-center mb-4">
            <FileText className="w-5 h-5 mr-2 text-blue-600" />
            <h2 className="text-lg font-medium">Service Information</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="serviceName"
                className="block mb-1 text-sm font-medium text-gray-700"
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
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="serviceContent"
                className="block mb-1 text-sm font-medium text-gray-700"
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
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent white-space: pre-wrap"
              />
            </div>

            <div>
              <label
                htmlFor="serviceNumber"
                className="block mb-1 text-sm font-medium text-gray-700"
              >
                Service Number*
              </label>
              <div className="flex items-center">
                <Hash className="w-5 h-5 mr-2 text-gray-400" />
                <input
                  type="text"
                  id="serviceNumber"
                  name="serviceNumber"
                  value={formData.serviceNumber}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. 01"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                This will be displayed as the service number (e.g. "01", "02")
              </p>
            </div>
          </div>
        </div>

        {/* Service Image */}
        <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
          <div className="flex items-center mb-4">
            <ImageIcon className="w-5 h-5 mr-2 text-blue-600" />
            <h2 className="text-lg font-medium">Service Image</h2>
          </div>

          <div>
            <label
              htmlFor="serviceImage"
              className="block mb-2 text-sm font-medium text-gray-700"
            >
              Upload Image*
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
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm cursor-pointer hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Choose File
              </label>
              <span className="ml-3 text-sm text-gray-500">
                {serviceImage ? serviceImage.name : "No file chosen"}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Recommended size: 50x50 pixels. Max file size: 5MB.
            </p>

            {imagePreview && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Image Preview:
                </p>
                <div className="relative w-24 h-24 overflow-hidden border border-gray-200 rounded-md">
                  <img
                    src={imagePreview || "/placeholder.svg"}
                    alt="Service preview"
                    className="object-cover w-full h-full"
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
            onClick={resetForm}
            disabled={submitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Save className="w-4 h-4 mr-2" />
            {submitting ? "Saving..." : "Add Service"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default HomeServiceForm;
