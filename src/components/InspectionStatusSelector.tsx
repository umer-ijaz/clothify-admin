import React, { useState } from "react"
import { Button } from "../../components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Label } from "../../components/ui/label"
import { Textarea } from "../../components/ui/textarea"
import { AlertTriangle, CheckCircle, Package, DollarSign } from "lucide-react"

const INSPECTION_STATUSES = [
  { value: "Reviewing your Product", label: "Reviewing your Product", icon: Package },
  { value: "Doing Inspections", label: "Doing Inspections", icon: AlertTriangle },
  { value: "Inspection Done", label: "Inspection Done", icon: CheckCircle },
  { value: "Return Approved", label: "Return Approved", icon: CheckCircle },
  { value: "You will receive your payment shortly", label: "You will receive your payment shortly", icon: DollarSign },
  { value: "Payment Sent", label: "Payment Sent", icon: DollarSign }
]

interface InspectionStatusSelectorProps {
  currentStatus: string
  onStatusUpdate: (status: string, note: string) => Promise<void>
  onReject: () => void
  isProcessing: boolean
  disabled?: boolean
}

export function InspectionStatusSelector({
  currentStatus,
  onStatusUpdate,
  onReject,
  isProcessing,
  disabled = false
}: InspectionStatusSelectorProps) {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus || "Reviewing your Product")
  const [adminNote, setAdminNote] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusUpdate = async () => {
    if (selectedStatus === currentStatus && !adminNote.trim()) {
      alert("Please select a different status or add a note.")
      return
    }

    setIsUpdating(true)
    try {
      console.log("Updating status to:", selectedStatus, "with note:", adminNote)
      await onStatusUpdate(selectedStatus, adminNote)
      setAdminNote("")
      alert("Status updated successfully!")
    } catch (error) {
      console.error("Error updating inspection status:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to update status. Please try again."
      alert(`Error: ${errorMessage}`)
    } finally {
      setIsUpdating(false)
    }
  }

  const getCurrentStatusIcon = () => {
    const status = INSPECTION_STATUSES.find(s => s.value === currentStatus)
    if (status) {
      const IconComponent = status.icon
      return <IconComponent className="w-4 h-4" />
    }
    return <Package className="w-4 h-4" />
  }

  return (
    <div className="space-y-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
      <div className="flex items-center gap-2">
        {getCurrentStatusIcon()}
        <span className="text-sm font-medium text-gray-700">Current Status:</span>
        <span className="text-sm text-blue-600 font-medium">{currentStatus}</span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <Label htmlFor="inspection-status" className="text-sm font-medium text-gray-700">
            Update Status
          </Label>
          <Select value={selectedStatus} onValueChange={setSelectedStatus} disabled={disabled || isUpdating}>
            <SelectTrigger id="inspection-status" className="mt-1">
              <SelectValue placeholder="Select inspection status" />
            </SelectTrigger>
            <SelectContent>
              {INSPECTION_STATUSES.map((status) => {
                const IconComponent = status.icon
                return (
                  <SelectItem key={status.value} value={status.value}>
                    <div className="flex items-center gap-2">
                      <IconComponent className="w-4 h-4" />
                      {status.label}
                    </div>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="admin-note" className="text-sm font-medium text-gray-700">
            Admin Note (Optional)
          </Label>
          <Textarea
            id="admin-note"
            placeholder="Add internal note about this status update..."
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            rows={2}
            className="mt-1"
            disabled={disabled || isUpdating}
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleStatusUpdate}
            disabled={disabled || isUpdating || isProcessing}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isUpdating ? "Updating..." : "Update Status"}
          </Button>
          
          <Button
            variant="outline"
            onClick={onReject}
            disabled={disabled || isUpdating || isProcessing}
            size="sm"
            className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700"
          >
            Reject Return
          </Button>
        </div>
      </div>
    </div>
  )
}
