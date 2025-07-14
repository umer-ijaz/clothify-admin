import { db } from "./config";
import { doc, runTransaction, collection } from "firebase/firestore";

/**
 * Deducts stock for a given product.
 * @param {string} productId The ID of the product.
 * @param {number} quantityToDeduct The quantity to deduct.
 * @param {boolean} isFlashSale Whether the product is a flash sale item.
 * @returns {Promise<void>}
 */
export const deductProductStock = async (productId, quantityToDeduct, isFlashSale = false) => {
  const productCollectionName = isFlashSale ? "v_flashSaleItems" : "v_products";
  const productRef = doc(db, productCollectionName, productId);

  try {
    await runTransaction(db, async (transaction) => {
      const productDoc = await transaction.get(productRef);
      if (!productDoc.exists()) {
        throw new Error(`Product ${productId} not found in ${productCollectionName}`);
      }

      const currentStock = productDoc.data().stock;
      if (currentStock === undefined || currentStock === null) {
        throw new Error(`Stock for product ${productId} is not defined.`);
      }
      
      if (currentStock < quantityToDeduct) {
        // This case should ideally be prevented by checks before marking as delivered,
        // or even at order placement. For now, we'll log and potentially throw.
        console.warn(`Stock for ${productId} (${currentStock}) is less than quantity to deduct (${quantityToDeduct}). Stock will go negative or be set to 0.`);
        // Depending on business logic, you might throw an error or cap deduction at currentStock.
      }

      const newStock = Math.max(0, currentStock - quantityToDeduct); // Ensure stock doesn't go below 0
      transaction.update(productRef, { stock: newStock, updatedAt: new Date().toISOString() });
      console.log(`Stock for product ${productId} updated from ${currentStock} to ${newStock}.`);
    });
  } catch (error) {
    console.error(`Failed to deduct stock for product ${productId}:`, error);
    throw error; // Re-throw to be handled by the caller
  }
};

/**
 * Processes stock deduction for all items in an order.
 * @param {string} orderId The ID of the order.
 * // Assuming order items have productId, quantity, and an indicator for flashSale
 * @param {Array<Object>} orderItems Array of items in the order. 
 *                                   Example item: { productId: 'xyz', quantity: 1, isFlashSale: false }
 * @returns {Promise<void>}
 */
export const processStockDeductionForOrder = async (orderItems) => {
  if (!orderItems || orderItems.length === 0) {
    console.log("No items in order to deduct stock.");
    return;
  }

  const stockDeductionPromises = orderItems.map(item => {
    if (!item.productId || !item.quantity) {
      console.error("Order item is missing productId or quantity:", item);
      return Promise.resolve(); // Skip this item or handle error appropriately
    }
    // You'll need to determine if an item is a flash sale item.
    // This might be a flag on the order item itself, or you might need to check the product ID format/source.
    // For this example, let's assume `item.isFlashSale` exists.
    const isFlash = item.isFlashSale || false; 
    return deductProductStock(item.productId, item.quantity, isFlash);
  });

  await Promise.all(stockDeductionPromises);
  console.log("Stock deduction processed for order.");
};