import { db, storage } from "./config"
import {
  collection,
  updateDoc,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  setDoc,
} from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage"
import { v4 as uuidv4 } from "uuid"
import generateProductId from "../utils/generateCustomIdForProductsAndFlashProducts"

const productsCollectionRef = collection(db, "v_flashSaleItems")

// Get all products
export const getFlashProducts = async () => {
  const productsQuery = query(productsCollectionRef, orderBy("name"))
  const snapshot = await getDocs(productsQuery)
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }))
}

// Get a single product by its productId
export const getFlashProduct = async (productId) => {
  const docRef = doc(db, "v_flashSaleItems", productId)
  const docSnap = await getDoc(docRef)

  if (docSnap.exists()) {
    return {
      id: docSnap.id,
      ...docSnap.data(),
    }
  } else {
    console.error(`Flash sale product with ID ${productId} not found.`)
    throw new Error("Flash sale product not found")
  }
}

// Upload an image to Firebase Storage
export const uploadFlashProductImage = async (file) => {
  const fileExtension = file.name.split(".").pop()
  const fileName = `${uuidv4()}.${fileExtension}`
  const storageRef = ref(storage, `flashSaleItems/${fileName}`)

  await uploadBytes(storageRef, file)
  const downloadURL = await getDownloadURL(storageRef)

  return downloadURL
}

// Add a new product using productId as the document ID
export const addFlashProduct = async (productData) => {
  try {
    if (!productData.productId) {
      console.warn("productId missing in productData, generating fallback...")
      productData.productId = generateProductId(productData.name || "flash-item", "sale")
    }

    let imageUrl = productData.image
    if (productData.image instanceof File) {
      imageUrl = await uploadFlashProductImage(productData.image)
    }

    let additionalImages = []
    if (productData.images && productData.images.length > 0) {
      const imagePromises = productData.images.map(async (image) => {
        if (image instanceof File) {
          return await uploadFlashProductImage(image)
        }
        return image
      })
      additionalImages = await Promise.all(imagePromises)
    }

    const cleanedProductData = {
      ...productData,
      image: imageUrl,
      images: additionalImages,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const productRef = doc(db, "v_flashSaleItems", productData.productId)
    await setDoc(productRef, cleanedProductData)

    console.log(`Flash sale product added with ID: ${productData.productId}`)
    return productData.productId
  } catch (error) {
    console.error("Error adding flash sale product:", error)
    throw error
  }
}

// Update a product (id is the productId)
export const updateFlashProduct = async (productId, productData) => {
  try {
    const docRef = doc(db, "v_flashSaleItems", productId)

    let imageUrl = productData.image
    if (productData.image instanceof File) {
      imageUrl = await uploadFlashProductImage(productData.image)
    }

    let additionalImages = productData.images || []
    if (additionalImages.length > 0) {
      const imagePromises = additionalImages.map(async (image) => {
        if (image instanceof File) {
          return await uploadFlashProductImage(image)
        }
        return image
      })
      additionalImages = await Promise.all(imagePromises)
    }

    const dataToUpdate = {
      ...productData,
      image: imageUrl,
      images: additionalImages,
      updatedAt: new Date().toISOString(),
    }

    delete dataToUpdate.productId

    await updateDoc(docRef, dataToUpdate)

    console.log(`Flash sale product updated with ID: ${productId}`)
    return productId
  } catch (error) {
    console.error(`Error updating flash sale product ${productId}:`, error)
    throw error
  }
}

// Delete a product (id is the productId)
export const deleteFlashProduct = async (productId) => {
  try {
    const docRef = doc(db, "v_flashSaleItems", productId)
    const product = await getFlashProduct(productId)

    if (product.image && typeof product.image === 'string' && product.image.includes("firebasestorage")) {
      try {
        const imageRef = ref(storage, product.image)
        await deleteObject(imageRef)
        console.log(`Deleted main image for ${productId}`)
      } catch (error) {
        console.warn(`Could not delete main image ${product.image}:`, error.code)
      }
    }

    if (product.images && product.images.length > 0) {
      const deletePromises = product.images.map(async (imageUrl) => {
        if (typeof imageUrl === 'string' && imageUrl.includes("firebasestorage")) {
          try {
            const imageRef = ref(storage, imageUrl)
            await deleteObject(imageRef)
            console.log(`Deleted additional image for ${productId}: ${imageUrl}`)
          } catch (error) {
            console.warn(`Could not delete additional image ${imageUrl}:`, error.code)
          }
        }
      })
      await Promise.all(deletePromises)
    }

    await deleteDoc(docRef)
    console.log(`Flash sale product deleted with ID: ${productId}`)

    return productId
  } catch (error) {
    console.error(`Error deleting flash sale product ${productId}:`, error)
    throw error
  }
}
