"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useExpressDelivery } from "../contexts/ExpressDeliveryContext";
import { Zap, Save, AlertCircle, Loader2, DollarSign, Clock, Truck } from "lucide-react";

const ExpressDeliveryManagement = () => {
  const { expressDeliveryPrice, setExpressDeliveryPrice, loading } = useExpressDelivery();
  const [input, setInput] = useState<number>(expressDeliveryPrice);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Update input when express delivery price changes
  useEffect(() => {
    setInput(expressDeliveryPrice);
  }, [expressDeliveryPrice]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value === "" ? 0 : Number.parseFloat(e.target.value);
    setInput(value);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await setExpressDeliveryPrice(Number(input));
      setShowSuccess(true);

      // Hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Error saving express delivery price:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading express delivery settings...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center mb-6">
        <Zap className="h-6 w-6 mr-2 text-orange-600" />
        <h1 className="text-2xl font-bold tracking-tight">Express Delivery Management</h1>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 max-w-xl mx-auto">
        <div className="flex items-center mb-4">
          <DollarSign className="h-5 w-5 mr-2 text-orange-600" />
          <h2 className="text-lg font-medium">Express Delivery Price Settings</h2>
        </div>

        {showSuccess && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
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
                <p className="text-sm text-green-700">
                  Express delivery price updated successfully!
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label
              htmlFor="express-delivery-price"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Express Delivery Price ($)
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="number"
                id="express-delivery-price"
                value={input}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                className="w-full rounded-md border border-gray-300 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Enter express delivery price"
              />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              This express delivery price will be offered as a faster delivery option.
            </p>
          </div>

          <div className="bg-orange-50 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <Zap className="h-5 w-5 text-orange-500" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-orange-800">
                  Express Delivery Information
                </h3>
                <div className="mt-2 text-sm text-orange-700">
                  <p>
                    Express delivery offers faster shipping for customers who need their orders quickly. 
                    This is typically delivered within 24 hours to 48 hours and costs extra compared to standard delivery.
                    Set to $0.00 to disable express delivery option.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center px-4 py-2 rounded-md bg-orange-600 text-sm font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-lg shadow-md p-6 max-w-xl mx-auto">
        <h3 className="text-lg font-medium mb-4">Current Express Delivery Price</h3>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-full">
              <Zap className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-900">
                Express Delivery Fee
              </p>
              <p className="text-sm text-gray-500">
                Fast delivery within 24 hours
              </p>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">${expressDeliveryPrice.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};

export default ExpressDeliveryManagement;