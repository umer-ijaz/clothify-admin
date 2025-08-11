"use client";

import { useState, useEffect, useMemo } from "react";
import {
  fetchAllOrders,
  updateOrderStatus,
} from "../../src/firebase/firebaseOrder";
import type { Order } from "../../src/types/order";
import type { OrderStatus } from "../../src/types/orderStatus";
import emailjs from "@emailjs/browser";

// Define OrderStatus type

// Import components
import { OrdersTable } from "../components/OrdersTable";
import { OrderFilters } from "../components/OrderFilters";
import { ItemsPerPageSelector } from "../components/ItemPerPageSelector";
import { Pagination } from "../components/Pagination";
import { OrderDetailsModal } from "../components/OrderDetailModal";
import { ErrorState } from "../components/ErrorState";
import { ShoppingCart, Download } from "lucide-react";
import { Button } from "../../components/ui/button";
import { exportToExcel } from "../utils/exportToExcel";

const OrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [cityFilter, setCityFilter] = useState<string>("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Modal state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const allOrders = await fetchAllOrders();
        // No need to sort here since fetchAllOrders already returns sorted data
        // allOrders.sort((a, b) => {
        //   const dateA = new Date(a.createdAt).getTime();
        //   const dateB = new Date(b.createdAt).getTime();
        //   return dateB - dateA;
        // });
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
    email: string,
    invoiceId: string,
    orderId: string,
    userId: string,
    newStatus: OrderStatus
  ) => {
    try {
      if (newStatus === "Cancelled") {
        alert("Admin is not Allowed to Change the Status to Cancel.");
        return;
      } else {
        console.log(`Updating order ${orderId} status to ${newStatus}`);
        await updateOrderStatus(orderId, userId, newStatus);

        // Update the orders state with the new status
        setOrders((prevOrders: any) =>
          prevOrders.map((order: any) =>
            order.id === orderId
              ? {
                  ...order,
                  status: newStatus, // Change from { status: newStatus } to just newStatus
                }
              : order
          )
        );

        // If the order is currently selected in the modal, update it there too
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({
            ...selectedOrder,
            status: newStatus,
          });
        }
        const time = new Date().toLocaleString();
        const emailParams = {
          title: "Order Status Modified",
          name: "Danielsbelieve",
          time: time,
          message: `
  <p>
    Order status has been changed to <strong>${newStatus}</strong> for Order ID 
    <strong>OID-${removeInvPrefix(invoiceId)}${base62ToLastFour(
            orderId
          )}</strong>.
  </p>
  <p>
    Visit the link below to view your order:<br/>
    <a href="https://danielsbelieve.de/orders">https://danielsbelieve.de/orders</a>
  </p>
  <p><strong>Contact Info:</strong><br/>
    📞 0049 152 2381 5822<br/>
    🏠 Richthofenstraße 39, 24159 Kiel, Germany
  </p>
`,
          to_email: email,
        };
        emailjs
          .send(
            "service_w93vy89",
            "template_gxfh5mu",
            emailParams,
            "CLdaTR12YxrbGsYEU"
          )
          .then(() => {
            alert("Email sent!");
          })
          .catch((error) => {
            console.error("Failed to send email", error);
            alert("Failed to send email");
          });
        console.log("Status updated successfully");
      }
    } catch (err) {
      console.error("Failed to update order status:", err);
    }
  };

  // Get unique cities for filter dropdown
  const uniqueCities = useMemo(() => {
    const cities = orders.map((order) => order.customerInfo.city);
    return [...new Set(cities)].filter(
      (city) => city && city !== "City not provided"
    );
  }, [orders]);

  // Get unique statuses for filter dropdown
  const uniqueStatuses = useMemo(() => {
    const statuses = orders.map((order) =>
      typeof order.status === "object" && order.status !== null
        ? order.status
        : order.status
    );
    return [...new Set(statuses)].filter(Boolean);
  }, [orders]);

  // Filter and search orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Apply status filter
      if (statusFilter) {
        const orderStatus =
          typeof order.status === "object" && order.status !== null
            ? order.status
            : order.status;
        if (orderStatus !== statusFilter) {
          return false;
        }
      }

      // Apply city filter
      if (cityFilter && order.customerInfo.city !== cityFilter) {
        return false;
      }

      // Apply search
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          order.invoice.invoiceId.toLowerCase().includes(searchLower) ||
          order.customerInfo.name.toLowerCase().includes(searchLower) ||
          order.customerInfo.email.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }, [orders, statusFilter, cityFilter, searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredOrders.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredOrders, currentPage, itemsPerPage]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, cityFilter, searchTerm, itemsPerPage]);

  // Export filtered orders to Excel
  const handleExport = () => {
    const rows = filteredOrders.map((order) => {
      // Create a proper display Order ID
      const displayOrderId = order.invoice?.invoiceId 
        ? `OID-${removeInvPrefix(order.invoice.invoiceId)}${base62ToLastFour(order.id)}`
        : `ORD-${order.id.slice(-8).toUpperCase()}`;

      // For now, we'll assume all items are regular products since the Order type doesn't distinguish
      // You can update this later when you have flash sale item identification
      const sourceType = "Regular Products"; // Default for now
      
      const itemsText = order.items
        .map((item) => `📦 ${item.name} x${item.quantity} @ ${item.price}`)
        .join("; ");

      return {
        "Invoice ID": order.invoice?.invoiceId || "N/A",
        "Order ID": displayOrderId,
        "Source Type": sourceType,
        Date: new Date(order.createdAt).toLocaleString(),
        Name: order.customerInfo?.name || "N/A",
        Email: order.customerInfo?.email || "N/A",
        Phone: order.customerInfo?.phone || "N/A", 
        City: order.customerInfo?.city || "N/A",
        Subtotal: order.subtotal || 0,
        Tax: order.tax || 0,
        "Delivery Fee": order.deliveryFee || 0,
        "Promo Code": order.promoCode || "None",
        Discount: order.promoDiscount || 0,
        Total: order.total || 0,
        Status: order.status as string,
        "Payment Method": order.paymentMethod || "N/A",
        "Delivery Method": order.deliveryMethod || "N/A",
        Items: itemsText,
      };
    });
    
    exportToExcel(rows, `orders_${new Date().toISOString().slice(0,10)}`, {
      sheetName: "Orders",
      columnWidths: [15, 20, 25, 20, 18, 26, 15, 14, 12, 10, 12, 15, 10, 12, 12, 16, 16, 50],
    });
  };

  // View order details
  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading orders...</div>
      </div>
    );
  }
  if (error) return <ErrorState message={error} />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <ShoppingCart className="w-6 h-6 mt-10 mb-10 mr-2 text-blue-600" />
          <h1 className="text-2xl font-bold tracking-tight">Order Management</h1>
        </div>
        <Button onClick={handleExport} variant="outline" className="mt-6">
          <Download className="w-4 h-4 mr-2" /> Export Excel
        </Button>
      </div>
      {/* Filters */}
      <OrderFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        cityFilter={cityFilter}
        setCityFilter={setCityFilter}
        uniqueStatuses={uniqueStatuses}
        uniqueCities={uniqueCities}
      />

      {/* Items per page selector */}
      <ItemsPerPageSelector
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        totalItems={filteredOrders.length}
        currentPage={currentPage}
      />

      {/* Orders Table */}
      <OrdersTable
        orders={paginatedOrders}
        onViewOrder={handleViewOrder}
        onStatusChange={handleStatusChange}
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Order Details Modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          isOpen={isModalOpen}
          onClose={closeModal}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};

export default OrdersPage;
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
