"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
  getReturnRequests,
  updateReturnRequestStatus,
  getUserDetails,
  getOrderDetails,
  getItemDetails,
  approveReturn,
  markReturnReceived,
  updateInspectionStatus,
  rejectReturnWithNote,
} from "../firebase/returnsService"
import { formatDate } from "../utils/dateUtils"
import { LoadingState } from "../components/LoadingState"
import { ErrorState } from "../components/ErrorState"
import { Pagination } from "../components/Pagination"
import { ItemsPerPageSelector } from "../components/ItemPerPageSelector"
import { ReturnDetailsModal } from "../components/ReturnDetailsModal"
import { RejectionModal } from "../components/RejectionModal" // New component
import { InspectionStatusSelector } from "../components/InspectionStatusSelector" // New component
import { ThumbsUp, ThumbsDown, Eye, MessageSquare, RefreshCw, Filter, X, CornerDownLeft, Package, Loader2, AlertTriangle, CheckCircle, Settings, Download } from "lucide-react"
import { Input } from "../../components/ui/input"
import { Button } from "../../components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Label } from "../../components/ui/label"
import { Textarea } from "../../components/ui/textarea"
import {fetchOrdersById} from "../firebase/firebaseOrder";
import emailjs from "@emailjs/browser";
import generateCreditNotePDF from "../utils/generateCreditNotespdf"
import { exportToExcel } from "../utils/exportToExcel"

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
      
      // OPTIMIZED: Batch fetch orders instead of N+1 queries
      // Group returns by userId to minimize queries
      const ordersByUser = new Map()
      
      // Collect unique userId-orderId pairs
      const orderRequests = data.map(ret => ({
        userId: ret.userId,
        orderId: ret.orderId,
        returnId: ret.id
      }))
      
      // Group by userId to batch fetch orders per user
      for (const request of orderRequests) {
        if (!ordersByUser.has(request.userId)) {
          ordersByUser.set(request.userId, new Set())
        }
        ordersByUser.get(request.userId).add(request.orderId)
      }
      
      // Fetch orders in batches by user (still more efficient than individual calls)
      const orderDetailsMap = new Map()
      
      await Promise.all(
        Array.from(ordersByUser.entries()).map(async ([userId, orderIds]) => {
          try {
            // Fetch all orders for this user at once
            const userOrders = await fetchOrdersById(userId)
            
            // Map the relevant orders
            userOrders.forEach(order => {
              if (orderIds.has(order.id)) {
                orderDetailsMap.set(`${userId}-${order.id}`, order)
              }
            })
          } catch (err) {
            console.error(`Failed to fetch orders for user ${userId}`, err)
          }
        })
      )
      
      // Now combine returns with their order details
      const returnsWithOrders = data.map(ret => ({
        ...ret,
        orderDetails: orderDetailsMap.get(`${ret.userId}-${ret.orderId}`) || null,
      }))
      
      returnsWithOrders.sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateB - dateA;
      });
      setReturns(returnsWithOrders)
      console.log("All returns:", returnsWithOrders);
      
      // Log all return IDs for debugging
      console.log("📋 ALL RETURN IDs:", returnsWithOrders.map(ret => ret.id));
      
      // Console specific return ID - try exact match first
      const specificReturnId = "8bDPY18fwnL1ylFVmuxt";
      let specificReturn = returnsWithOrders.find(ret => ret.id === specificReturnId);
      
      // If not found, try partial match
      if (!specificReturn) {
        specificReturn = returnsWithOrders.find(ret => ret.id.includes("8bDPY18fwnL1"));
      }
      
      // If still not found, try the other way around
      if (!specificReturn) {
        specificReturn = returnsWithOrders.find(ret => specificReturnId.includes(ret.id));
      }
      
      if (specificReturn) {
        console.log("🔍 FOUND SPECIFIC RETURN:", specificReturn);
        console.log("📋 Return Details:", {
          id: specificReturn.id,
          userId: specificReturn.userId,
          orderId: specificReturn.orderId,
          itemId: specificReturn.itemId,
          itemName: specificReturn.itemName,
          itemQuantity: specificReturn.itemQuantity,
          itemPrice: specificReturn.itemPrice,
          reason: specificReturn.reason,
          status: specificReturn.status,
          inspectionStatus: specificReturn.inspectionStatus,
          inspectionHistory: specificReturn.inspectionHistory,
          requestedAt: specificReturn.requestedAt,
          createdAt: specificReturn.createdAt,
          updatedAt: specificReturn.updatedAt,
          adminMessage: specificReturn.adminMessage,
          orderDetails: specificReturn.orderDetails
        });
      } else {
        console.log("❌ Return with ID containing '8bDPY18fwnL1' not found in the database");
        console.log("Available IDs:", returnsWithOrders.map(ret => ret.id));
      }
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

  const handleProcessReturn = async (returnId, newStatus, orderId, email) => {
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
      newStatus === 'Approved' ? "Are you sure you want to approve this return request?" :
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
        await approveReturn(returnId, adminMessage)
        
        setReturns((prev) =>
          prev.map((req) =>
            req.id === returnId ? { 
              ...req, 
              status: newStatus, 
              adminMessage: adminMessage
            } : req
          )
        )
        sendReturnStatusEmail("Approved", orderId, email)
        alert("Return approved successfully!")
        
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
        sendReturnStatusEmail("Received", orderId, email)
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
        sendReturnStatusEmail(newStatus, orderId, email)
      }

      if (selectedReturn && selectedReturn.id === returnId) {
        setSelectedReturn((prev) => ({ 
          ...prev, 
          status: newStatus, 
          adminMessage: adminMessage,
          ...(newStatus === 'Disapproved' && { disapprovalNote: disapprovalNote }),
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

  const handleInspectionStatusUpdate = async (returnId, newStatus, adminNote, orderId, email) => {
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

      sendInspectionStatusEmail(newStatus,orderId,email)

      console.log("Local state updated successfully")
    } catch (error) {
      console.error("Error updating inspection status:", error)
      throw error // Re-throw to let the component handle the error message
    }
  }

  const handleRejectReturn = (returnId, stage = "inspection", orderId, email) => {
    setRejectionContext({ returnId, stage , orderId,email })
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
      console.log()
      sendRejectStatusEmail("Rejected",rejectionContext.orderId,rejectionContext.email, rejectionReason)
      setRejectionContext(null)
      alert("Return rejected successfully!")
    } catch (error) {
      console.error("Error rejecting return:", error)
      throw error
    }
  }

  const handleExport = async () => {
    const rows = filteredReturns.map((r) => ({
      "Return ID": r.id,
      Requested: r.requestedAt ? formatDate(r.requestedAt) : "N/A",
      "Item Name": r.itemName,
      Qty: r.itemQuantity,
      Reason: r.reason || "",
      "Order ID": `OID-${removeInvPrefix(r.orderDetails?.invoice?.invoiceId || '')}${base62ToLastFour(r.orderId)}`,
      "User ID": r.userId,
      Status: r.status,
      "Inspection Status": r.inspectionStatus || "",
      Email: r.orderDetails?.customerInfo?.email || "",
      Refund: r.refundAmount || 0,
    }))
  await exportToExcel(rows, `returns_${new Date().toISOString().slice(0,10)}`, {
      sheetName: 'Returns',
      columnWidths: [24, 18, 28, 8, 30, 28, 28, 14, 22, 28, 10]
    })
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedReturn(null)
    setAdminMessage("") // Clear message on modal close
  }

  const sendReturnStatusEmail = (newStatus, orderId, email, name = "Danielsbelieve") => {
  const time = new Date().toLocaleString();

  const emailParams = {
    title: "Return Status Modified",
    name,
    time,
    message: `
      <p>
        Return status has been changed to <strong>${newStatus}</strong> for Order ID 
        <strong>${orderId}</strong>.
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
      console.log("Email sent!");
    })
    .catch((error) => {
      console.error("Failed to send email", error);
    });
};

const sendRejectStatusEmail = (newStatus, orderId, email,reason, name = "Danielsbelieve") => {
  const time = new Date().toLocaleString();

  const emailParams = {
    title: "Return Rejected",
    name,
    time,
    message: `
      <p>
        Return status has been changed to <strong>${newStatus}</strong> for Order ID 
        <strong>${orderId}</strong>
        due to following reasons:
      </p>
      <p>${reason}</p>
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
      console.log("Email sent!");
    })
    .catch((error) => {
      console.error("Failed to send email", error);
    });
};

const sendInspectionStatusEmail = (newStatus, orderId, email, name = "Danielsbelieve") => {
  const time = new Date().toLocaleString();

  const emailParams = {
    title: "Inspection Status Modified",
    name,
    time,
    message: `
      <p>
        Inspection status has been changed for Return Request to <strong>${newStatus}</strong> for Order ID 
        <strong>${orderId}</strong>.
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
      console.log("Email sent!");
    })
    .catch((error) => {
      console.error("Failed to send email", error);
    });
};


  if (loading && returns.length === 0) return <LoadingState message="Loading return requests..." />
  if (error) return <ErrorState message={error} onRetry={fetchReturns} />

  return (
    <div className="container max-w-5xl px-4 py-6 mx-auto">
      <div className="flex flex-col items-start justify-between gap-4 mb-6 sm:flex-row sm:items-center">
        <h1 className="flex items-center text-2xl font-bold">
          <CornerDownLeft className="w-6 h-6 mr-3 text-orange-600" />
          Return Requests
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export Excel
          </Button>
          <Button variant="outline" size="sm" onClick={fetchReturns} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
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
      </div>

      {/* Returns Table */}
      <div className="overflow-hidden bg-white rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {["Requested", "Item Name", "Qty", "Reason", "Order ID", "User ID", "Status", "Inspection Status", "Actions", "Credit Notes"].map((header) => (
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
                        <span className="inline-flex px-2 text-xs font-medium leading-5 text-purple-800 bg-purple-100 rounded-full">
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
                              onClick={() => handleProcessReturn(req.id, 'Approved', "OID-"+removeInvPrefix(req.orderDetails.invoice.invoiceId)+base62ToLastFour(req.orderId), req.orderDetails.customerInfo.email, )}
                              disabled={processingReturnId === req.id}
                              title="Approve Return"
                            >
                              {processingReturnId === req.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <ThumbsUp className="w-4 h-4" />}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700"
                              onClick={() => handleProcessReturn(req.id, 'Disapproved', "OID-"+removeInvPrefix(req.orderDetails.invoice.invoiceId)+base62ToLastFour(req.orderId), req.orderDetails.customerInfo.email, )}
                              disabled={processingReturnId === req.id || !disapprovalNote.trim()}
                              title="Disapprove"
                            >
                              {processingReturnId === req.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <ThumbsDown className="w-4 h-4" />}
                            </Button>
                          </>
                        )}
                        
                        {req.status === 'Approved' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-purple-600 border-purple-300 hover:bg-purple-50"
                            onClick={() => handleProcessReturn(req.id, 'Received', "OID-"+removeInvPrefix(req.orderDetails.invoice.invoiceId)+base62ToLastFour(req.orderId), req.orderDetails.customerInfo.email, )}
                            disabled={processingReturnId === req.id}
                            title="Mark as Received & Start Inspection"
                          >
                            {processingReturnId === req.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Package className="w-4 h-4" />}
                          </Button>
                        )}

                        {req.status === 'Received' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-orange-600 border-orange-300 hover:bg-orange-50"
                            onClick={() => handleRejectReturn(req.id, 'inspection', "OID-"+removeInvPrefix(req.orderDetails.invoice.invoiceId)+base62ToLastFour(req.orderId), req.orderDetails.customerInfo.email)}
                            disabled={processingReturnId === req.id}
                            title="Reject During Inspection"
                          >
                            <AlertTriangle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                    <td>
                      {req.status == "Completed"? <Button
                            variant="outline"
                            size="sm"
                            key={req.id}
                            onClick={()=>generateCreditNotePDF(req)}
                            className="text-blue-600 border-blue-300 hover:bg-blue-50"
                            title="Reject During Inspection"
                          >
                            Download Credit Notes
                          </Button> : null}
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
          onInspectionStatusUpdate={(status, note) => handleInspectionStatusUpdate(selectedReturn.id, status, note, "OID-"+removeInvPrefix(selectedReturn.orderDetails.invoice.invoiceId)+base62ToLastFour(selectedReturn.orderId), selectedReturn.orderDetails.customerInfo.email)}
          onReject={() => handleRejectReturn(selectedReturn.id)}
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
