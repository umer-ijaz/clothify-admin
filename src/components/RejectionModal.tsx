import React, { useState } from "react"
import { Button } from "../../components/ui/button"
import { Textarea } from "../../components/ui/textarea"
import { Label } from "../../components/ui/label"
import { AlertCircle, X } from "lucide-react"

interface RejectionModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (reason: string) => Promise<void>
  title: string
  subtitle?: string
  isProcessing?: boolean
}

export function RejectionModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  subtitle,
  isProcessing = false
}: RejectionModalProps) {
  const [rejectionReason, setRejectionReason] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!rejectionReason.trim()) {
      alert("Please provide a reason for rejection.")
      return
    }

    setIsSubmitting(true)
    try {
      await onConfirm(rejectionReason)
      setRejectionReason("")
      onClose()
    } catch (error) {
      console.error("Error processing rejection:", error)
      alert("Failed to process rejection. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setRejectionReason("")
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">
          {subtitle && (
            <p className="text-sm text-gray-600 mb-4">{subtitle}</p>
          )}
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejection-reason" className="text-sm font-medium text-gray-700">
                Reason for Rejection *
              </Label>
              <Textarea
                id="rejection-reason"
                placeholder="Please provide a detailed reason for rejection that will be sent to the customer..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                className="mt-1"
                disabled={isSubmitting}
              />
              <p className="text-xs text-gray-500 mt-1">
                This message will be visible to the customer.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={isSubmitting || !rejectionReason.trim()}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isSubmitting ? "Processing..." : "Confirm Rejection"}
          </Button>
        </div>
      </div>
    </div>
  )
}
