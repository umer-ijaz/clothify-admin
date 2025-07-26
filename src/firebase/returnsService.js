import { db } from "./config"
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  getDoc,
  addDoc,
  where,
  serverTimestamp,
} from "firebase/firestore"

const returnsCollectionRef = collection(db, "returns")

/**
 * Creates a new return request
 * @param {Object} returnData - The return request data
 * @returns {Promise<string>} The created return request ID
 */
export const createReturnRequest = async (returnData) => {
  try {
    const returnRequest = {
      ...returnData,
      status: "Pending",
      requestedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
    
    const docRef = await addDoc(returnsCollectionRef, returnRequest)
    return docRef.id
  } catch (error) {
    console.error("Error creating return request:", error)
    throw new Error("Could not create return request.")
  }
}

/**
 * Gets all return requests (Admin view)
 * @returns {Promise<Array>} Array of return requests
 */
export const getReturnRequests = async () => {
  try {
    const q = query(returnsCollectionRef, orderBy("requestedAt", "desc"))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      requestedAt: doc.data().requestedAt?.toDate?.()?.toISOString() || doc.data().requestedAt,
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || doc.data().updatedAt,
      processedAt: doc.data().processedAt?.toDate?.()?.toISOString() || doc.data().processedAt,
      qrGeneratedAt: doc.data().qrGeneratedAt?.toDate?.()?.toISOString() || doc.data().qrGeneratedAt,
      receivedAt: doc.data().receivedAt?.toDate?.()?.toISOString() || doc.data().receivedAt,
    }))
  } catch (error) {
    console.error("Error fetching return requests:", error)
    throw new Error("Could not fetch return requests.")
  }
}

/**
 * Gets return requests for a specific user (User Dashboard view)
 * @param {string} userId - The user ID
 * @returns {Promise<Array>} Array of user's return requests
 */
export const getUserReturnRequests = async (userId) => {
  try {
    const q = query(
      returnsCollectionRef, 
      where("userId", "==", userId),
      orderBy("requestedAt", "desc")
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      requestedAt: doc.data().requestedAt?.toDate?.()?.toISOString() || doc.data().requestedAt,
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || doc.data().createdAt,
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || doc.data().updatedAt,
      processedAt: doc.data().processedAt?.toDate?.()?.toISOString() || doc.data().processedAt,
      qrGeneratedAt: doc.data().qrGeneratedAt?.toDate?.()?.toISOString() || doc.data().qrGeneratedAt,
      receivedAt: doc.data().receivedAt?.toDate?.()?.toISOString() || doc.data().receivedAt,
    }))
  } catch (error) {
    console.error("Error fetching user return requests:", error)
    throw new Error("Could not fetch user return requests.")
  }
}

/**
 * Gets a single return request by ID
 * @param {string} returnId - The return request ID
 * @returns {Promise<Object>} The return request data
 */
export const getReturnRequest = async (returnId) => {
  try {
    const docRef = doc(db, "returns", returnId)
    const docSnap = await getDoc(docRef)
    
    if (docSnap.exists()) {
      const data = docSnap.data()
      return {
        id: docSnap.id,
        ...data,
        requestedAt: data.requestedAt?.toDate?.()?.toISOString() || data.requestedAt,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
        processedAt: data.processedAt?.toDate?.()?.toISOString() || data.processedAt,
        qrGeneratedAt: data.qrGeneratedAt?.toDate?.()?.toISOString() || data.qrGeneratedAt,
        receivedAt: data.receivedAt?.toDate?.()?.toISOString() || data.receivedAt,
      }
    } else {
      throw new Error("Return request not found")
    }
  } catch (error) {
    console.error("Error fetching return request:", error)
    throw new Error("Could not fetch return request.")
  }
}

/**
 * Updates return status to approved and generates QR code data
 * @param {string} returnId 
 * @param {string} adminMessage 
 * @returns {Promise<string>} QR code data
 */
export const approveReturnWithQR = async (returnId, adminMessage) => {
  try {
    const qrCodeData = `RETURN-${returnId}-${Date.now()}`
    
    const returnDocRef = doc(db, "returns", returnId)
    
    // Get current return data to preserve it
    const currentDoc = await getDoc(returnDocRef)
    const currentData = currentDoc.data()
    
    const updateData = {
      status: "Approved",
      adminMessage: adminMessage || "",
      processedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      qrCode: qrCodeData,
      qrGeneratedAt: serverTimestamp(),
      // Preserve original data
      originalOrderData: currentData.originalOrderData || null,
      originalItemData: currentData.originalItemData || null,
      originalUserData: currentData.originalUserData || null,
    }
    
    await updateDoc(returnDocRef, updateData)
    
    return qrCodeData
  } catch (error) {
    console.error(`Error approving return with QR ${returnId}:`, error)
    throw new Error("Could not approve return and generate QR code.")
  }
}

/**
 * Updates return status to received and starts inspection process
 * @param {string} returnId 
 * @param {number} refundAmount 
 * @returns {Promise<void>}
 */
export const markReturnReceived = async (returnId, refundAmount) => {
  try {
    const returnDocRef = doc(db, "returns", returnId)
    await updateDoc(returnDocRef, {
      status: "Received",
      inspectionStatus: "Reviewing your Product", // Start inspection workflow
      receivedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      refundAmount: refundAmount,
      inspectionHistory: [{
        status: "Reviewing your Product",
        timestamp: new Date(), // Use regular Date instead of serverTimestamp in array
        adminNote: "Product received and review started"
      }]
    })
  } catch (error) {
    console.error(`Error marking return as received ${returnId}:`, error)
    throw new Error("Could not mark return as received.")
  }
}

/**
 * Updates inspection status for received returns
 * @param {string} returnId 
 * @param {string} inspectionStatus 
 * @param {string} adminNote 
 * @returns {Promise<void>}
 */
export const updateInspectionStatus = async (returnId, inspectionStatus, adminNote = "") => {
  try {
    console.log("Updating inspection status:", { returnId, inspectionStatus, adminNote })
    
    if (!returnId) {
      throw new Error("Return ID is required")
    }
    
    const returnDocRef = doc(db, "returns", returnId)
    
    // Get current return data to update inspection history
    const currentDoc = await getDoc(returnDocRef)
    
    if (!currentDoc.exists()) {
      throw new Error(`Return document with ID ${returnId} does not exist`)
    }
    
    const currentData = currentDoc.data()
    const currentHistory = currentData.inspectionHistory || []
    
    const updateData = {
      inspectionStatus,
      updatedAt: serverTimestamp(),
      inspectionHistory: [
        ...currentHistory,
        {
          status: inspectionStatus,
          timestamp: new Date(), // Use regular Date instead of serverTimestamp in array
          adminNote: adminNote || ""
        }
      ]
    }

    // If inspection is complete and approved, mark refund as processed
    if (inspectionStatus === "Payment Sent") {
      updateData.refundProcessedAt = serverTimestamp()
      updateData.refundStatus = "Completed"
      updateData.status = "Completed" // Final status
    }

    console.log("Update data:", updateData)
    
    await updateDoc(returnDocRef, updateData)
    console.log("Inspection status updated successfully")
    
  } catch (error) {
    console.error(`Error updating inspection status ${returnId}:`, error)
    console.error("Error details:", error.message, error.code)
    throw new Error(`Could not update inspection status: ${error.message}`)
  }
}

/**
 * Rejects return at any stage with admin note
 * @param {string} returnId 
 * @param {string} rejectionReason 
 * @param {string} stage - The stage at which rejection occurred
 * @returns {Promise<void>}
 */
export const rejectReturnWithNote = async (returnId, rejectionReason, stage = "inspection") => {
  try {
    console.log("Rejecting return:", { returnId, rejectionReason, stage })
    
    if (!returnId) {
      throw new Error("Return ID is required")
    }
    
    if (!rejectionReason) {
      throw new Error("Rejection reason is required")
    }
    
    const returnDocRef = doc(db, "returns", returnId)
    
    // Get current return data to update history
    const currentDoc = await getDoc(returnDocRef)
    
    if (!currentDoc.exists()) {
      throw new Error(`Return document with ID ${returnId} does not exist`)
    }
    
    const currentData = currentDoc.data()
    const currentHistory = currentData.inspectionHistory || []
    
    await updateDoc(returnDocRef, {
      status: "Rejected",
      rejectionReason,
      rejectedAt: serverTimestamp(),
      rejectionStage: stage,
      updatedAt: serverTimestamp(),
      inspectionHistory: [
        ...currentHistory,
        {
          status: "Rejected",
          timestamp: new Date(), // Use regular Date instead of serverTimestamp in array
          adminNote: rejectionReason,
          rejectionStage: stage
        }
      ]
    })
    
    console.log("Return rejected successfully")
    
  } catch (error) {
    console.error(`Error rejecting return ${returnId}:`, error)
    console.error("Error details:", error.message, error.code)
    throw new Error(`Could not reject return: ${error.message}`)
  }
}

/**
 * Updates return request status with admin message and notes
 * @param {string} returnId 
 * @param {string} status 
 * @param {string} adminMessage 
 * @param {string} adminNote - Additional note for disapproval
 * @returns {Promise<void>}
 */
export const updateReturnRequestStatus = async (returnId, status, adminMessage, adminNote = "") => {
  try {
    const returnDocRef = doc(db, "returns", returnId)
    
    const updateData = {
      status,
      adminMessage: adminMessage || "",
      processedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }

    // If disapproving, add the admin note
    if (status === "Disapproved" && adminNote) {
      updateData.disapprovalNote = adminNote
      updateData.disapprovedAt = serverTimestamp()
    }

    await updateDoc(returnDocRef, updateData)
  } catch (error) {
    console.error(`Error updating return status ${returnId}:`, error)
    throw new Error("Could not update return status.")
  }
}

/**
 * Sends QR code email to customer (integrate with your email service)
 * @param {string} returnId 
 * @param {string} userEmail 
 * @param {string} qrCode 
 * @returns {Promise<void>}
 */
export const sendQRCodeEmail = async (returnId, userEmail, qrCode) => {
  try {
    console.log(`Sending QR code to ${userEmail} for return ${returnId}:`, qrCode)
    
    // Update the return record to track email sent
    const returnDocRef = doc(db, "returns", returnId)
    await updateDoc(returnDocRef, {
      qrEmailSent: true,
      qrEmailSentAt: serverTimestamp(),
      qrEmailSentTo: userEmail,
      updatedAt: serverTimestamp(),
    })
    
    // TODO: Integrate with your email service
    // Example with a cloud function or API endpoint:
    /*
    const response = await fetch('/api/send-qr-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        returnId, 
        userEmail, 
        qrCode,
        emailType: 'return_qr_code'
      })
    })
    
    if (!response.ok) {
      throw new Error('Failed to send email')
    }
    */
    
  } catch (error) {
    console.error("Error sending QR code email:", error)
    throw new Error("Could not send QR code email.")
  }
}

// Existing functions (keep these as they are)
export const getUserDetails = async (userId) => {
  try {
    const userDocRef = doc(db, "users", userId)
    const userDoc = await getDoc(userDocRef)
    if (userDoc.exists()) {
      return userDoc.data()
    } else {
      throw new Error("User not found")
    }
  } catch (error) {
    console.error(`Error fetching user details for ${userId}:`, error)
    return null
  }
}

export const getOrderDetails = async (userId, orderId) => {
  try {
    const orderDocRef = doc(db, "users", userId, "orders", orderId)
    const orderDoc = await getDoc(orderDocRef)
    if (orderDoc.exists()) {
      return orderDoc.data()
    } else {
      throw new Error("Order not found")
    }
  } catch (error) {
    console.error(`Error fetching order details for ${orderId}:`, error)
    return null
  }
}

export const getItemDetails = async (itemId) => {
  try {
    const itemDocRef = doc(db, "items", itemId)
    const itemDoc = await getDoc(itemDocRef)
    if (itemDoc.exists()) {
      return itemDoc.data()
    } else {
      throw new Error("Item not found")
    }
  } catch (error) {
    console.error(`Error fetching item details for ${itemId}:`, error)
    return null
  }
}