"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { getFooterInfo, saveFooterInfo } from "../firebase/footerService";
import {
  Pencil,
  Save,
  X,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
  AlertCircle,
  Layout,
} from "lucide-react";
import { FooterData } from "../types/footer";
import { ErrorState } from "../components/ErrorState";

const FooterInfo: React.FC = () => {
  const [footerData, setFooterData] = useState<FooterData>({
    email: "",
    phone: "",
    address: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [originalData, setOriginalData] = useState<FooterData>({
    email: "",
    phone: "",
    address: "",
  });
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  // Email validation regex
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  // Fetch footer data on component mount
  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        setIsLoading(true);
        const data = await getFooterInfo();
        // Now data is properly typed as FooterData
        setFooterData(data);
        setOriginalData(data);
        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching footer data:", err);
        setError("Failed to load footer information. Please try again later.");
        setIsLoading(false);
      }
    };

    fetchFooterData();
  }, []);

  // Clear feedback message after 5 seconds
  useEffect(() => {
    if (feedbackMessage.type) {
      const timer = setTimeout(() => {
        setFeedbackMessage({ type: null, message: "" });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [feedbackMessage]);

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFooterData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email
    if (!emailRegex.test(footerData.email)) {
      setFeedbackMessage({
        type: "error",
        message: "Please enter a valid email address",
      });
      return;
    }

    // Validate phone and address (basic validation)
    if (!footerData.phone.trim()) {
      setFeedbackMessage({
        type: "error",
        message: "Phone number cannot be empty",
      });
      return;
    }

    if (!footerData.address.trim()) {
      setFeedbackMessage({
        type: "error",
        message: "Address cannot be empty",
      });
      return;
    }

    try {
      setIsLoading(true);
      await saveFooterInfo(footerData);
      setOriginalData(footerData);
      setIsEditing(false);
      setFeedbackMessage({
        type: "success",
        message: "Footer information updated successfully!",
      });
      setIsLoading(false);
    } catch (err) {
      console.error("Error saving footer data:", err);
      setFeedbackMessage({
        type: "error",
        message: "Failed to update footer information. Please try again.",
      });
      setIsLoading(false);
    }
  };

  // Handle cancel edit
  const handleCancel = () => {
    setFooterData(originalData);
    setIsEditing(false);
    setFeedbackMessage({ type: null, message: "" });
  };

  // If loading, show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading footer...</div>
      </div>
    );
  }
  if (error) return <ErrorState message={error} />;

  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="flex mb-6">
        <div className="flex items-center justify-center w-12 h-12 mr-4 text-blue-600 rounded-lg">
          <Layout className="w-6 h-6" />
        </div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Footer Information Management
          </h1>
          <p className="mt-1 text-gray-600">
            Manage the contact information displayed in the website footer
          </p>
        </div>
      </div>

      {feedbackMessage.type && (
        <div
          className={`mb-6 p-4 rounded-md flex items-start ${
            feedbackMessage.type === "success"
              ? "bg-green-50 text-green-800"
              : "bg-red-50 text-red-800"
          }`}
        >
          {feedbackMessage.type === "success" ? (
            <CheckCircle className="h-5 w-5 mr-3 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 mr-3 mt-0.5" />
          )}
          <span>{feedbackMessage.message}</span>
        </div>
      )}

      <div className="overflow-hidden bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">
              Footer Contact Information
            </h2>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center px-4 py-2 text-white transition-colors bg-blue-600 rounded hover:bg-blue-700"
              >
                <Pencil className="w-4 h-4 mr-2" /> Edit Information
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Mail className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={footerData.email}
                    onChange={handleChange}
                    className="block w-full py-2 pl-10 pr-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter email address"
                    required
                  />
                </div>
                {footerData.email && !emailRegex.test(footerData.email) && (
                  <p className="mt-1 text-sm text-red-500">
                    Please enter a valid email address
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Phone className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    id="phone"
                    name="phone"
                    type="text"
                    value={footerData.phone}
                    onChange={handleChange}
                    className="block w-full py-2 pl-10 pr-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter phone number"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-gray-700"
                >
                  Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <MapPin className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    value={footerData.address}
                    onChange={handleChange}
                    className="block w-full py-2 pl-10 pr-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter address"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4 mt-6 space-x-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <X className="w-4 h-4 mr-2" /> Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <Save className="w-4 h-4 mr-2" /> Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                <h3 className="mb-4 text-sm font-medium text-gray-500">
                  Preview
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-gray-600" />
                    <span className="text-gray-800">{footerData.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-5 h-5 text-gray-600" />
                    <span className="text-gray-800">{footerData.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gray-600" />
                    <span className="text-gray-800">{footerData.address}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <span className="font-medium text-gray-700">Email:</span>
                  </div>
                  <span className="text-gray-800">{footerData.email}</span>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <span className="font-medium text-gray-700">Phone:</span>
                  </div>
                  <span className="text-gray-800">{footerData.phone}</span>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gray-500" />
                    <span className="font-medium text-gray-700">Address:</span>
                  </div>
                  <span className="text-gray-800">{footerData.address}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FooterInfo;
