import { createReturnRequest, getUserReturnRequests } from './returnsService'
import { getOrderDetails, getItemDetails, getUserDetails } from './returnsService'

/**
 * Submit a new return request from user dashboard
 * @param {Object} returnData - Return request data
 * @returns {Promise<string>} Return request ID
 */
export const submitReturnRequest = async (returnData) => {
  try {
    // Fetch and store complete data at the time of request
    const [userDetails, orderDetails, itemDetails] = await Promise.all([
      getUserDetails(returnData.userId),
      getOrderDetails(returnData.userId, returnData.orderId),
      getItemDetails(returnData.itemId),
    ])

    const completeReturnData = {
      ...returnData,
      // Store original data for reference
      originalUserData: userDetails,
      originalOrderData: orderDetails,
      originalItemData: itemDetails,
      // User facing fields
      userEmail: userDetails?.email,
      userName: userDetails?.name,
      itemName: itemDetails?.name || returnData.itemName,
      itemPrice: itemDetails?.price || returnData.itemPrice,
      itemImage: itemDetails?.image,
      orderTotal: orderDetails?.total,
      orderDate: orderDetails?.createdAt,
    }

    const returnId = await createReturnRequest(completeReturnData)
    return returnId
  } catch (error) {
    console.error('Error submitting return request:', error)
    throw new Error('Failed to submit return request. Please try again.')
  }
}

/**
 * Get user's return requests for dashboard
 * @param {string} userId 
 * @returns {Promise<Array>} User's return requests
 */
export const getUserReturns = async (userId) => {
  try {
    return await getUserReturnRequests(userId)
  } catch (error) {
    console.error('Error fetching user returns:', error)
    throw new Error('Failed to load your return requests.')
  }
}