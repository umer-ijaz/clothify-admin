import { db } from "./config";
import { collection, getDocs, query, doc, updateDoc, orderBy } from "firebase/firestore";
import type { Order } from "../types/order";

export const fetchAllOrders = async (): Promise<Order[]> => {
  try {
    // First get all users
    const usersSnapshot = await getDocs(collection(db, "users"));
    const allOrders: Order[] = [];

    // Process each user to get their orders
    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id;

      try {
        // Get the orders subcollection for this user
        const ordersRef = collection(db, `users/${userId}/orders`);
        const ordersQuery = query(ordersRef, orderBy("createdAt", "desc"));
        const ordersSnapshot = await getDocs(ordersQuery);

        // Add each order to the results
        ordersSnapshot.forEach((orderDoc) => {
          allOrders.push({
            id: orderDoc.id,
            userId: userId,
            ...orderDoc.data(),
          } as Order);
        });
      } catch (userError) {
        console.error(`Error fetching orders for user ${userId}:`, userError);
        // Continue with next user even if one fails
      }
    }

    return allOrders;
  } catch (error) {
    console.error("Error in fetchAllOrders:", error);
    throw error;
  }
};

export const updateOrderStatus = async (
  orderId: string,
  userId: string,
  newStatus: string
): Promise<void> => {
  try {
    const orderRef = doc(db, `users/${userId}/orders/${orderId}`);
    await updateDoc(orderRef, {
      "paymentDetails.status": newStatus,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    throw error;
  }
};
