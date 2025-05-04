"use client"

import React, { useState, useEffect } from "react"
import { getDeliveryWarrantySettings, updateDeliveryWarrantySettings } from "../firebase/settingsService"
import { Truck, Box, MapPin, ShieldCheck, Save, Loader2, AlertCircle, CheckCircle, ToggleRight, ToggleLeft } from "lucide-react" // Added Toggle icons
import { Switch } from "@radix-ui/react-switch"
import { Label } from "../../components/ui/label"
import { Input } from "../../components/ui/input"
import { Textarea } from "../../components/ui/textarea"
import { Button } from "../../components/ui/button"

function DeliveryWarrantySettings() {
  const [settings, setSettings] = useState({
    standardDelivery: { enabled: true, guarantee: "" },
    freeDelivery: { enabled: true, threshold: 0, description: "" },
    personalPickup: { enabled: true, description: "" },
    warranty: { enabled: true, period: "" },
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true)
      setError("")
      try {
        const data = await getDeliveryWarrantySettings()
        setSettings({
          standardDelivery: data.standardDelivery || { enabled: true, guarantee: "" },
          freeDelivery: data.freeDelivery || { enabled: true, threshold: 0, description: "" },
          personalPickup: data.personalPickup || { enabled: true, description: "" },
          warranty: data.warranty || { enabled: true, period: "" },
        })
      } catch (err) {
        setError("Failed to load settings. Please try again.")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchSettings()
  }, [])

  const handleInputChange = (section, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }))
  }

  const handleSwitchChange = (section, checked) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        enabled: checked,
      },
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    setSuccessMessage("")
    try {
      const dataToSave = {
        ...settings,
        freeDelivery: {
          ...settings.freeDelivery,
          threshold: Number(settings.freeDelivery.threshold) || 0,
        },
      }
      await updateDeliveryWarrantySettings(dataToSave)
      setSuccessMessage("Settings updated successfully!")
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      setError("Failed to save settings. Please try again.")
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-10">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-3 text-lg">Loading Settings...</span>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <h1 className="text-2xl font-bold mb-6 flex items-center">
        <Truck className="h-6 w-6 mr-3 text-blue-600" />
        Delivery & Warranty Settings
      </h1>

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

      <form onSubmit={handleSave} className="space-y-8">
        {/* Standard Delivery */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium flex items-center">
              <Box className="h-5 w-5 mr-2 text-blue-600" />
              Standard Delivery
            </h2>
            <div className="flex items-center space-x-2">
              <Switch
                id="standardDeliveryEnabled"
                checked={settings.standardDelivery.enabled}
                onCheckedChange={(checked) => handleSwitchChange("standardDelivery", checked)}
              />
              {/* Replace Label text with icons */}
              <Label htmlFor="standardDeliveryEnabled" className="cursor-pointer">
                {settings.standardDelivery.enabled ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6 text-gray-400" />
                )}
              </Label>
            </div>
          </div>
          {settings.standardDelivery.enabled && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="standardDeliveryGuarantee">Guarantee Text</Label>
                <Input
                  id="standardDeliveryGuarantee"
                  value={settings.standardDelivery.guarantee}
                  onChange={(e) => handleInputChange("standardDelivery", "guarantee", e.target.value)}
                  placeholder="e.g., Guaranteed 1 to 2 days order ship"
                  className="mt-1"
                />
              </div>
            </div>
          )}
        </div>

        {/* Free Delivery */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium flex items-center">
              <Truck className="h-5 w-5 mr-2 text-green-600" />
              Free Delivery
            </h2>
            <div className="flex items-center space-x-2">
              <Switch
                id="freeDeliveryEnabled"
                checked={settings.freeDelivery.enabled}
                onCheckedChange={(checked) => handleSwitchChange("freeDelivery", checked)}
              />
              {/* Replace Label text with icons */}
              <Label htmlFor="freeDeliveryEnabled" className="cursor-pointer">
                {settings.freeDelivery.enabled ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6 text-gray-400" />
                )}
              </Label>
            </div>
          </div>
          {settings.freeDelivery.enabled && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="freeDeliveryThreshold">Minimum Order Amount ($)</Label>
                <Input
                  id="freeDeliveryThreshold"
                  type="number"
                  min="0"
                  step="0.01"
                  value={settings.freeDelivery.threshold}
                  onChange={(e) => handleInputChange("freeDelivery", "threshold", e.target.value)}
                  placeholder="e.g., 200"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="freeDeliveryDescription">Description Text (before amount)</Label>
                <Input
                  id="freeDeliveryDescription"
                  value={settings.freeDelivery.description}
                  onChange={(e) => handleInputChange("freeDelivery", "description", e.target.value)}
                  placeholder="e.g., You're Order Place Above $"
                  className="mt-1"
                />
                 <p className="text-xs text-gray-500 mt-1">The threshold amount will be appended automatically.</p>
              </div>
            </div>
          )}
        </div>

        {/* Personal Pickup */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium flex items-center">
              <MapPin className="h-5 w-5 mr-2 text-purple-600" />
              Personal Pickup
            </h2>
            <div className="flex items-center space-x-2">
              <Switch
                id="personalPickupEnabled"
                checked={settings.personalPickup.enabled}
                onCheckedChange={(checked) => handleSwitchChange("personalPickup", checked)}
              />
              {/* Replace Label text with icons */}
              <Label htmlFor="personalPickupEnabled" className="cursor-pointer">
                {settings.personalPickup.enabled ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6 text-gray-400" />
                )}
              </Label>
            </div>
          </div>
          {settings.personalPickup.enabled && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="personalPickupDescription">Description Text</Label>
                <Textarea
                  id="personalPickupDescription"
                  value={settings.personalPickup.description}
                  onChange={(e) => handleInputChange("personalPickup", "description", e.target.value)}
                  placeholder="e.g., You can conveniently pick up your order from our office."
                  className="mt-1 white-space: pre-wrap"
                  rows={3}
                />
              </div>
            </div>
          )}
        </div>

        {/* Warranty */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium flex items-center">
              <ShieldCheck className="h-5 w-5 mr-2 text-orange-600" />
              Warranty
            </h2>
            <div className="flex items-center space-x-2">
              <Switch
                id="warrantyEnabled"
                checked={settings.warranty.enabled}
                onCheckedChange={(checked) => handleSwitchChange("warranty", checked)}
              />
              {/* Replace Label text with icons */}
              <Label htmlFor="warrantyEnabled" className="cursor-pointer">
                {settings.warranty.enabled ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6 text-gray-400" />
                )}
              </Label>
            </div>
          </div>
          {settings.warranty.enabled && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="warrantyPeriod">Warranty/Return Period Text</Label>
                <Input
                  id="warrantyPeriod"
                  value={settings.warranty.period}
                  onChange={(e) => handleInputChange("warranty", "period", e.target.value)}
                  placeholder="e.g., 15 Days Delivery Returns"
                  className="mt-1"
                />
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4 border-t">
          <Button type="submit" disabled={saving || loading}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" /> Save Settings
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default DeliveryWarrantySettings