import { auth, db } from "./config";
import { collection, collectionGroup, getDocs, query, doc, updateDoc, setDoc, getDoc, where, orderBy, limit as fslimit, startAfter, getCountFromServer, QueryConstraint } from "firebase/firestore";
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
    // Use collectionGroup to query all orders across all users in a single query
    const ordersQuery = query(
      collectionGroup(db, "orders"),
      orderBy("createdAt", "desc")
    );
    
    const ordersSnapshot = await getDocs(ordersQuery);
    const allOrders: Order[] = [];

    ordersSnapshot.forEach((orderDoc) => {
      // Extract userId from the document path: users/{userId}/orders/{orderId}
      const userId = orderDoc.ref.parent.parent?.id;
      
      const orderData = {
        id: orderDoc.id,
        userId: userId || "unknown",
        ...orderDoc.data(),
      } as Order;

      allOrders.push(orderData);
    });

    console.log("Total orders fetched:", allOrders.length);
    return allOrders;
  } catch (error) {
    console.error("Error in fetchAllOrders:", error);
    throw error;
  }
};

// Add a paginated version for better performance with large datasets
export const fetchOrdersPaginated = async (
  pageSize: number = 50,
  lastVisible?: any
): Promise<{ orders: Order[]; lastVisible: any; hasMore: boolean }> => {
  try {
    let ordersQuery = query(
      collectionGroup(db, "orders"),
      orderBy("createdAt", "desc"),
      fslimit(pageSize)
    );

    if (lastVisible) {
      ordersQuery = query(
        collectionGroup(db, "orders"),
        orderBy("createdAt", "desc"),
        startAfter(lastVisible),
        fslimit(pageSize)
      );
    }

    const ordersSnapshot = await getDocs(ordersQuery);
    const orders: Order[] = [];

    ordersSnapshot.forEach((orderDoc) => {
      const userId = orderDoc.ref.parent.parent?.id;
      
      const orderData = {
        id: orderDoc.id,
        userId: userId || "unknown",
        ...orderDoc.data(),
      } as Order;

      orders.push(orderData);
    });

    const newLastVisible = ordersSnapshot.docs[ordersSnapshot.docs.length - 1];
    const hasMore = ordersSnapshot.docs.length === pageSize;

    return {
      orders,
      lastVisible: newLastVisible,
      hasMore
    };
  } catch (error) {
    console.error("Error in fetchOrdersPaginated:", error);
    throw error;
  }
};

export const fetchOrdersById = async (
  userId?: string,
  orderId?: string
): Promise<Order[]> => {
  try {
    const orders: Order[] = [];

    if (userId && orderId) {
      // Fetch a specific order for a specific user
      const orderRef = doc(db, `users/${userId}/orders/${orderId}`);
      const orderSnap = await getDoc(orderRef);

      if (orderSnap.exists()) {
        orders.push({
          id: orderSnap.id,
          userId,
          ...orderSnap.data(),
        } as Order);
      } else {
        console.warn(`Order ${orderId} not found for user ${userId}`);
      }
    } else if (userId) {
      // Fetch all orders for a specific user
      const ordersRef = collection(db, `users/${userId}/orders`);
      const ordersSnap = await getDocs(ordersRef);

      ordersSnap.forEach((doc) => {
        orders.push({
          id: doc.id,
          userId,
          ...doc.data(),
        } as Order);
      });
    } else {
      // OPTIMIZED: Use collection group instead of N+1 queries
      console.warn("fetchOrdersById called without userId - use fetchAllOrders() instead for better performance");
      return await fetchAllOrders();
    }

    console.log("Total orders fetched:", orders.length);
    return orders;
  } catch (error) {
    console.error("Error in fetchOrdersById:", error);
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

// New: Paginated Orders via collection group
export type OrdersPageParams = {
  pageSize: number
  cursor?: any // Firestore DocumentSnapshot
  statusFilter?: string
  cityFilter?: string
}

export const fetchOrdersPage = async ({ pageSize, cursor, statusFilter, cityFilter }: OrdersPageParams): Promise<{ orders: Order[]; lastDoc: any | null; }> => {
  try {
    const constraints: QueryConstraint[] = []
    // Filters
    if (statusFilter) constraints.push(where('status', '==', statusFilter))
    if (cityFilter) constraints.push(where('customerInfo.city', '==', cityFilter))
    // Order by createdAt desc
    constraints.push(orderBy('createdAt', 'desc'))
    constraints.push(fslimit(pageSize))
    if (cursor) constraints.push(startAfter(cursor))

    const q = query(collectionGroup(db, 'orders'), ...constraints)
    const snap = await getDocs(q)
    const orders: Order[] = snap.docs.map(d => ({ id: d.id, userId: d.ref.parent.parent?.id || '', ...(d.data() as any) }))
    const lastDoc = snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null
    return { orders, lastDoc }
  } catch (error) {
    console.error('Error fetching orders page:', error)
    throw error
  }
}

export const getOrdersCount = async ({ statusFilter, cityFilter }: { statusFilter?: string; cityFilter?: string }): Promise<number> => {
  try {
    const constraints: QueryConstraint[] = []
    if (statusFilter) constraints.push(where('status', '==', statusFilter))
    if (cityFilter) constraints.push(where('customerInfo.city', '==', cityFilter))
    const q = query(collectionGroup(db, 'orders'), ...constraints)
    const countSnap = await getCountFromServer(q)
    return countSnap.data().count
  } catch (error) {
    console.error('Error getting orders count:', error)
    return 0
  }
}
