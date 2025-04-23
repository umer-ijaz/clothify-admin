"use client";

import { X } from "lucide-react";
import type { Order } from "../../src/types/order";
import type { OrderStatus } from "../../src/types/orderStatus";
import { formatDate } from "../../src/utils/dateUtils";

type OrderDetailsModalProps = {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (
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
  if (!isOpen) return null;
  // We'll add console logs to help debug
  console.log("Modal is open, order data:", order);

  // Add this helper function at the top of the component (before the return statement):
  const safeValue = (value: any, fallback = "N/A") => {
    return value !== undefined && value !== null ? value : fallback;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        ></div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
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

          <div className="px-4 pt-5 pb-4 bg-white sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="w-full mt-3 text-center sm:mt-0 sm:text-left">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  Order Details - {order.invoice.invoiceId}
                </h3>

                <div className="mt-4 border-t border-gray-200">
                  <dl className="divide-y divide-gray-200">
                    {/* Order Information */}
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Order Information
                      </dt>
                      <div className="grid grid-cols-1 gap-4 mt-2 sm:grid-cols-2">
                        <div>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Date:</span>{" "}
                            {order.createdAt
                              ? formatDate(order.createdAt)
                              : "N/A"}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Invoice ID:</span>{" "}
                            {safeValue(order.invoice?.invoiceId)}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Status:</span>{" "}
                            {safeValue(order.paymentDetails?.status)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Subtotal:</span> $
                            {safeValue(order.subtotal?.toFixed(2), "0.00")}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Tax:</span> $
                            {safeValue(order.tax?.toFixed(2), "0.00")}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Delivery Fee:</span> $
                            {safeValue(order.deliveryFee?.toFixed(2), "0.00")}
                          </p>
                          <p className="text-sm font-medium text-gray-900">
                            <span className="font-medium">Total:</span> $
                            {safeValue(order.total?.toFixed(2), "0.00")}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Customer Information */}
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Customer Information
                      </dt>
                      <div className="grid grid-cols-1 gap-4 mt-2 sm:grid-cols-2">
                        <div>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Name:</span>{" "}
                            {safeValue(order.customerInfo?.name)}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Email:</span>{" "}
                            {safeValue(order.customerInfo?.email)}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Phone:</span>{" "}
                            {safeValue(order.customerInfo?.phone)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Address:</span>{" "}
                            {safeValue(order.customerInfo?.address)}
                          </p>
                          {order.customerInfo?.apartment && (
                            <p className="text-sm text-gray-900">
                              <span className="font-medium">Apartment:</span>{" "}
                              {order.customerInfo.apartment}
                            </p>
                          )}
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">City:</span>{" "}
                            {safeValue(order.customerInfo?.city)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Payment Details */}
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Payment Details
                      </dt>
                      <div className="grid grid-cols-1 gap-4 mt-2 sm:grid-cols-2">
                        <div>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Payment Method:</span>{" "}
                            {safeValue(order.paymentMethod)}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Card Type:</span>{" "}
                            {safeValue(order.paymentDetails?.cardType)}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Last Four:</span>{" "}
                            {safeValue(order.paymentDetails?.lastFour)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Transaction ID:</span>{" "}
                            {safeValue(order.paymentDetails?.transactionId)}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Date:</span>{" "}
                            {safeValue(order.paymentDetails?.date)}
                          </p>
                          <p className="text-sm text-gray-900">
                            <span className="font-medium">Time:</span>{" "}
                            {safeValue(order.paymentDetails?.time)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="py-4">
                      <dt className="mb-2 text-sm font-medium text-gray-500">
                        Order Items
                      </dt>
                      <div className="overflow-hidden border border-gray-200 rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th
                                scope="col"
                                className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                              >
                                Product
                              </th>
                              <th
                                scope="col"
                                className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                              >
                                Price
                              </th>
                              <th
                                scope="col"
                                className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                              >
                                Quantity
                              </th>
                              <th
                                scope="col"
                                className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase"
                              >
                                Total
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {order.items && order.items.length > 0 ? (
                              order.items.map((item, index) => (
                                <tr key={index}>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className="flex-shrink-0 w-10 h-10">
                                        <img
                                          className="object-cover w-10 h-10 rounded-md"
                                          src={item.image || "/placeholder.svg"}
                                          alt={item.name}
                                        />
                                      </div>
                                      <div className="ml-4">
                                        <div className="text-sm font-medium text-gray-900">
                                          {safeValue(item.name)}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          ID: {safeValue(item.id)}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                      $
                                      {safeValue(
                                        item.price?.toFixed(2),
                                        "0.00"
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                      {safeValue(item.quantity, "1")}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                      $
                                      {safeValue(
                                        (
                                          (item.price || 0) *
                                          (item.quantity || 1)
                                        ).toFixed(2),
                                        "0.00"
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td
                                  colSpan={4}
                                  className="px-6 py-4 text-sm text-center text-gray-500"
                                >
                                  No items found in this order
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              className="inline-flex justify-center w-full px-4 py-2 text-base font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={onClose}
            >
              Close
            </button>
            <button
              type="button"
              className="inline-flex justify-center w-full px-4 py-2 mt-3 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={() => {
                // Update status if needed
                onStatusChange(
                  order.id,
                  order.userId,
                  order.paymentDetails.status as OrderStatus
                );
                onClose();
              }}
            >
              Update Status
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
