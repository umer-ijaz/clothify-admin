import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore"
import { db } from "./config" // Assuming your Firebase config is exported from here

const SETTINGS_DOC_ID = "deliveryWarranty"
const settingsRef = doc(db, "settings", SETTINGS_DOC_ID)

/**
 * Fetches the delivery and warranty settings.
 * Creates default settings if the document doesn't exist.
 * @returns {Promise<object>} The settings data.
 */
export const getDeliveryWarrantySettings = async () => {
  try {
    const docSnap = await getDoc(settingsRef)
    if (docSnap.exists()) {
      return docSnap.data()
    } else {
      // Document doesn't exist, create default settings
      console.log("No delivery/warranty settings found, creating defaults.")
      const defaultSettings = {
        standardDelivery: {
          enabled: true,
          guarantee: "Guaranteed 1 to 2 days order ship",
        },
        freeDelivery: {
          enabled: true,
          threshold: 200,
          description: "You're Order Place Above $", // Threshold will be appended
        },
        personalPickup: {
          enabled: true,
          description: "You can conveniently pick up your order from our office.",
        },
        warranty: {
          enabled: true,
          period: "15 Days Delivery Returns",
        },
        // Seller ratings are likely calculated elsewhere, not stored here directly
      }
      await setDoc(settingsRef, defaultSettings)
      return defaultSettings
    }
  } catch (error) {
    console.error("Error fetching delivery/warranty settings:", error)
    throw new Error("Could not fetch settings.")
  }
}

/**
 * Updates the delivery and warranty settings.
 * @param {object} settingsData - The new settings data object.
 * @returns {Promise<void>}
 */
export const updateDeliveryWarrantySettings = async (settingsData) => {
  try {
    await updateDoc(settingsRef, settingsData)
  } catch (error) {
    console.error("Error updating delivery/warranty settings:", error)
    throw new Error("Could not update settings.")
  }
}