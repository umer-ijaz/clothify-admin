import { collection, addDoc, getDocs, doc, getDoc, updateDoc, deleteDoc, query, orderBy } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage"
import { db, storage } from "./config"

// Type definition for HomeService
export type HomeService = {
  id?: string
  name: string
  content: string
  number: string
  imageUrl: string
  createdAt: Date
}

// Add a new home service
export const addHomeService = async (serviceData: Omit<HomeService, "id">, imageFile: File): Promise<string> => {
  try {
    // Upload image to Firebase Storage
    const storageRef = ref(storage, `homeservices/${Date.now()}_${imageFile.name}`)
    await uploadBytes(storageRef, imageFile)
    const imageUrl = await getDownloadURL(storageRef)

    // Add service data with image URL to Firestore
    const docRef = await addDoc(collection(db, "homeservice"), {
      ...serviceData,
      imageUrl,
      createdAt: new Date(),
    })

    return docRef.id
  } catch (error) {
    console.error("Error adding home service:", error)
    throw error
  }
}

// Get all home services
export const getHomeServices = async (): Promise<HomeService[]> => {
  try {
    const servicesQuery = query(collection(db, "homeservice"), orderBy("createdAt", "desc"))
    const snapshot = await getDocs(servicesQuery)

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as HomeService[]
  } catch (error) {
    console.error("Error fetching home services:", error)
    throw error
  }
}

// Get a single home service by ID
export const getHomeService = async (id: string): Promise<HomeService> => {
  try {
    const docRef = doc(db, "homeservice", id)
    const snapshot = await getDoc(docRef)

    if (!snapshot.exists()) {
      throw new Error("Home service not found")
    }

    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as HomeService
  } catch (error) {
    console.error("Error fetching home service:", error)
    throw error
  }
}

// Update a home service
export const updateHomeService = async (
  id: string,
  serviceData: Partial<HomeService>,
  imageFile?: File,
): Promise<void> => {
  try {
    const docRef = doc(db, "homeservice", id)
    const updateData = { ...serviceData }

    // If a new image is provided, upload it and update the URL
    if (imageFile) {
      // Get the current service to find the old image URL
      const currentService = await getHomeService(id)

      // Upload new image
      const storageRef = ref(storage, `homeservices/${Date.now()}_${imageFile.name}`)
      await uploadBytes(storageRef, imageFile)
      updateData.imageUrl = await getDownloadURL(storageRef)

      // Delete old image if it exists
      if (currentService.imageUrl) {
        try {
          const oldImageRef = ref(storage, currentService.imageUrl)
          await deleteObject(oldImageRef)
        } catch (error) {
          console.warn("Could not delete old image:", error)
        }
      }
    }

    await updateDoc(docRef, updateData)
  } catch (error) {
    console.error("Error updating home service:", error)
    throw error
  }
}

// Delete a home service
export const deleteHomeService = async (id: string): Promise<void> => {
  try {
    // Get the service to find the image URL
    const service = await getHomeService(id)

    // Delete the document from Firestore
    const docRef = doc(db, "homeservice", id)
    await deleteDoc(docRef)

    // Delete the image from Storage if it exists
    if (service.imageUrl) {
      try {
        const imageRef = ref(storage, service.imageUrl)
        await deleteObject(imageRef)
      } catch (error) {
        console.warn("Could not delete image:", error)
      }
    }
  } catch (error) {
    console.error("Error deleting home service:", error)
    throw error
  }
}
