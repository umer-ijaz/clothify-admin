"use client"

import React, { useState, useEffect } from "react"
import { 
  getReturnPolicySettings, 
  updateReturnPeriodDays
} from "../firebase/returnPolicyService"
import { 
  CornerDownLeft, 
  Save, 
  Loader2, 
  AlertCircle, 
  CheckCircle, 
  Clock
} from "lucide-react"
import { Label } from "../../components/ui/label"
import { Input } from "../../components/ui/input"
import { Button } from "../../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"

function ReturnPolicyManagement() {
  const [returnPeriodDays, setReturnPeriodDays] = useState(16)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true)
      setError("")
      try {
        const data = await getReturnPolicySettings()
        setReturnPeriodDays(data.returnPeriodDays || 16)
      } catch (err) {
        setError("Failed to load return period settings. Please try again.")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchSettings()
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    setSuccessMessage("")
    
    try {
      await updateReturnPeriodDays(returnPeriodDays)
      setSuccessMessage("Return period updated successfully!")
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      setError("Failed to update return period.")
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-10">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-3 text-lg">Loading Return Period Settings...</span>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-2xl">
      <div className="flex items-center mb-6">
        <CornerDownLeft className="h-6 w-6 mr-3 text-blue-600" />
        <h1 className="text-2xl font-bold tracking-tight">Return Period Management</h1>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-md bg-red-50 text-red-700 border border-red-200 flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" />
          {error}
        </div>
      )}
      {successMessage && (
        <div className="mb-6 p-4 rounded-md bg-green-50 text-green-700 border border-green-200 flex items-center">
          <CheckCircle className="h-5 w-5 mr-2" />
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2 text-blue-600" />
              Return Period
            </CardTitle>
            <CardDescription>
              Set the number of days customers have to return their orders
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="returnPeriodDays" className="text-base font-medium">
                Return Period (Days)
              </Label>
              <Input
                id="returnPeriodDays"
                type="number"
                min="1"
                max="365"
                value={returnPeriodDays}
                onChange={(e) => setReturnPeriodDays(e.target.value)}
                placeholder="e.g., 16"
                className="mt-2 text-lg"
                size="lg"
              />
            </div>
            
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Current setting:</strong> Customers have <strong>{returnPeriodDays} days</strong> to return their orders after delivery.
              </p>
            </div>

            <div className="flex justify-end pt-4 border-t">
              <Button type="submit" disabled={saving} size="lg">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Updating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" /> Update Return Period
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}

export default ReturnPolicyManagement
