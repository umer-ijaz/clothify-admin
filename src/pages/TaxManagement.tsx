"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useTax } from "../contexts/TaxContext";
import { Percent, Save, AlertCircle, Loader2 } from "lucide-react";

const TaxManagement = () => {
  const { tax, setTax, loading } = useTax();
  const [input, setInput] = useState<number>(tax);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Update input when tax value changes
  useEffect(() => {
    setInput(tax);
  }, [tax]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value === "" ? 0 : Number.parseFloat(e.target.value);
    setInput(value);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await setTax(Number(input));
      setShowSuccess(true);

      // Hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Error saving tax value:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center mb-6">
        <Percent className="h-6 w-6 mr-2 text-blue-600" />
        <h1 className="text-2xl font-bold tracking-tight">Tax Management</h1>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 max-w-xl mx-auto">
        <div className="flex items-center mb-4">
          <Percent className="h-5 w-5 mr-2 text-blue-600" />
          <h2 className="text-lg font-medium">Tax Settings</h2>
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
                  Tax value updated successfully!
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label
              htmlFor="tax-value"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Tax Value (%)
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Percent className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="number"
                id="tax-value"
                value={input}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                className="w-full rounded-md border border-gray-300 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter tax percentage"
              />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              This tax rate will be applied to all orders.
            </p>
          </div>

          <div className="bg-blue-50 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-blue-500" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Information
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>
                    The tax value is applied as a percentage to the subtotal of
                    all orders. For example, a tax value of 10% on an order with
                    a subtotal of $100 will result in a tax amount of $10.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
        <h3 className="text-lg font-medium mb-4">Current Tax Rate</h3>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-md">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full">
              <Percent className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-900">
                Applied Tax Rate
              </p>
              <p className="text-sm text-gray-500">
                Applied to all orders at checkout
              </p>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{tax}%</div>
        </div>
      </div>
    </div>
  );
};

export default TaxManagement;
