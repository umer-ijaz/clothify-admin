import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore"
import { db } from "./config"

const RETURN_POLICY_DOC_ID = "returnPolicy"
const returnPolicyRef = doc(db, "settings", RETURN_POLICY_DOC_ID)

// Also support the legacy returnPolicy collection for backwards compatibility
const legacyReturnPolicyRef = doc(db, "returnPolicy", RETURN_POLICY_DOC_ID)

/**
 * Fetches the return policy settings.
 * Creates default settings if the document doesn't exist.
 * @returns {Promise<object>} The return policy data.
 */
export const getReturnPolicySettings = async () => {
  try {
    // First try the new settings location
    const docSnap = await getDoc(returnPolicyRef)
    if (docSnap.exists()) {
      return docSnap.data()
    }
    
    // Fallback to legacy location for backwards compatibility
    const legacyDocSnap = await getDoc(legacyReturnPolicyRef)
    if (legacyDocSnap.exists()) {
      const legacyData = legacyDocSnap.data()
      // Migrate to new location
      const migratedData = {
        returnPeriodDays: legacyData.returnPeriodDays || 16,
        returnPolicy: legacyData.returnPolicy || "",
        enabled: true,
        exchangePolicy: "Exchange is available within the return period for items in original condition.",
        returnConditions: [
          "Items must be in original condition",
          "Original packaging required",
          "Tags must be attached",
          "No signs of wear or damage"
        ],
        refundPolicy: "Refunds will be processed within 5-7 business days after item inspection.",
        returnInstructions: "Contact our customer service to initiate a return request. We'll provide you with return shipping instructions.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      await setDoc(returnPolicyRef, migratedData)
      return migratedData
    }
    
    // Document doesn't exist, create default settings
    console.log("No return policy settings found, creating defaults.")
    const defaultSettings = {
      returnPeriodDays: 16,
      returnPolicy: "You can return your order within the specified period for a full refund.",
      enabled: true,
      exchangePolicy: "Exchange is available within the return period for items in original condition.",
      returnConditions: [
        "Items must be in original condition",
        "Original packaging required",
        "Tags must be attached",
        "No signs of wear or damage"
      ],
      refundPolicy: "Refunds will be processed within 5-7 business days after item inspection.",
      returnInstructions: "Contact our customer service to initiate a return request. We'll provide you with return shipping instructions.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    await setDoc(returnPolicyRef, defaultSettings)
    // Also save to legacy location for backwards compatibility
    await setDoc(legacyReturnPolicyRef, {
      returnPeriodDays: defaultSettings.returnPeriodDays,
      returnPolicy: defaultSettings.returnPolicy
    })
    return defaultSettings
  } catch (error) {
    console.error("Error fetching return policy settings:", error)
    throw new Error("Could not fetch return policy settings.")
  }
}

/**
 * Updates the return policy settings.
 * @param {object} settingsData - The new return policy settings data.
 * @returns {Promise<void>}
 */
export const updateReturnPolicySettings = async (settingsData) => {
  try {
    const updateData = {
      ...settingsData,
      updatedAt: new Date().toISOString()
    }
    
    // Try to update the main document, if it doesn't exist, create it
    try {
      await updateDoc(returnPolicyRef, updateData)
    } catch (updateError) {
      // If update fails (document doesn't exist), create it instead
      console.log("Main document doesn't exist, creating it...")
      await setDoc(returnPolicyRef, updateData)
    }
    
    // Also update legacy location for backwards compatibility using setDoc with merge
    await setDoc(legacyReturnPolicyRef, {
      returnPeriodDays: updateData.returnPeriodDays,
      returnPolicy: updateData.returnPolicy
    }, { merge: true })
  } catch (error) {
    console.error("Error updating return policy settings:", error)
    throw new Error("Could not update return policy settings.")
  }
}

/**
 * Updates just the return period days.
 * @param {number} days - Number of days for return period.
 * @returns {Promise<void>}
 */
export const updateReturnPeriodDays = async (days) => {
  try {
    const updateData = {
      returnPeriodDays: Number(days),
      updatedAt: new Date().toISOString()
    }
    
    // Try to update the main document, if it doesn't exist, create it
    try {
      await updateDoc(returnPolicyRef, updateData)
    } catch (updateError) {
      // If update fails (document doesn't exist), create it instead
      console.log("Main document doesn't exist, creating it...")
      await setDoc(returnPolicyRef, updateData)
    }
    
    // Also update legacy location using setDoc with merge
    await setDoc(legacyReturnPolicyRef, {
      returnPeriodDays: Number(days)
    }, { merge: true })
  } catch (error) {
    console.error("Error updating return period days:", error)
    throw new Error("Could not update return period days.")
  }
}

/**
 * Updates just the return policy text.
 * @param {string} policy - Return policy text.
 * @returns {Promise<void>}
 */
export const updateReturnPolicyText = async (policy) => {
  try {
    const updateData = {
      returnPolicy: policy,
      updatedAt: new Date().toISOString()
    }
    
    // Try to update the main document, if it doesn't exist, create it
    try {
      await updateDoc(returnPolicyRef, updateData)
    } catch (updateError) {
      // If update fails (document doesn't exist), create it instead
      console.log("Main document doesn't exist, creating it...")
      await setDoc(returnPolicyRef, updateData)
    }
    
    // Also update legacy location using setDoc with merge
    await setDoc(legacyReturnPolicyRef, {
      returnPolicy: policy
    }, { merge: true })
  } catch (error) {
    console.error("Error updating return policy text:", error)
    throw new Error("Could not update return policy text.")
  }
}

/**
 * Gets return policy for public/customer use (simplified)
 * @returns {Promise<object>} Public return policy data
 */
export const getPublicReturnPolicy = async () => {
  try {
    const settings = await getReturnPolicySettings()
    return {
      returnPeriodDays: settings.returnPeriodDays,
      returnPolicy: settings.returnPolicy,
      exchangePolicy: settings.exchangePolicy,
      returnConditions: settings.returnConditions,
      refundPolicy: settings.refundPolicy,
      returnInstructions: settings.returnInstructions,
      enabled: settings.enabled
    }
  } catch (error) {
    console.error("Error fetching public return policy:", error)
    throw new Error("Could not fetch return policy.")
  }
}
