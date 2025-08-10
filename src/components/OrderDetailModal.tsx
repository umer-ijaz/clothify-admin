"use client";
import { X, Download, FileText } from "lucide-react";
import type { Order } from "../types/order";
import type { OrderStatus } from "../types/orderStatus";
import { formatDate } from "../utils/dateUtils";
import { useEffect, useRef, useState } from "react";
import { generateInvoicePDF } from "../utils/generateInvoiceDownload";

type OrderDetailsModalProps = {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (
    email: string,
    invoiceId: string,
    orderId: string,
    userId: string,
    newStatus: OrderStatus
  ) => void;
};

export const OrderDetailsModal = ({
  order,
  isOpen,
  onClose,
  onStatusChange,
}: OrderDetailsModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<"details" | "items" | "payment">(
    "details"
  );

  const safeValue = (value: any, fallback = "N/A") => {
    return value !== undefined && value !== null ? value : fallback;
  };

  const handleStatusChange = () => {
    if (order.status === "Cancelled") {
      alert("Cannot update status: Order has been cancelled");
      return;
    }
    onStatusChange(
      order.customerInfo?.email,
      order.invoice.invoiceId,
      order.id,
      order.userId,
      order.status as OrderStatus
    );
    onClose();
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 h-auto overflow-y-auto">
      <div
        className="fixed inset-0 -z-50 bg-[#03030365] bg-opacity-75"
        onClick={onClose}
      />
      <div className="flex items-end justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>
        <div
          ref={modalRef}
          className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-6xl sm:w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <div className="absolute top-0 right-0 pt-4 pr-4">
            <button
              type="button"
              className="text-gray-400 bg-white rounded-md hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <X className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          {/* Modal Header */}
          <div className="px-6 py-4 border-b bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  Order Details
                </h3>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {order.invoice?.invoiceId}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  ID:{" "}
                  {"OID-" +
                    removeInvPrefix(order.invoice.invoiceId) +
                    base62ToLastFour(order.id)}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span
                  className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full
                   ${
                     order.status === "Pending"
                       ? "bg-yellow-100 text-yellow-800"
                       : order.status === "Processing"
                       ? "bg-blue-100 text-blue-800"
                       : order.status === "Shipped"
                       ? "bg-purple-100 text-purple-800"
                       : order.status === "Delivered"
                       ? "bg-green-100 text-green-800"
                       : order.status === "Cancelled"
                       ? "bg-red-100 text-red-800"
                       : "bg-gray-100 text-gray-800"
                   }`}
                >
                  {order.status}
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex mt-4 border-b">
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTab === "details"
                    ? "text-indigo-600 border-b-2 border-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                onClick={() => setActiveTab("details")}
              >
                Order Details
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTab === "items"
                    ? "text-indigo-600 border-b-2 border-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                onClick={() => setActiveTab("items")}
              >
                Items ({order.items?.length || 0})
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTab === "payment"
                    ? "text-indigo-600 border-b-2 border-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                onClick={() => setActiveTab("payment")}
              >
                Payment & Shipping
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
            {activeTab === "details" && (
              <div className="space-y-6">
                {/* Order Summary */}
                <div className="p-4 rounded-lg bg-gray-50">
                  <h4 className="mb-3 text-sm font-medium text-gray-500">
                    Order Summary
                  </h4>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <p className="text-sm text-gray-500">Order Date</p>
                      <p className="text-sm font-medium">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Order ID</p>
                      <p className="text-sm font-medium">
                        {"OID-" +
                          removeInvPrefix(order.invoice.invoiceId) +
                          base62ToLastFour(order.id)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Invoice ID</p>
                      <p className="text-sm font-medium">
                        {order.invoice?.invoiceId}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Payment Method</p>
                      <p className="text-sm font-medium">
                        {order.paymentMethod}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Payment Status</p>
                      <p className="text-sm font-medium">
                        {order.paymentDetails?.status}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Delivery Method</p>
                      <p className="text-sm font-medium">
                        {order.deliveryMethod}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Customer Information */}
                <div>
                  <h4 className="mb-3 text-sm font-medium text-gray-500">
                    Customer Information
                  </h4>
                  <div className="overflow-hidden bg-white border border-gray-200 rounded-lg">
                    <div className="grid grid-cols-1 divide-y divide-gray-200 md:grid-cols-2 md:divide-y-0 md:divide-x">
                      <div className="p-4">
                        <h5 className="mb-2 text-sm font-medium">
                          Contact Details
                        </h5>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Name:</span>{" "}
                          {safeValue(order.customerInfo?.name)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Email:</span>{" "}
                          {safeValue(order.customerInfo?.email)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Phone:</span>{" "}
                          {safeValue(order.customerInfo?.phone)}
                        </p>
                        {order.customerInfo?.companyName && (
                          <p className="text-sm">
                            <span className="font-medium">Company:</span>{" "}
                            {order.customerInfo.companyName}
                          </p>
                        )}
                      </div>
                      <div className="p-4">
                        <h5 className="mb-2 text-sm font-medium">
                          Shipping Address
                        </h5>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Address:</span>{" "}
                          {safeValue(order.customerInfo?.address)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">City:</span>{" "}
                          {safeValue(order.customerInfo?.city)}
                        </p>
                        {order.customerInfo?.postcode && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">Postcode:</span>{" "}
                            {order.customerInfo.postcode}
                          </p>
                        )}
                        {order.customerInfo?.country && (
                          <p className="text-sm">
                            <span className="font-medium">Country:</span>{" "}
                            {order.customerInfo.country}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Delivery Information */}
                    {(order.customerInfo?.deliveryPreferences ||
                      order.customerInfo?.deliveryNotes ||
                      order.customerInfo?.accessCodes) && (
                      <div className="p-4 border-t">
                        <h5 className="mb-2 text-sm font-medium">
                          Delivery Information
                        </h5>
                        {order.customerInfo?.deliveryPreferences && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">Preferences:</span>{" "}
                            {order.customerInfo.deliveryPreferences}
                          </p>
                        )}
                        {order.customerInfo?.deliveryNotes && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">Notes:</span>{" "}
                            {order.customerInfo.deliveryNotes}
                          </p>
                        )}
                        {order.customerInfo?.accessCodes && (
                          <p className="text-sm">
                            <span className="font-medium">Access Codes:</span>{" "}
                            {order.customerInfo.accessCodes}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Order Totals */}
                <div>
                  <h4 className="mb-3 text-sm font-medium text-gray-500">
                    Order Totals
                  </h4>
                  <div className="p-4 overflow-hidden bg-white border border-gray-200 rounded-lg">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Subtotal:</span>
                        <span className="text-sm">
                          ${order.subtotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Tax:</span>
                        <span className="text-sm">${order.tax.toFixed(2)}</span>
                      </div>
                      {order.deliveryFee > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm">Delivery Fee:</span>
                          <span className="text-sm">
                            ${order.deliveryFee.toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div className="pt-2 mt-2 border-t">
                        <div className="flex justify-between font-medium">
                          <span>Total:</span>
                          <span>${order.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "items" && (
              <div>
                <h4 className="mb-3 text-sm font-medium text-gray-500">
                  Order Items
                </h4>
                <div className="overflow-hidden bg-white border border-gray-200 rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                          Product
                        </th>
                        <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                          ID
                        </th>
                        <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                          Price
                        </th>
                        <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                          Quantity
                        </th>
                        <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {order.items && order.items.length > 0 ? (
                        order.items.map((item, index) => {
                          const itemPrice = item.price ?? 0;
                          const itemQuantity = item.quantity ?? 1;
                          const itemTotal = itemPrice * itemQuantity;
                          return (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <img
                                    className="object-cover w-10 h-10 rounded-md"
                                    src={
                                      item.image ||
                                      "/placeholder.svg?height=40&width=40"
                                    }
                                    alt={item.name}
                                  />
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">
                                      {safeValue(item.name)}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-500">
                                  {safeValue(item.id)}
                                </div>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                  ${itemPrice.toFixed(2)}
                                </div>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                  {itemQuantity}
                                </div>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  ${itemTotal.toFixed(2)}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-4 text-sm text-center text-gray-500"
                          >
                            No items found in this order
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-3 text-sm font-medium text-right text-gray-500"
                        >
                          Subtotal:
                        </td>
                        <td
                          colSpan={2}
                          className="px-4 py-3 text-sm font-medium text-left"
                        >
                          ${order.subtotal.toFixed(2)}
                        </td>
                      </tr>
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-3 text-sm font-medium text-right text-gray-500"
                        >
                          Tax:
                        </td>
                        <td
                          colSpan={2}
                          className="px-4 py-3 text-sm font-medium text-left"
                        >
                          ${order.tax.toFixed(2)}
                        </td>
                      </tr>
                      {order.deliveryFee > 0 && (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-4 py-3 text-sm font-medium text-right text-gray-500"
                          >
                            Delivery Fee:
                          </td>
                          <td
                            colSpan={2}
                            className="px-4 py-3 text-sm font-medium text-left"
                          >
                            ${order.deliveryFee.toFixed(2)}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-3 text-sm font-medium text-right text-gray-900"
                        >
                          Total:
                        </td>
                        <td
                          colSpan={2}
                          className="px-4 py-3 text-sm font-medium text-left text-gray-900"
                        >
                          ${order.total.toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "payment" && (
              <div className="space-y-6">
                {/* Payment Information */}
                <div>
                  <h4 className="mb-3 text-sm font-medium text-gray-500">
                    Payment Information
                  </h4>
                  <div className="p-4 overflow-hidden bg-white border border-gray-200 rounded-lg">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Payment Method:</span>{" "}
                          {safeValue(order.paymentMethod)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Payment Status:</span>{" "}
                          {safeValue(order.paymentDetails?.status)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Transaction ID:</span>{" "}
                          {safeValue(order.paymentDetails?.transactionId)}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Payment Date:</span>{" "}
                          {safeValue(order.paymentDetails?.date)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Payment Time:</span>{" "}
                          {safeValue(order.paymentDetails?.time)}
                        </p>
                        {order.paymentDetails?.expectedDelivery && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">
                              Expected Delivery:
                            </span>{" "}
                            {order.paymentDetails.expectedDelivery}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shipping Information */}
                <div>
                  <h4 className="mb-3 text-sm font-medium text-gray-500">
                    Shipping Information
                  </h4>
                  <div className="p-4 overflow-hidden bg-white border border-gray-200 rounded-lg">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Delivery Method:</span>{" "}
                          {safeValue(order.deliveryMethod)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Shipping Address:</span>{" "}
                          {safeValue(order.customerInfo?.address)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">City:</span>{" "}
                          {safeValue(order.customerInfo?.city)}
                        </p>
                        {order.customerInfo?.postcode && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">Postcode:</span>{" "}
                            {order.customerInfo.postcode}
                          </p>
                        )}
                        {order.customerInfo?.country && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">Country:</span>{" "}
                            {order.customerInfo.country}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Delivery Fee:</span> $
                          {order.deliveryFee.toFixed(2)}
                        </p>
                        {order.paymentDetails?.expectedDelivery && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">
                              Expected Delivery:
                            </span>{" "}
                            {order.paymentDetails.expectedDelivery}
                          </p>
                        )}
                        {order.customerInfo?.deliveryPreferences && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">
                              Delivery Preferences:
                            </span>{" "}
                            {order.customerInfo.deliveryPreferences}
                          </p>
                        )}
                        {order.customerInfo?.deliveryNotes && (
                          <p className="mb-1 text-sm">
                            <span className="font-medium">Delivery Notes:</span>{" "}
                            {order.customerInfo.deliveryNotes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invoice Details */}
                <div>
                  <h4 className="mb-3 text-sm font-medium text-gray-500">
                    Invoice Details
                  </h4>
                  <div className="p-4 overflow-hidden bg-white border border-gray-200 rounded-lg">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Invoice ID:</span>{" "}
                          {safeValue(order.invoice?.invoiceId)}
                        </p>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Invoice Date:</span>{" "}
                          {order.invoice?.date
                            ? formatDate(order.invoice.date)
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 text-sm">
                          <span className="font-medium">Invoice Details:</span>{" "}
                          {safeValue(order.invoice?.details)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-wrap justify-end gap-3 px-6 py-4 border-t bg-gray-50">
            <button
              type="button"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-green-700 bg-white border border-green-300 rounded-md shadow-sm hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              onClick={() => generateInvoicePDF({ orderData: order })}
            >
              <Download className="w-4 h-4 mr-2" />
              Download Invoice
            </button>
            {order.status !== "Cancelled" && (
              <button
                type="button"
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                onClick={handleStatusChange}
              >
                Update Status
              </button>
            )}
            <button
              type="button"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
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
