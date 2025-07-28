"use client";

import { formatDate } from "../../src/utils/dateUtils";
import type { Order } from "../../src/types/order";
import type { OrderStatus } from "../../src/types/orderStatus";
import OrderStatusBadge from "./OrderStatusBadge";
import { useTax } from "../contexts/TaxContext";
import { Eye, FileText } from "lucide-react";

type OrdersTableProps = {
  orders: Order[];
  onViewOrder: (order: Order) => void;
  onStatusChange: (
    email: string,
    invoiceId: string,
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
  const { tax } = useTax() || { tax: 0 }; // Provide default value for tax

  return (
    <div className="mb-6 overflow-x-auto bg-white rounded-lg shadow">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Invoice ID
            </th>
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
              Payment Method
            </th>
            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
              Total
            </th>
            <th className="w-auto px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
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
              // Calculate total with tax. Use the order subtotal if available, otherwise fall back to order.total
              const orderSubtotal = order.subtotal ?? 0;
              const deliveryFee = order.deliveryFee ?? 0;
              const calculatedTax = (orderSubtotal * (tax || 0)) / 100;
              const totalWithTax = orderSubtotal + calculatedTax + deliveryFee;

              return (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                    <div className="flex items-center">
                      <FileText className="w-4 h-4 mr-2 text-blue-500" />
                      {order.invoice?.invoiceId || "N/A"}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      OID-
                      {removeInvPrefix(order.invoice.invoiceId) +
                        base62ToLastFour(order.id)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {order.customerInfo?.name || "N/A"}
                    </div>
                    <div className="text-sm text-gray-500">
                      {order.customerInfo?.email || "N/A"}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                    {order.createdAt ? formatDate(order.createdAt) : "N/A"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {order.items?.length ?? 0} item(s)
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                    {order.paymentMethod || "N/A"}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                    ${totalWithTax.toFixed(2)}
                  </td>
                  <td className="w-auto px-6 py-4">
                    <OrderStatusBadge
                      status={order?.status as OrderStatus}
                      onStatusChange={(newStatus) =>
                        onStatusChange(
                          order.customerInfo?.email,
                          order.invoice.invoiceId,
                          order.id,
                          order.userId,
                          newStatus,
                        )
                      }
                    />
                  </td>
                  <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                    <button
                      className="inline-flex items-center px-3 py-1.5 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      onClick={() => onViewOrder(order)}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1.5" />
                      View
                    </button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={9}
                className="px-6 py-8 text-sm text-center text-gray-500"
              >
                <div className="flex flex-col items-center justify-center">
                  <FileText className="w-12 h-12 mb-3 text-gray-400" />
                  <p className="text-lg font-medium text-gray-500">
                    No orders found matching your criteria
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    Try adjusting your filters or search term
                  </p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

function base62ToLastFour(str: string): string {
  const charset =
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  let result = 0n;
  for (let i = 0; i < str.length; i++) {
    const power = BigInt(str.length - i - 1);
    const value = BigInt(charset.indexOf(str[i]));
    result += value * 62n ** power;
  }
  return result.toString().slice(-4);
}

function removeInvPrefix(id: string): string {
  return id.startsWith("INV-") ? id.slice(4) : id;
}
