import { useState } from "react";
import type { OrderStatus } from "../../src/types/orderStatus";

// Define the status colors with type safety
const statusColors: Record<OrderStatus, string> = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

// Get all possible status values from the keys of statusColors
const allStatusOptions = Object.keys(statusColors) as OrderStatus[];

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
    <div className="flex items-center">
      {isEditing ? (
        <div className="flex items-center space-x-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
            className="block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            {allStatusOptions.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
          <button
            onClick={handleSave}
            className="px-2 py-1 text-xs text-white bg-green-500 rounded hover:bg-green-600"
          >
            Save
          </button>
          <button
            onClick={() => setIsEditing(false)}
            className="px-2 py-1 text-xs text-white bg-gray-500 rounded hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center space-x-2">
          <span
            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[status]}`}
          >
            {status}
          </span>
          <button
            onClick={() => setIsEditing(true)}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
};
