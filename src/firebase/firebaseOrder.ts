import { auth, db } from "./config";
import { collection, getDocs, query, doc, updateDoc, setDoc } from "firebase/firestore";
import type { Order } from "../types/order";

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
    });
    console.log(`Order ${orderId} updated to status: ${newStatus}`);
  } catch (error) {
    console.error(`Error updating order ${orderId}:`, error);
    throw error;
  }
};
