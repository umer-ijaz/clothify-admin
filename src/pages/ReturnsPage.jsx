"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
  getReturnRequests,
  updateReturnRequestStatus,
  getUserDetails,
  getOrderDetails,
  getItemDetails,
  approveReturnWithQR,
  markReturnReceived,
  sendQRCodeEmail,
  updateInspectionStatus,
  rejectReturnWithNote,
} from "../firebase/returnsService"
import { formatDate } from "../utils/dateUtils"
import { LoadingState } from "../components/LoadingState"
import { ErrorState } from "../components/ErrorState"
import { Pagination } from "../components/Pagination"
import { ItemsPerPageSelector } from "../components/ItemPerPageSelector"
import { ReturnDetailsModal } from "../components/ReturnDetailsModal"
import { QRCodeModal } from "../components/QRCodeModal" // New component
import { RejectionModal } from "../components/RejectionModal" // New component
import { InspectionStatusSelector } from "../components/InspectionStatusSelector" // New component
import { ThumbsUp, ThumbsDown, Eye, MessageSquare, RefreshCw, Filter, X, CornerDownLeft, QrCode, Package, Loader2, AlertTriangle, CheckCircle, Settings } from "lucide-react"
import { Input } from "../../components/ui/input"
import { Button } from "../../components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Label } from "../../components/ui/label"
import { Textarea } from "../../components/ui/textarea"
import {fetchOrdersById} from "../firebase/firebaseOrder";

const STATUS_OPTIONS = ["Pending", "Approved", "Received", "Completed", "Disapproved", "Rejected"]

function ReturnsPage() {
  const [returns, setReturns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedReturn, setSelectedReturn] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [processingReturnId, setProcessingReturnId] = useState(null) // For loading state on approve/disapprove
  const [adminMessage, setAdminMessage] = useState("") // Message for approval/disapproval
  const [disapprovalNote, setDisapprovalNote] = useState("") // Note for disapproval
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [generatedQR, setGeneratedQR] = useState(null)
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false)
  const [rejectionContext, setRejectionContext] = useState(null) // Store context for rejection

  // Filtering & Pagination
  const [statusFilter, setStatusFilter] = useState("all") // Default to 'all'
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const fetchReturns = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getReturnRequests()
      const returnsWithOrders = await Promise.all(
        data.map(async (ret) => {
          try {
            const orderData = await fetchOrdersById(ret.userId, ret.orderId)
            return {
              ...ret,
              orderDetails: orderData[0] || null, // First (and only) match
            }
          } catch (err) {
            console.error(`Failed to fetch order for return ${ret.id}`, err)
            return {
              ...ret,
              orderDetails: null,
            }
          }
        })
      )
      returnsWithOrders.sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateB - dateA;
      });
      setReturns(returnsWithOrders)
      console.log(returnsWithOrders);
    } catch (err) {
      setError("Failed to load return requests.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReturns()
  }, [])

  // Memoized filtered and paginated returns
  const filteredReturns = useMemo(() => {
    return returns.filter((req) => {
      const matchesStatus = statusFilter === "all" ? true : req.status === statusFilter
      const searchLower = searchTerm.toLowerCase()
      const matchesSearch = searchTerm
        ? req.id.toLowerCase().includes(searchLower) ||
          req.orderId.toLowerCase().includes(searchLower) ||
          req.userId.toLowerCase().includes(searchLower) ||
          req.itemId.toLowerCase().includes(searchLower) ||
          req.itemName.toLowerCase().includes(searchLower) ||
          (req.reason && req.reason.toLowerCase().includes(searchLower)) ||
          (req.inspectionStatus && req.inspectionStatus.toLowerCase().includes(searchLower))
        : true
      return matchesStatus && matchesSearch
    })
  }, [returns, statusFilter, searchTerm])

  const totalPages = Math.ceil(filteredReturns.length / itemsPerPage)
  const paginatedReturns = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredReturns.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredReturns, currentPage, itemsPerPage])

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1)
  }, [statusFilter, searchTerm, itemsPerPage])

  const handleViewDetails = async (returnRequest) => {
    setSelectedReturn({ ...returnRequest, isLoadingDetails: true }) // Add loading state for details
    setIsModalOpen(true)
    setAdminMessage(returnRequest.adminMessage || "") // Pre-fill message if already processed

    // Fetch related details in parallel
    try {
      const [user, order, item] = await Promise.all([
        getUserDetails(returnRequest.userId),
        getOrderDetails(returnRequest.userId, returnRequest.orderId),
        getItemDetails(returnRequest.itemId),
      ])
      setSelectedReturn((prev) => ({
        ...prev,
        userDetails: user,
        orderDetails: order,
        itemDetails: item,
        isLoadingDetails: false, // Details loaded
      }))
    } catch (fetchError) {
      console.error("Error fetching related details:", fetchError)
      // Update state even if some details fail to load
      setSelectedReturn((prev) => ({
        ...prev,
        isLoadingDetails: false, // Stop loading indicator
        fetchError: "Could not load all related details.", // Show error in modal
      }))
    }
  }

  const handleProcessReturn = async (returnId, newStatus) => {
    if (!returnId) return
    if (!["Approved", "Disapproved", "Received"].includes(newStatus)) return

    // Handle disapproval with note requirement
    if (newStatus === 'Disapproved') {
      if (!disapprovalNote.trim()) {
        alert("Please provide a note for disapproval.")
        return
      }
    }

    const confirmationText = 
      newStatus === 'Approved' ? "Are you sure you want to approve this return request and generate QR code?" :
      newStatus === 'Received' ? "Are you sure you want to mark this return as received and start inspection process?" :
      "Are you sure you want to disapprove this return request?"

    if (!window.confirm(confirmationText)) return

    setProcessingReturnId(returnId)
    
    try {
      const returnRequest = returns.find(r => r.id === returnId);

      if (!returnRequest) {
        console.error("Return request not found in local state:", returnId);
        alert("Error: Could not find the return request to process.");
        setProcessingReturnId(null);
        return;
      }

      if (newStatus === 'Approved') {
        const qrCode = await approveReturnWithQR(returnId, adminMessage)
        
        setReturns((prev) =>
          prev.map((req) =>
            req.id === returnId ? { 
              ...req, 
              status: newStatus, 
              adminMessage: adminMessage,
              qrCode: qrCode,
              qrGeneratedAt: new Date().toISOString()
            } : req
          )
        )
        
        setGeneratedQR({
          returnId,
          qrCode,
          returnRequest: returns.find(r => r.id === returnId)
        })
        setQrModalOpen(true)
        
      } else if (newStatus === 'Received') {
        const refundAmount = returnRequest.itemPrice * returnRequest.itemQuantity
        
        await markReturnReceived(returnId, refundAmount)
        
        setReturns((prev) =>
          prev.map((req) =>
            req.id === returnId ? { 
              ...req, 
              status: newStatus,
              inspectionStatus: "Reviewing your Product",
              receivedAt: new Date().toISOString(),
              refundAmount: refundAmount
            } : req
          )
        )
        
        alert(`Return marked as received. Inspection process started.`)
        
      } else { // Disapproved
        await updateReturnRequestStatus(returnId, newStatus, adminMessage, disapprovalNote)
        setReturns((prev) =>
          prev.map((req) =>
            req.id === returnId ? { 
              ...req, 
              status: newStatus, 
              adminMessage: adminMessage,
              disapprovalNote: disapprovalNote
            } : req
          )
        )
      }

      if (selectedReturn && selectedReturn.id === returnId) {
        setSelectedReturn((prev) => ({ 
          ...prev, 
          status: newStatus, 
          adminMessage: adminMessage,
          ...(newStatus === 'Disapproved' && { disapprovalNote: disapprovalNote }),
          ...(newStatus === 'Approved' && { qrCode: returns.find(r => r.id === returnId)?.qrCode, qrGeneratedAt: new Date().toISOString() }),
          ...(newStatus === 'Received' && { 
            receivedAt: new Date().toISOString(), 
            refundAmount: returns.find(r => r.id === returnId)?.refundAmount,
            inspectionStatus: "Reviewing your Product"
          })
        }));
      }
      
      setAdminMessage("")
      setDisapprovalNote("")
    } catch (err) {
      console.error("Error processing return:", err)
      alert(`Failed to ${newStatus.toLowerCase()} return. Please try again.`)
    } finally {
      setProcessingReturnId(null)
    }
  }

  const handleSendQREmail = async (returnId, userEmail, qrCode) => {
    try {
      await sendQRCodeEmail(returnId, userEmail, qrCode)
      alert("QR code sent to customer's email!")
    } catch (error) {
      console.error("Failed to send QR code email:", error)
      alert("Failed to send QR code email. Please try again.")
    }
  }

  const handleInspectionStatusUpdate = async (returnId, newStatus, adminNote) => {
    try {
      console.log("Updating inspection status for return:", returnId, "to:", newStatus)
      await updateInspectionStatus(returnId, newStatus, adminNote)
      
      // Update local state
      setReturns((prev) =>
        prev.map((req) =>
          req.id === returnId ? { 
            ...req, 
            inspectionStatus: newStatus,
            ...(newStatus === "Payment Sent" && { status: "Completed" })
          } : req
        )
      )

      // Update selected return if modal is open
      if (selectedReturn && selectedReturn.id === returnId) {
        setSelectedReturn((prev) => ({ 
          ...prev, 
          inspectionStatus: newStatus,
          ...(newStatus === "Payment Sent" && { status: "Completed" })
        }))
      }

      console.log("Local state updated successfully")
    } catch (error) {
      console.error("Error updating inspection status:", error)
      throw error // Re-throw to let the component handle the error message
    }
  }

  const handleRejectReturn = (returnId, stage = "inspection") => {
    setRejectionContext({ returnId, stage })
    setRejectionModalOpen(true)
  }

  const handleConfirmRejection = async (rejectionReason) => {
    if (!rejectionContext) return

    try {
      await rejectReturnWithNote(rejectionContext.returnId, rejectionReason, rejectionContext.stage)
      
      // Update local state
      setReturns((prev) =>
        prev.map((req) =>
          req.id === rejectionContext.returnId ? { 
            ...req, 
            status: "Rejected",
            rejectionReason: rejectionReason,
            rejectedAt: new Date().toISOString()
          } : req
        )
      )

      // Update selected return if modal is open
      if (selectedReturn && selectedReturn.id === rejectionContext.returnId) {
        setSelectedReturn((prev) => ({ 
          ...prev, 
          status: "Rejected",
          rejectionReason: rejectionReason,
          rejectedAt: new Date().toISOString()
        }))
      }

      setRejectionContext(null)
      alert("Return rejected successfully!")
    } catch (error) {
      console.error("Error rejecting return:", error)
      throw error
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedReturn(null)
    setAdminMessage("") // Clear message on modal close
  }

  if (loading && returns.length === 0) return <LoadingState message="Loading return requests..." />
  if (error) return <ErrorState message={error} onRetry={fetchReturns} />

  return (
    <div className="container max-w-5xl px-4 py-6 mx-auto">
      <div className="flex flex-col items-start justify-between gap-4 mb-6 sm:flex-row sm:items-center">
        <h1 className="flex items-center text-2xl font-bold">
          <CornerDownLeft className="w-6 h-6 mr-3 text-orange-600" />
          Return Requests
        </h1>
        <Button variant="outline" size="sm" onClick={fetchReturns} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="p-4 mb-6 border border-gray-200 rounded-lg bg-gray-50">
        <div className="grid items-end grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Label htmlFor="search-returns" className="text-sm font-medium text-gray-700">Search</Label>
            <Input
              id="search-returns"
              type="text"
              placeholder="Search ID, name, reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="status-filter" className="text-sm font-medium text-gray-700">Status</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger id="status-filter" className="mt-1">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {STATUS_OPTIONS.map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
             <ItemsPerPageSelector
                itemsPerPage={itemsPerPage}
                setItemsPerPage={setItemsPerPage}
                totalItems={filteredReturns.length}
                currentPage={currentPage}
             />
             {(searchTerm || statusFilter !== 'all') && (
                <Button variant="ghost" size="sm" onClick={() => { setSearchTerm(''); setStatusFilter('all'); }} className="text-gray-600">
                    <X className="w-4 h-4 mr-1"/> Clear Filters
                </Button>
             )}
          </div>
        </div>
        
        {/* Disapproval Note Input - Only show when needed */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div>
            <Label htmlFor="disapproval-note" className="text-sm font-medium text-gray-700">
              Disapproval Note (Required for disapproving returns)
            </Label>
            <Textarea
              id="disapproval-note"
              placeholder="Enter the reason for disapproving the return request. This will be sent to the customer."
              value={disapprovalNote}
              onChange={(e) => setDisapprovalNote(e.target.value)}
              rows={2}
              className="mt-1"
            />
            <p className="text-xs text-gray-500 mt-1">
              This note will be visible to the customer when you disapprove their return request.
            </p>
          </div>
        </div>
      </div>

      {/* Returns Table */}
      <div className="overflow-hidden bg-white rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {["Requested", "Item Name", "Qty", "Reason", "Order ID", "User ID", "Status", "Inspection Status", "Actions"].map((header) => (
                  <th key={header} scope="col" className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedReturns.length > 0 ? (
                paginatedReturns.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {req.requestedAt ? formatDate(req.requestedAt) : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">{req.itemName}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{req.itemQuantity}</td>
                    <td className="max-w-xs px-6 py-4 text-sm text-gray-500 truncate" title={req.reason}>
                      {req.reason || "N/A"}
                    </td>
                    <td className="px-6 py-4 font-mono text-sm text-gray-500 whitespace-nowrap" title={"OID-"+removeInvPrefix(req.orderDetails.invoice.invoiceId)+base62ToLastFour(req.orderId)}>
                      {"OID-"+ removeInvPrefix(req.orderDetails.invoice.invoiceId)+base62ToLastFour(req.orderId)}
                    </td>
                    <td className="px-6 py-4 font-mono text-sm text-gray-500 whitespace-nowrap" title={req.userId}>
                      {req.userId.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 text-sm whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        req.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        req.status === 'Received' ? 'bg-blue-100 text-blue-800' :
                        req.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                        req.status === 'Disapproved' ? 'bg-red-100 text-red-800' :
                        req.status === 'Rejected' ? 'bg-gray-100 text-gray-800' :
                        'bg-yellow-100 text-yellow-800' // Pending
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {req.status === 'Received' && req.inspectionStatus ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-medium rounded-full bg-purple-100 text-purple-800">
                          {req.inspectionStatus}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(req)} title="View Details">
                          <Eye className="w-4 h-4" />
                        </Button>
                        
                        {req.status === 'Pending' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-green-600 border-green-300 hover:bg-green-50 hover:text-green-700"
                              onClick={() => handleProcessReturn(req.id, 'Approved')}
                              disabled={processingReturnId === req.id}
                              title="Approve & Generate QR"
                            >
                              {processingReturnId === req.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <ThumbsUp className="w-4 h-4" />}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700"
                              onClick={() => handleProcessReturn(req.id, 'Disapproved')}
                              disabled={processingReturnId === req.id || !disapprovalNote.trim()}
                              title="Disapprove"
                            >
                               {processingReturnId === req.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <ThumbsDown className="w-4 h-4" />}
                            </Button>
                          </>
                        )}
                        
                        {req.status === 'Approved' && req.qrCode && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-blue-600 border-blue-300 hover:bg-blue-50"
                              onClick={() => {
                                setGeneratedQR({
                                  returnId: req.id,
                                  qrCode: req.qrCode,
                                  returnRequest: req
                                })
                                setQrModalOpen(true)
                              }}
                              title="View QR Code"
                            >
                              <QrCode className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-purple-600 border-purple-300 hover:bg-purple-50"
                              onClick={() => handleProcessReturn(req.id, 'Received')}
                              disabled={processingReturnId === req.id}
                              title="Mark as Received & Start Inspection"
                            >
                              {processingReturnId === req.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Package className="w-4 h-4" />}
                            </Button>
                          </>
                        )}

                        {req.status === 'Received' && (
                          <>
                            {req.qrCode && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-blue-600 border-blue-300 hover:bg-blue-50"
                                onClick={() => {
                                  setGeneratedQR({
                                    returnId: req.id,
                                    qrCode: req.qrCode,
                                    returnRequest: req
                                  })
                                  setQrModalOpen(true)
                                }}
                                title="View QR Code"
                              >
                                <QrCode className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-orange-600 border-orange-300 hover:bg-orange-50"
                              onClick={() => handleRejectReturn(req.id, 'inspection')}
                              disabled={processingReturnId === req.id}
                              title="Reject During Inspection"
                            >
                              <AlertTriangle className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-sm text-center text-gray-500">
                    No return requests found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Table Footer with Pagination Info */}
         <div className="flex items-center justify-between px-6 py-3 border-t border-gray-200 bg-gray-50">
            <p className="text-sm text-gray-600">
              Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span>
              - <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredReturns.length)}</span> of{' '}
              <span className="font-medium">{filteredReturns.length}</span> results
            </p>
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
            />
        </div>
      </div>

      {/* Details Modal */}
      {selectedReturn && (
        <ReturnDetailsModal
          request={selectedReturn}
          isOpen={isModalOpen}
          onClose={closeModal}
          onProcess={handleProcessReturn}
          adminMessage={adminMessage}
          setAdminMessage={setAdminMessage}
          isProcessing={processingReturnId === selectedReturn.id}
          onInspectionStatusUpdate={(status, note) => handleInspectionStatusUpdate(selectedReturn.id, status, note)}
          onReject={() => handleRejectReturn(selectedReturn.id)}
        />
      )}

      {/* QR Code Modal */}
      {generatedQR && (
        <QRCodeModal
          isOpen={qrModalOpen}
          onClose={() => {
            setQrModalOpen(false)
            setGeneratedQR(null)
          }}
          qrData={generatedQR.qrCode}
          returnId={generatedQR.returnId}
          returnRequest={generatedQR.returnRequest}
          onSendEmail={handleSendQREmail}
        />
      )}

      {/* Rejection Modal */}
      {rejectionContext && (
        <RejectionModal
          isOpen={rejectionModalOpen}
          onClose={() => {
            setRejectionModalOpen(false)
            setRejectionContext(null)
          }}
          onConfirm={handleConfirmRejection}
          title="Reject Return Request"
          subtitle="Please provide a detailed reason for rejecting this return request. This message will be sent to the customer."
          isProcessing={processingReturnId === rejectionContext?.returnId}
        />
      )}
    </div>
  )
}

export default ReturnsPage

function base62ToLastFour(str) {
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

function removeInvPrefix(id) {
  return id.startsWith("INV-") ? id.slice(4) : id;
}
