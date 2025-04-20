import { useState, useEffect } from "react";
import {
  fetchAllOrders,
  updateOrderStatus,
} from "../../src/firebase/firebaseOrder";
import type { Order } from "../../src/types/order";
import { formatDate } from "../../src/utils/dateUtils";
import { OrderStatusBadge } from "../components/OrderStatusBadge";

const OrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const allOrders = await fetchAllOrders();
        setOrders(allOrders);
      } catch (err) {
        setError("Failed to load orders");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const handleStatusChange = async (
    orderId: string,
    userId: string,
    newStatus: string
  ) => {
    try {
      await updateOrderStatus(orderId, userId, newStatus);
      setOrders(
        orders.map((order: any) =>
          order.id === orderId
            ? {
                ...order,
                paymentDetails: { ...order.paymentDetails, status: newStatus },
              }
            : order
        )
      );
    } catch (err) {
      console.error("Failed to update order status:", err);
    }
  };

  if (loading) return <div className="py-8 text-center">Loading orders...</div>;
  if (error)
    return <div className="py-8 text-center text-red-500">{error}</div>;

  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow">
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
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                {order.invoice.invoiceId}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {order.customerInfo.name}
                </div>
                <div className="text-sm text-gray-500">
                  {order.customerInfo.email}
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                {formatDate(order.createdAt)}
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                {order.items.length} items
              </td>
              <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                ${order.total.toFixed(2)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <OrderStatusBadge
                  status={order.paymentDetails.status}
                  onStatusChange={(newStatus) =>
                    handleStatusChange(order.id, order.userId, newStatus)
                  }
                />
              </td>
              <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                <button
                  className="mr-4 text-indigo-600 hover:text-indigo-900"
                  onClick={() => {
                    /* View details logic */
                  }}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrdersPage;