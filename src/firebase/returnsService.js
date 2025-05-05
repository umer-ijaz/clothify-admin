import { db } from "./config"
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  getDoc, // Import getDoc
} from "firebase/firestore"

const returnsCollectionRef = collection(db, "returns")

/**
 * Fetches all return requests, ordered by requested date.
 * @returns {Promise<Array<object>>} Array of return request objects with their IDs.
 */
export const getReturnRequests = async () => {
  try {
    const q = query(returnsCollectionRef, orderBy("requestedAt", "desc")) // Order by request date, newest first
    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (error) {
    console.error("Error fetching return requests:", error)
    throw new Error("Could not fetch return requests.")
  }
}

/**
 * Updates the status and adds an admin message to a return request.
 * @param {string} returnId - The ID of the return request document.
 * @param {'Approved' | 'Disapproved'} status - The new status.
 * @param {string} adminMessage - The message from the admin.
 * @returns {Promise<void>}
 */
export const updateReturnRequestStatus = async (returnId, status, adminMessage) => {
  try {
    const returnDocRef = doc(db, "returns", returnId)
    await updateDoc(returnDocRef, {
      status: status,
      adminMessage: adminMessage || "", // Add admin message
      processedAt: new Date().toISOString(), // Add timestamp for processing
    })
  } catch (error) {
    console.error(`Error updating return request ${returnId}:`, error)
    throw new Error("Could not update return request status.")
  }
}

/**
 * Fetches details for a specific user.
 * @param {string} userId - The ID of the user.
 * @returns {Promise<object|null>} User data or null if not found.
 */
export const getUserDetails = async (userId) => {
  try {
    const userDocRef = doc(db, "users", userId)
    const docSnap = await getDoc(userDocRef)
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
  } catch (error) {
    console.error(`Error fetching user details for ${userId}:`, error)
    // Don't throw, allow the page to handle missing data gracefully
    return null
  }
}

/**
 * Fetches details for a specific order.
 * Assumes orders are stored under users/{userId}/orders/{orderId}
 * @param {string} userId - The ID of the user who placed the order.
 * @param {string} orderId - The ID of the order.
 * @returns {Promise<object|null>} Order data or null if not found.
 */
export const getOrderDetails = async (userId, orderId) => {
  try {
    // Adjust path if your orders are stored differently (e.g., top-level 'orders' collection)
    const orderDocRef = doc(db, `users/${userId}/orders/${orderId}`)
    const docSnap = await getDoc(orderDocRef)
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
  } catch (error) {
    console.error(`Error fetching order details for ${orderId}:`, error)
    // Don't throw, allow the page to handle missing data gracefully
    return null
  }
}

/**
 * Fetches details for a specific product (regular or flash sale).
 * Tries 'products' collection first, then 'flashSaleItems'.
 * @param {string} itemId - The ID of the product/item.
 * @returns {Promise<object|null>} Product data or null if not found.
 */
export const getItemDetails = async (itemId) => {
  try {
    let itemDocRef = doc(db, "products", itemId)
    let docSnap = await getDoc(itemDocRef)

    if (docSnap.exists()) {
      return { id: docSnap.id, source: 'products', ...docSnap.data() }
    } else {
      // Try flashSaleItems collection
      itemDocRef = doc(db, "flashSaleItems", itemId)
      docSnap = await getDoc(itemDocRef)
      if (docSnap.exists()) {
        return { id: docSnap.id, source: 'flashSaleItems', ...docSnap.data() }
      }
    }
    console.warn(`Item details not found for ID ${itemId} in products or flashSaleItems.`)
    return null // Item not found in either collection
  } catch (error) {
    console.error(`Error fetching item details for ${itemId}:`, error)
    return null
  }
}