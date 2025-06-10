"use client"

import React from "react"
import { X, User, ShoppingCart, Package, ThumbsUp, ThumbsDown, Loader2, AlertTriangle } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Textarea } from "../../components/ui/textarea"
import { Label } from "../../components/ui/label"
import { formatDate } from "../utils/dateUtils"; // This should now resolve

export function ReturnDetailsModal({
  request,
  isOpen,
  onClose,
  onProcess,
  adminMessage,
  setAdminMessage,
  isProcessing,
}) {
  if (!isOpen || !request) return null

  const {
    id,
    itemName,
    itemPrice,
    itemQuantity,
    reason,
    requestedAt,
    status,
    orderId,
    userId,
    itemId,
    userDetails,
    orderDetails,
    itemDetails,
    isLoadingDetails,
    fetchError,
    qrCode,
    qrGeneratedAt,
    receivedAt,
    refundAmount,
  } = request

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Return Request Details</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 rounded-full hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {isLoadingDetails && (
            <div className="flex items-center justify-center p-6 text-gray-600">
              <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Loading details...
            </div>
          )}
          {fetchError && (
             <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-md flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2"/> {fetchError}
             </div>
          )}

          {/* Request Info */}
          <div className="p-4 border rounded-md bg-gray-50">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Request Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <p><span className="font-medium text-gray-700">Request ID:</span> <span className="font-mono">{id}</span></p>
              <p><span className="font-medium text-gray-700">Requested At:</span> {formatDate(requestedAt)}</p>
              <p><span className="font-medium text-gray-700">Status:</span>
                <span className={`ml-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  status === 'Approved' ? 'bg-green-100 text-green-800' :
                  status === 'Received' ? 'bg-blue-100 text-blue-800' :
                  status === 'Disapproved' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800' // Pending
                }`}>
                  {status}
                </span>
              </p>
              <p><span className="font-medium text-gray-700">Reason:</span> {reason || "N/A"}</p>
            </div>
            
            {/* QR Code Info */}
            {qrCode && (
              <div className="mt-3 pt-3 border-t">
                <p className="text-sm"><span className="font-medium text-gray-700">QR Code Generated:</span> {formatDate(qrGeneratedAt)}</p>
                <p className="text-sm"><span className="font-medium text-gray-700">QR Code:</span> <span className="font-mono text-xs">{qrCode}</span></p>
              </div>
            )}
            
            {/* Refund Info */}
            {status === 'Received' && refundAmount && (
              <div className="mt-3 pt-3 border-t">
                <p className="text-sm"><span className="font-medium text-gray-700">Received At:</span> {formatDate(receivedAt)}</p>
                <p className="text-sm"><span className="font-medium text-gray-700">Refund Amount:</span> <span className="font-semibold text-green-600">${refundAmount.toFixed(2)}</span></p>
              </div>
            )}
            
            {request.processedAt && (
                 <p className="text-sm mt-2"><span className="font-medium text-gray-700">Processed At:</span> {formatDate(request.processedAt)}</p>
             )}
             {status !== 'Pending' && request.adminMessage && (
                 <div className="mt-3 pt-3 border-t">
                    <p className="text-sm font-medium text-gray-700 mb-1">Admin Message:</p>
                    <p className="text-sm text-gray-600 bg-white p-2 border rounded">{request.adminMessage}</p>
                 </div>
             )}
          </div>

          {/* Item Details */}
          <div className="p-4 border rounded-md">
             <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center"><Package className="w-4 h-4 mr-1.5"/> Item Details</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <p><span className="font-medium text-gray-700">Item Name:</span> {itemName}</p>
                <p><span className="font-medium text-gray-700">Item ID:</span> <span className="font-mono">{itemId}</span></p>
                <p><span className="font-medium text-gray-700">Quantity:</span> {itemQuantity}</p>
                <p><span className="font-medium text-gray-700">Price per Item:</span> ${itemPrice?.toFixed(2)}</p>
                {itemDetails && (
                    <>
                        <p><span className="font-medium text-gray-700">Category:</span> {itemDetails.category || 'N/A'}</p>
                        <p><span className="font-medium text-gray-700">Brand:</span> {itemDetails.brand || 'N/A'}</p>
                        <p><span className="font-medium text-gray-700">SKU:</span> {itemDetails.sku || 'N/A'}</p>
                        <p><span className="font-medium text-gray-700">Source:</span> {itemDetails.source || 'N/A'}</p>
                    </>
                )}
             </div>
             {itemDetails?.image && (
                 <img src={itemDetails.image} alt={itemName} className="mt-3 h-20 w-20 object-cover rounded border"/>
             )}
          </div>

          {/* Order Details */}
          <div className="p-4 border rounded-md">
             <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center"><ShoppingCart className="w-4 h-4 mr-1.5"/> Order Details</h3>
             {orderDetails ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <p><span className="font-medium text-gray-700">Order ID:</span> <span className="font-mono">{orderId}</span></p>
                    <p><span className="font-medium text-gray-700">Order Date:</span> {formatDate(orderDetails.createdAt)}</p>
                    <p><span className="font-medium text-gray-700">Order Status:</span> {orderDetails.status || 'N/A'}</p>
                    <p><span className="font-medium text-gray-700">Payment Method:</span> {orderDetails.paymentMethod || 'N/A'}</p>
                    <p><span className="font-medium text-gray-700">Subtotal:</span> ${orderDetails.subtotal?.toFixed(2)}</p>
                    <p><span className="font-medium text-gray-700">Delivery Fee:</span> ${orderDetails.deliveryFee?.toFixed(2)}</p>
                    {/* Add more order details as needed */}
                 </div>
             ) : (
                 <p className="text-sm text-gray-500">Order details could not be loaded.</p>
             )}
          </div>

          {/* User Details */}
          <div className="p-4 border rounded-md">
             <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center"><User className="w-4 h-4 mr-1.5"/> User Details</h3>
             {userDetails ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <p><span className="font-medium text-gray-700">User ID:</span> <span className="font-mono">{userId}</span></p>
                    <p><span className="font-medium text-gray-700">Name:</span> {userDetails.name || 'N/A'}</p>
                    <p><span className="font-medium text-gray-700">Email:</span> {userDetails.email || 'N/A'}</p>
                    <p><span className="font-medium text-gray-700">Phone:</span> {userDetails.phone || 'N/A'}</p>
                    {/* Add more user details as needed */}
                 </div>
             ) : (
                 <p className="text-sm text-gray-500">User details could not be loaded.</p>
             )}
          </div>

          {/* Admin Action Area - Updated conditions */}
          {status === 'Pending' && (
            <div className="p-4 border rounded-md bg-blue-50">
              <Label htmlFor="adminMessage" className="text-sm font-medium text-gray-700 mb-2 block">Admin Message (Optional)</Label>
              <Textarea
                id="adminMessage"
                placeholder="Add a message for the user regarding the return status..."
                value={adminMessage}
                onChange={(e) => setAdminMessage(e.target.value)}
                rows={3}
                className="bg-white"
              />
              <div className="flex justify-end space-x-3 mt-4">
                <Button
                  variant="outline"
                  className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700"
                  onClick={() => onProcess(id, 'Disapproved')}
                  disabled={isProcessing}
                >
                  {isProcessing ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <ThumbsDown className="h-4 w-4 mr-2" />}
                  Disapprove
                </Button>
                <Button
                  variant="outline"
                  className="text-green-600 border-green-300 hover:bg-green-50 hover:text-green-700"
                  onClick={() => onProcess(id, 'Approved')}
                  disabled={isProcessing}
                >
                   {isProcessing ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <ThumbsUp className="h-4 w-4 mr-2" />}
                  Approve & Generate QR
                </Button>
              </div>
            </div>
          )}
          
          {status === 'Approved' && (
            <div className="p-4 border rounded-md bg-green-50">
              <p className="text-sm text-green-700 mb-3">Return approved. Customer can use QR code for return shipping.</p>
              <Button
                variant="outline"
                className="text-purple-600 border-purple-300 hover:bg-purple-50"
                onClick={() => onProcess(id, 'Received')}
                disabled={isProcessing}
              >
                {isProcessing ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <Package className="h-4 w-4 mr-2" />}
                Mark as Received & Process Refund
              </Button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-4 border-t bg-gray-50">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}