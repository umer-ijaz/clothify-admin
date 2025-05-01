import { db } from "./config"
import { doc, getDoc, setDoc } from "firebase/firestore"
// Default footer data
const defaultFooterData = {
  email: "info@danilsbelive.net",
  phone: "+92 (300) 7101235",
  address: "30 Brooklyn Golden Street",
}

// Collection name
const FOOTER_COLLECTION = "footerInfo"
const FOOTER_DOC_ID = "contact"

/**
 * Get the footer information from Firestore
 */
export const getFooterInfo = async () => {
  try {
    const footerRef = doc(db, FOOTER_COLLECTION, FOOTER_DOC_ID)
    const footerSnap = await getDoc(footerRef)

    if (footerSnap.exists()) {
      return footerSnap.data()
    } else {
      // If no document exists, create one with default values
      await setDoc(footerRef, defaultFooterData)
      return defaultFooterData
    }
  } catch (error) {
    console.error("Error getting footer info:", error)
    throw error
  }
}

/**
 * Save footer information to Firestore
 */
export const saveFooterInfo = async (footerData) => {
  try {
    const footerRef = doc(db, FOOTER_COLLECTION, FOOTER_DOC_ID)
    await setDoc(footerRef, footerData)
  } catch (error) {
    console.error("Error saving footer info:", error)
    throw error
  }
}

/**
 * Update footer information in Firestore
 */
export const updateFooterInfo = async (footerData) => {
  try {
    const footerRef = doc(db, FOOTER_COLLECTION, FOOTER_DOC_ID)
    const currentData = await getFooterInfo()

    await setDoc(footerRef, {
      ...currentData,
      ...footerData,
    })
  } catch (error) {
    console.error("Error updating footer info:", error)
    throw error
  }
}
