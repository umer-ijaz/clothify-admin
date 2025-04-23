"use client";

import { formatDate } from "../../src/utils/dateUtils";
import type { Order } from "../../src/types/order";
import type { OrderStatus } from "../../src/types/orderStatus";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { useTax } from "../contexts/TaxContext"; // Add this import

type OrdersTableProps = {
  orders: Order[];
  onViewOrder: (order: Order) => void;
  onStatusChange: (
    orderId: string,
    userId: string,
    newStatus: OrderStatus
  ) => void;
};

export const OrdersTable = ({
  orders,
  onViewOrder,
  onStatusChange,
}: OrdersTableProps) => {
  const { tax } = useTax(); // Get global tax value

  return (
    <div className="mb-6 overflow-x-auto bg-white rounded-lg shadow">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Order ID
            </th>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Customer
            </th>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Date
            </th>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Items
            </th>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Total
            </th>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Status
            </th>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {orders.length > 0 ? (
            orders.map((order) => {
              // Calculate total with tax.  Use the order subtotal if available, otherwise fall back to order.total
              const orderSubtotal = order.subtotal ?? order.total;
              const totalWithTax = orderSubtotal + (orderSubtotal * tax) / 100;

              return (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                    {order.invoice?.invoiceId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {order.customerInfo?.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {order.customerInfo?.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                    {order.items?.length ?? 0} item(s)
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                    ${totalWithTax.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <OrderStatusBadge
                      status={order.paymentDetails?.status as OrderStatus}
                      onStatusChange={(newStatus) =>
                        onStatusChange(order.id, order.userId, newStatus)
                      }
                    />
                  </td>
                  <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                    <button
                      className="px-3 py-1 text-white bg-blue-400 rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      onClick={() => onViewOrder(order)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={7}
                className="px-6 py-4 text-sm text-center text-gray-500"
              >
                No orders found matching your criteria
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
