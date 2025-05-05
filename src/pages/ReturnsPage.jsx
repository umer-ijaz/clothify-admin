"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
  getReturnRequests,
  updateReturnRequestStatus,
  getUserDetails,
  getOrderDetails,
  getItemDetails,
} from "../firebase/returnsService"
import { formatDate } from "../utils/dateUtils" // Assuming you have this utility
import { LoadingState } from "../components/LoadingState" // Assuming you have this
import { ErrorState } from "../components/ErrorState" // Assuming you have this
import { Pagination } from "../components/Pagination" // Assuming you have this
import { ItemsPerPageSelector } from "../components/ItemPerPageSelector" // Assuming you have this
import { ReturnDetailsModal } from "../components/ReturnDetailsModal" // We'll create this next
import { ThumbsUp, ThumbsDown, Eye, MessageSquare, RefreshCw, Filter, X, CornerDownLeft } from "lucide-react"
import { Input } from "../../components/ui/input"
import { Button } from "../../components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select" // Use the shadcn/ui import path
import { Label } from "../components/ui/label" // Use the shadcn/ui import path

const STATUS_OPTIONS = ["Pending", "Approved", "Disapproved"]

function ReturnsPage() {
  const [returns, setReturns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedReturn, setSelectedReturn] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [processingReturnId, setProcessingReturnId] = useState(null) // For loading state on approve/disapprove
  const [adminMessage, setAdminMessage] = useState("") // Message for approval/disapproval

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
      setReturns(data)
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
          (req.reason && req.reason.toLowerCase().includes(searchLower))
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
    if (newStatus !== 'Approved' && newStatus !== 'Disapproved') return; // Ensure valid status

    const confirmationText = newStatus === 'Approved'
      ? "Are you sure you want to approve this return request?"
      : "Are you sure you want to disapprove this return request?";

    if (!window.confirm(confirmationText)) {
      return;
    }


    setProcessingReturnId(returnId) // Show loading indicator on the specific row/modal
    try {
      await updateReturnRequestStatus(returnId, newStatus, adminMessage)
      // Update local state
      setReturns((prev) =>
        prev.map((req) =>
          req.id === returnId ? { ...req, status: newStatus, adminMessage: adminMessage } : req
        )
      )
      // Update modal state if open
      if (selectedReturn && selectedReturn.id === returnId) {
        setSelectedReturn((prev) => ({ ...prev, status: newStatus, adminMessage: adminMessage }))
      }
      // Optionally close modal after processing
      // setIsModalOpen(false);
      // setSelectedReturn(null);
      setAdminMessage("") // Clear message input
    } catch (err) {
      console.error("Error processing return:", err)
      alert(`Failed to ${newStatus.toLowerCase()} return. Please try again.`) // Show error to user
    } finally {
      setProcessingReturnId(null) // Hide loading indicator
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
    <div className="container mx-auto py-6 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold flex items-center">
          <CornerDownLeft className="h-6 w-6 mr-3 text-orange-600" />
          Return Requests
        </h1>
        <Button variant="outline" size="sm" onClick={fetchReturns} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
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
                    <X className="h-4 w-4 mr-1"/> Clear Filters
                </Button>
             )}
          </div>
        </div>
      </div>

      {/* Returns Table */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {["Requested", "Item Name", "Qty", "Reason", "Order ID", "User ID", "Status", "Actions"].map((header) => (
                  <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedReturns.length > 0 ? (
                paginatedReturns.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {req.requestedAt ? formatDate(req.requestedAt) : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{req.itemName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.itemQuantity}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" title={req.reason}>
                      {req.reason || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono" title={req.orderId}>
                      {req.orderId.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono" title={req.userId}>
                      {req.userId.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        req.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        req.status === 'Disapproved' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800' // Pending
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(req)} title="View Details">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {req.status === 'Pending' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-green-600 border-green-300 hover:bg-green-50 hover:text-green-700"
                              onClick={() => handleProcessReturn(req.id, 'Approved')}
                              disabled={processingReturnId === req.id}
                              title="Approve"
                            >
                              {processingReturnId === req.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <ThumbsUp className="h-4 w-4" />}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700"
                              onClick={() => handleProcessReturn(req.id, 'Disapproved')}
                              disabled={processingReturnId === req.id}
                              title="Disapprove"
                            >
                               {processingReturnId === req.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <ThumbsDown className="h-4 w-4" />}
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-sm text-gray-500">
                    No return requests found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
         {/* Table Footer with Pagination Info */}
         <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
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
        />
      )}
    </div>
  )
}

export default ReturnsPage