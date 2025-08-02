"use client";

import type React from "react";
import { useState } from "react";

type OrderStatus =
  | "Pending"
  | "Processing"
  | "Picked up"
  | "Delivered"
  | "Ready to Pick Up"
  | "Cancelled";

interface OrderStatusBadgeProps {
  status: OrderStatus;
  onStatusChange: (newStatus: OrderStatus) => void;
}

const statusColors: { [key in OrderStatus]: string } = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  "Picked up": "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
  "Ready to Pick Up": "bg-orange-100 text-orange-800",
};

const allStatusOptions: OrderStatus[] = [
  "Pending",
  "Processing",
  "Picked up",
  "Delivered",
  "Cancelled",
  "Ready to Pick Up",
];

const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({
  status,
  onStatusChange,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(status);

  const handleSave = () => {
    if (status === "Cancelled") {
      alert("Cannot update status: Order has been cancelled");
      setIsEditing(false);
      return;
    }
    onStatusChange(selectedStatus);
    setIsEditing(false);
  };

  return (
    <>
      {isEditing ? (
        <div className="flex w-auto p-2 space-x-2">
          <div className="w-auto space-x-2">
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
          {status !== "Cancelled" && (
            <button
              onClick={() => setIsEditing(true)}
              className="text-xs text-indigo-600 hover:text-indigo-900 focus:outline-none focus:underline"
            >
              Edit
            </button>
          )}
        </div>
      )}
    </>
  );
};

export default OrderStatusBadge;
