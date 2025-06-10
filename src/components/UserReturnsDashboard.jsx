"use client"

import React, { useState } from 'react'
import { useUserReturns } from '../hooks/useUserReturns'
import { formatDate } from '../utils/dateUtils'
import { 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  QrCode, 
  Eye,
  Download,
  RefreshCw,
  AlertCircle 
} from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'

export function UserReturnsDashboard({ userId }) {
  const { returns, loading, error, refreshReturns } = useUserReturns(userId)
  const [selectedReturn, setSelectedReturn] = useState(null)

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending':
        return <Clock className="w-4 h-4 text-yellow-500" />
      case 'Approved':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'Received':
        return <Package className="w-4 h-4 text-blue-500" />
      case 'Disapproved':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'Approved':
        return 'bg-green-100 text-green-800'
      case 'Received':
        return 'bg-blue-100 text-blue-800'
      case 'Disapproved':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const downloadQRCode = (returnData) => {
    // Create a simple QR code download (you can enhance this)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    canvas.width = 200
    canvas.height = 200
    
    // Simple QR placeholder - integrate with QR library
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, 200, 200)
    ctx.fillStyle = '#FFF'
    ctx.font = '12px Arial'
    ctx.fillText(returnData.qrCode, 10, 100)
    
    const link = document.createElement('a')
    link.download = `return-${returnData.id}-qr.png`
    link.href = canvas.toDataURL()
    link.click()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin mr-2" />
        <span>Loading your returns...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Error Loading Returns</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button onClick={refreshReturns}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">My Returns</h2>
        <Button onClick={refreshReturns} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {returns.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Return Requests</h3>
            <p className="text-gray-600">You haven't submitted any return requests yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {returns.map((returnItem) => (
            <Card key={returnItem.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    {getStatusIcon(returnItem.status)}
                    <span className="ml-2">Return #{returnItem.id.slice(-8)}</span>
                  </CardTitle>
                  <Badge className={getStatusColor(returnItem.status)}>
                    {returnItem.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Item</p>
                    <p className="font-medium">{returnItem.itemName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Quantity</p>
                    <p className="font-medium">{returnItem.itemQuantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Reason</p>
                    <p className="font-medium">{returnItem.reason || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Requested</p>
                    <p className="font-medium">{formatDate(returnItem.requestedAt)}</p>
                  </div>
                </div>

                {/* QR Code Section */}
                {returnItem.status === 'Approved' && returnItem.qrCode && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-green-800 flex items-center">
                          <QrCode className="w-4 h-4 mr-2" />
                          Return Approved - QR Code Ready
                        </h4>
                        <p className="text-sm text-green-700 mt-1">
                          Use this QR code for return shipping
                        </p>
                      </div>
                      <Button
                        onClick={() => downloadQRCode(returnItem)}
                        size="sm"
                        variant="outline"
                        className="text-green-700 border-green-300"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download QR
                      </Button>
                    </div>
                  </div>
                )}

                {/* Refund Information */}
                {returnItem.status === 'Received' && returnItem.refundAmount && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-blue-800">Return Completed</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Refund of ${returnItem.refundAmount.toFixed(2)} has been processed
                    </p>
                    {returnItem.receivedAt && (
                      <p className="text-xs text-blue-600 mt-1">
                        Processed on {formatDate(returnItem.receivedAt)}
                      </p>
                    )}
                  </div>
                )}

                {/* Admin Message */}
                {returnItem.adminMessage && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">Admin Message:</p>
                    <p className="text-sm text-gray-600">{returnItem.adminMessage}</p>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button
                    onClick={() => setSelectedReturn(returnItem)}
                    variant="outline"
                    size="sm"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Return Details Modal - You can create this component */}
      {selectedReturn && (
        <ReturnDetailsModal
          returnData={selectedReturn}
          isOpen={!!selectedReturn}
          onClose={() => setSelectedReturn(null)}
          showUserView={true}
        />
      )}
    </div>
  )
}