"use client";

import { useState } from "react";
import type { OrderStatus } from "../../src/types/orderStatus";

// Define the status colors with type safety
const statusColors: Record<string, string> = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
  // Keep Completed for UI purposes, even if not in the type
  Completed: "bg-emerald-100 text-emerald-800",
};

// Get all possible status values that are valid for the Order type
const allStatusOptions = Object.keys(statusColors).filter((status) =>
  ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].includes(
    status
  )
) as OrderStatus[];

type OrderStatusBadgeProps = {
  status: OrderStatus;
  onStatusChange: (newStatus: OrderStatus) => void;
};

export const OrderStatusBadge = ({
  status,
  onStatusChange,
}: OrderStatusBadgeProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(status);

  const handleSave = () => {
    onStatusChange(selectedStatus);
    setIsEditing(false);
  };

  return (
    <div className="flex items-center space-x-2 overflow-x-auto whitespace-nowrap">
      {isEditing ? (
        <div className="flex w-full p-2 space-x-2">
          <div className="space-x-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
              className="w-full border-gray-300 rounded-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            >
              {allStatusOptions.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
            <button
              onClick={handleSave}
              className="px-2 py-1 text-xs text-white bg-green-500 rounded hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1"
            >
              Save
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="px-2 py-1 text-xs text-white bg-gray-500 rounded hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center space-x-2">
          <span
            className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
              statusColors[status] || "bg-gray-100 text-gray-800"
            }`}
          >
            {status}
          </span>
          <button
            onClick={() => setIsEditing(true)}
            className="text-xs text-indigo-600 hover:text-indigo-900 focus:outline-none focus:underline"
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
};
