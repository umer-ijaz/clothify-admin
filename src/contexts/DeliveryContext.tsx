"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";

interface DeliveryContextType {
  deliveryPrice: number;
  setDeliveryPrice: (price: number) => Promise<void>;
  loading: boolean;
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

interface DeliveryProviderProps {
  children: ReactNode;
}

export const DeliveryProvider: React.FC<DeliveryProviderProps> = ({ children }) => {
  const [deliveryPrice, setDeliveryPriceState] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const deliveryRef = doc(db, "settings", "deliveryPrice");

  useEffect(() => {
    const fetchDeliveryPrice = async () => {
      try {
        const docSnap = await getDoc(deliveryRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setDeliveryPriceState(data.price || 0);
        } else {
          // Create default document if it doesn't exist
          await setDoc(deliveryRef, { price: 0 });
          setDeliveryPriceState(0);
        }
      } catch (error) {
        console.error("Error fetching delivery price:", error);
        setDeliveryPriceState(0);
      } finally {
        setLoading(false);
      }
    };

    fetchDeliveryPrice();
  }, []);

  const setDeliveryPrice = async (price: number): Promise<void> => {
    try {
      await setDoc(deliveryRef, { 
        price: price,
        updatedAt: new Date().toISOString()
      });
      setDeliveryPriceState(price);
    } catch (error) {
      console.error("Error updating delivery price:", error);
      throw error;
    }
  };

  return (
    <DeliveryContext.Provider value={{ deliveryPrice, setDeliveryPrice, loading }}>
      {children}
    </DeliveryContext.Provider>
  );
};

export const useDelivery = (): DeliveryContextType => {
  const context = useContext(DeliveryContext);
  if (context === undefined) {
    throw new Error("useDelivery must be used within a DeliveryProvider");
  }
  return context;
};