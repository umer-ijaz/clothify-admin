import { useState, useEffect } from "react"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { ImageIcon, Save, Loader2, AlertCircle, Edit, Check } from "lucide-react"
import { getCarouselTitle, saveCarouselTitle, updateCarouselTitle } from "../firebase/carouselService"

export default function CarouselTitle() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [existingTitle, setExistingTitle] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  // Fetch existing carousel title
  useEffect(() => {
    const fetchCarouselTitle = async () => {
      try {
        setLoading(true)
        const titleData = await getCarouselTitle()
        if (titleData) {
          setExistingTitle(titleData)
          setTitle(titleData.title)
          setSubtitle(titleData.subtitle)
        }
      } catch (error) {
        console.error("Error fetching carousel title:", error)
        setErrorMessage("Failed to load carousel title. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    fetchCarouselTitle()
  }, [])

  // Clear messages after 5 seconds
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null)
        setErrorMessage(null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [successMessage, errorMessage])

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setErrorMessage(null)

    try {
      if (!title.trim()) {
        setErrorMessage("Please enter a title.")
        setSaving(false)
        return
      }

      if (existingTitle) {
        // Update existing title
        await updateCarouselTitle(existingTitle.id, title, subtitle)
        setExistingTitle({ ...existingTitle, title, subtitle })
        setSuccessMessage("Carousel title and subtitle updated successfully!")
      } else {
        // Add new title
        const newTitleData = await saveCarouselTitle(title, subtitle)
        setExistingTitle(newTitleData)
        setSuccessMessage("Carousel title and subtitle added successfully!")
      }
      setEditing(false)
    } catch (error) {
      console.error("Error saving carousel title:", error)
      setErrorMessage("Failed to save carousel title. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  // Start editing
  const handleEdit = () => {
    setEditing(true)
  }

  // Cancel editing
  const handleCancel = () => {
    if (existingTitle) {
      setTitle(existingTitle.title)
      setSubtitle(existingTitle.subtitle)
    } else {
      setTitle("")
      setSubtitle("")
    }
    setEditing(false)
  }

  if (loading) {
      return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-medium">Loading title...</div>
      </div>
    );
  }

  return (
    <div className="container py-6 mx-auto">

      {successMessage && (
        <div className="p-4 mb-6 border-l-4 border-green-500 rounded-md bg-green-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <Check className="w-5 h-5 text-green-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 mb-6 border-l-4 border-red-500 rounded-md bg-red-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      <div className="p-6 bg-white rounded-lg shadow-md">
        <div className="flex items-center mb-4">
          <ImageIcon className="w-5 h-5 mr-2 text-blue-600" />
          <h2 className="text-lg font-medium">
            {existingTitle ? "Edit Carousel Information" : "Add Carousel Information"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {!editing && existingTitle ? (
              <div className="p-4 rounded-lg bg-gray-50">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="mb-4">
                      <Label className="block mb-1 text-sm font-medium text-gray-700">Current Title</Label>
                      <p className="text-lg font-medium text-gray-900">{existingTitle.title}</p>
                    </div>
                    <div>
                      <Label className="block mb-1 text-sm font-medium text-gray-700">Current Subtitle</Label>
                      <p className="text-gray-700 text-md">{existingTitle.subtitle || "No subtitle set"}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={handleEdit}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <Label htmlFor="carouselTitle" className="block mb-1 text-sm font-medium text-gray-700">
                    Carousel Title*
                  </Label>
                  <Input
                    id="carouselTitle"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter carousel title"
                    required
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    This title will be displayed at the top of your carousel section.
                  </p>
                </div>

                <div>
                  <Label htmlFor="carouselSubtitle" className="block mb-1 text-sm font-medium text-gray-700">
                    Carousel Subtitle
                  </Label>
                  <Input
                    id="carouselSubtitle"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Enter carousel subtitle (optional)"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    This subtitle will be displayed below the title. Leave empty if not needed.
                  </p>
                </div>
              </>
            )}
          </div>

          {(editing || !existingTitle) && (
            <div className="flex justify-end pt-4 space-x-3 border-t border-gray-200">
              {editing && (
                <Button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                disabled={saving}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" /> {existingTitle ? "Update" : "Save"}
                  </>
                )}
              </Button>
            </div>
          )}
        </form>
      </div>

      <div className="p-6 mt-6 bg-white rounded-lg shadow-md">
        <h3 className="mb-4 text-lg font-medium">About Carousel Information</h3>
        <div className="p-4 text-blue-800 rounded-lg bg-blue-50">
          <p className="mb-2">
            <strong>What are the Carousel Title and Subtitle?</strong>
          </p>
          <p className="mb-2 text-sm">
            The carousel title is displayed at the top of your carousel section on your website. It helps visitors
            understand what the carousel is showcasing.
          </p>
          <p className="text-sm">
            The subtitle provides additional context or information below the main title. It's optional and can be left
            empty if not needed.
          </p>
        </div>

        <div className="p-4 mt-4 border border-gray-200 rounded-lg bg-gray-50">
          <h4 className="mb-2 font-medium text-md">Preview</h4>
          <div className="p-4 text-center bg-white border border-gray-300 rounded">
            <p className="text-xl font-bold text-gray-800">{title || "Your Title Here"}</p>
            {subtitle && <p className="mt-1 text-gray-600 text-md">{subtitle}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
