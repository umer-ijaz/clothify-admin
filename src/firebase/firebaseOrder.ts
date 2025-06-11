import { auth, db } from "./config";
import { collection, getDocs, query, doc, updateDoc, setDoc, getDoc } from "firebase/firestore";
import type { Order } from "../types/order";
import { processStockDeductionForOrder } from "./productService"; // Or inventoryService.js

export const createUserDocIfNotExists = async () => {
  const user = auth.currentUser;
  if (!user) return;

  const userRef = doc(db, "users", user.uid);
  await setDoc(userRef, {}, { merge: true });
};

export const fetchAllOrders = async (): Promise<Order[]> => {
  try {
    const usersSnapshot = await getDocs(collection(db, "users"));
    const allOrders: Order[] = [];

    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id;
      console.log("Fetching orders for user:", userId);

      try {
        const ordersRef = collection(db, `users/${userId}/orders`);
        const ordersSnapshot = await getDocs(ordersRef);

        ordersSnapshot.forEach((orderDoc) => {
          const orderData = {
            id: orderDoc.id,
            userId: userId,
            ...orderDoc.data(),
          } as Order;

          allOrders.push(orderData);
        });
      } catch (userError) {
        console.error(`Error fetching orders for user ${userId}:`, userError);
      }
    }

    console.log("Total orders fetched:", allOrders.length);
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
      status: newStatus,
      updatedAt: new Date().toISOString(),
      ...(newStatus === "Delivered" && { deliveredAt: new Date().toISOString() }),
    });
    console.log(`Order ${orderId} updated to status: ${newStatus}`);

    if (newStatus === "Delivered") {
      const orderSnap = await getDoc(orderRef);
      if (orderSnap.exists()) {
        const orderData = orderSnap.data();
        console.log(`Order ${orderId} data for stock deduction:`, JSON.stringify(orderData, null, 2)); // Log the whole order data

        if (orderData.items && orderData.items.length > 0) {
          console.log(`Processing stock deduction for order ${orderId} with items:`, JSON.stringify(orderData.items, null, 2));
          await processStockDeductionForOrder(orderData.items);
        } else {
          console.warn(`Order ${orderId} marked delivered but has no items for stock deduction.`);
        }
      } else {
        console.error(`Order ${orderId} not found after status update for stock deduction.`);
      }
    }
  } catch (error) {
    console.error(`Error updating order ${orderId} status or deducting stock:`, error);
    throw error;
  }
};
