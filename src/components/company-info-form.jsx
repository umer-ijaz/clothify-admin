"use client"

import { useState, useEffect } from "react"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { db } from "../firebase/config"

export default function CompanyInfoForm() {
  const [companyData, setCompanyData] = useState({
    brandName: "",
    companyType: "",
    address: "",
    phone: "",
    email: "",
    vatId: "",
    liabilityContent: "",
  })
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  const companyDocRef = doc(db, "company_info", "impression")

  useEffect(() => {
    const fetchData = async () => {
      try {
        const docSnap = await getDoc(companyDocRef)
        if (docSnap.exists()) {
          setCompanyData(docSnap.data())
        } else {
          setCompanyData({
            brandName: "Daniel’s Believe",
            companyType: "Einzelunternehmen ohne eintragen",
            address: "Richthofen Str 39, 24159 Kiel",
            phone: "+49 015 223815822",
            email: "Info@danielsbelieve.de",
            vatId: "DE359605885",
            liabilityContent:
              "Die Inhalte unserer Seiten wurden mit größter Sorgfalt erstellt. ...",
          })
        }
      } catch (err) {
        console.error("Error fetching document:", err)
        setError("Failed to load company data. Please check your Firebase configuration and network connection.")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleChange = (e) => {
    const { id, value } = e.target
    setCompanyData((prevData) => ({
      ...prevData,
      [id]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccessMessage(null)
    try {
      await setDoc(companyDocRef, companyData, { merge: true })
      setSuccessMessage("Company data saved successfully!")
      setIsEditing(false)
    } catch (err) {
      console.error("Error saving document:", err)
      setError("Failed to save company data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Loading company data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl p-6 mx-auto text-red-700 bg-red-100 rounded-md">
        <h2 className="mb-2 text-xl font-bold">Error</h2>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl p-6 mx-auto bg-white border rounded-lg shadow">
      <h2 className="mb-2 text-2xl font-semibold">Company Information</h2>
      <p className="mb-4 text-gray-600">
        {isEditing ? "Edit your company details and legal information." : "View your company details and legal information."}
      </p>

      {successMessage && <p className="mb-4 text-green-600">{successMessage}</p>}

      <form onSubmit={handleSubmit} className="w-full space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            
          <div>
            <label htmlFor="brandName" className="block font-medium">Brand Name</label>
            <input
              id="brandName"
              value={companyData.brandName}
              onChange={handleChange}
              readOnly={!isEditing}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label htmlFor="companyType" className="block font-medium">Company Type</label>
            <input
              id="companyType"
              value={companyData.companyType}
              onChange={handleChange}
              readOnly={!isEditing}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
        </div>

        <div>
          <label htmlFor="address" className="block font-medium">Address</label>
          <input
            id="address"
            value={companyData.address}
            onChange={handleChange}
            readOnly={!isEditing}
            required
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="phone" className="block font-medium">Phone</label>
            <input
              id="phone"
              type="tel"
              value={companyData.phone}
              onChange={handleChange}
              readOnly={!isEditing}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label htmlFor="email" className="block font-medium">Email</label>
            <input
              id="email"
              type="email"
              value={companyData.email}
              onChange={handleChange}
              readOnly={!isEditing}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
        </div>

        <div>
          <label htmlFor="vatId" className="block font-medium">VAT ID (Ust.Nr.)</label>
          <input
            id="vatId"
            value={companyData.vatId}
            onChange={handleChange}
            readOnly={!isEditing}
            required
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div>
          <label htmlFor="liabilityContent" className="block font-medium">
            Liability for Content (Haftung für Inhalte)
          </label>
          <textarea
            id="liabilityContent"
            value={companyData.liabilityContent}
            onChange={handleChange}
            readOnly={!isEditing}
            rows={10}
            required
            className="w-full px-3 py-2 border rounded white-space: pre-wrap"
          />
        </div>

        {isEditing && (
          <button
            type="submit"
            className="w-full px-4 py-2 text-white transition bg-blue-600 rounded hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        )}
      </form>

      <div className="flex justify-end gap-2 mt-4">
        {!isEditing && (
          <button
            className="px-4 py-2 text-white bg-gray-800 rounded hover:bg-gray-900"
            onClick={() => setIsEditing(true)}
          >
            Edit Information
          </button>
        )}
        {isEditing && (
          <button
            className="px-4 py-2 text-gray-700 border border-gray-500 rounded hover:bg-gray-100"
            onClick={() => {
              setIsEditing(false)
              setSuccessMessage(null)
              setError(null)
            }}
            disabled={loading}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
