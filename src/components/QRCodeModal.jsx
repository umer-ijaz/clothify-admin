"use client"

import React, { useEffect, useRef, useState } from "react"
import { X, Mail, Download, Printer, Copy, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import QRCode from "qrcode"

export function QRCodeModal({ 
  isOpen, 
  onClose, 
  qrData, 
  returnId, 
  returnRequest, 
  onSendEmail 
}) {
  const canvasRef = useRef(null)
  const [userEmail, setUserEmail] = useState(returnRequest?.userDetails?.email || "")
  const [emailStatus, setEmailStatus] = useState(null) // 'sending', 'sent', 'error'
  const [emailMessage, setEmailMessage] = useState("")

  useEffect(() => {
    if (isOpen && qrData && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, qrData, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
    }
  }, [isOpen, qrData])

  const handleDownloadQR = () => {
    if (canvasRef.current) {
      const link = document.createElement('a')
      link.download = `return-qr-${returnId}.png`
      link.href = canvasRef.current.toDataURL()
      link.click()
    }
  }

  const handlePrintQR = () => {
    if (canvasRef.current) {
      const printWindow = window.open('', '_blank')
      printWindow.document.write(`
        <html>
          <head>
            <title>Return QR Code - ${returnId}</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
              .header { margin-bottom: 20px; }
              .qr-container { margin: 20px 0; }
              .instructions { margin-top: 20px; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h2>Return Shipping Label</h2>
              <p><strong>Return ID:</strong> ${returnId}</p>
              <p><strong>Item:</strong> ${returnRequest.itemName}</p>
            </div>
            <div class="qr-container">
              <img src="${canvasRef.current.toDataURL()}" alt="Return QR Code" />
            </div>
            <div class="instructions">
              <p><strong>Instructions:</strong></p>
              <p>1. Print this QR code</p>
              <p>2. Attach it securely to your return package</p>
              <p>3. Drop off at designated return location</p>
            </div>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const handleCopyQR = () => {
    navigator.clipboard.writeText(qrData)
    alert("QR code data copied to clipboard!")
  }

  const handleSendEmail = async () => {
    if (!userEmail) {
      setEmailStatus('error')
      setEmailMessage('Please enter a valid email address')
      return
    }

    setEmailStatus('sending')
    setEmailMessage('Sending email...')

    try {
      await onSendEmail(
        returnId, 
        userEmail, 
        qrData, 
        returnRequest, 
        returnRequest.userDetails, 
        returnRequest.itemDetails
      )
      
      setEmailStatus('sent')
      setEmailMessage('QR code and return details sent successfully!')
      
      // Auto-clear message after 3 seconds
      setTimeout(() => {
        setEmailStatus(null)
        setEmailMessage("")
      }, 3000)
      
    } catch (error) {
      setEmailStatus('error')
      setEmailMessage('Failed to send email. Please try again.')
      console.error('Email send error:', error)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Return QR Code Generated</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 rounded-full hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              QR Code generated for return <span className="font-mono font-medium">{returnId}</span>
            </p>
            
            {/* QR Code Display */}
            <div className="flex justify-center mb-4">
              <canvas 
                ref={canvasRef} 
                className="border border-gray-200 rounded"
              />
            </div>

            {/* QR Code Actions */}
            <div className="grid grid-cols-2 gap-2 mb-6">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadQR}
                className="flex items-center"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrintQR}
                className="flex items-center"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyQR}
                className="flex items-center col-span-2"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy QR Data
              </Button>
            </div>

            {/* Email Section */}
            <div className="border-t pt-4">
              <Label htmlFor="customer-email" className="text-sm font-medium text-gray-700">
                Send QR Code & Return Details to Customer
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="customer-email"
                  type="email"
                  placeholder="customer@example.com"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="flex-1"
                  disabled={emailStatus === 'sending'}
                />
                <Button
                  onClick={handleSendEmail}
                  disabled={!userEmail || emailStatus === 'sending'}
                  size="sm"
                  className={
                    emailStatus === 'sent' ? 'bg-green-600 hover:bg-green-700' :
                    emailStatus === 'error' ? 'bg-red-600 hover:bg-red-700' :
                    ''
                  }
                >
                  {emailStatus === 'sending' ? (
                    <>
                      <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : emailStatus === 'sent' ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Sent!
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Send Email
                    </>
                  )}
                </Button>
              </div>
              
              {/* Status Message */}
              {emailMessage && (
                <div className={`mt-2 p-2 rounded text-sm flex items-center ${
                  emailStatus === 'sent' ? 'bg-green-100 text-green-700' :
                  emailStatus === 'error' ? 'bg-red-100 text-red-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {emailStatus === 'sent' && <CheckCircle className="w-4 h-4 mr-2" />}
                  {emailStatus === 'error' && <AlertCircle className="w-4 h-4 mr-2" />}
                  {emailMessage}
                </div>
              )}
              
              <p className="text-xs text-gray-500 mt-2">
                Email will include QR code, return instructions, and refund information
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end p-4 border-t bg-gray-50">
          <Button onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}