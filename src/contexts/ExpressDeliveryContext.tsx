"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";

interface ExpressDeliveryContextType {
  expressDeliveryPrice: number;
  setExpressDeliveryPrice: (price: number) => Promise<void>;
  loading: boolean;
}

const ExpressDeliveryContext = createContext<ExpressDeliveryContextType | undefined>(undefined);

interface ExpressDeliveryProviderProps {
  children: ReactNode;
}

export const ExpressDeliveryProvider: React.FC<ExpressDeliveryProviderProps> = ({ children }) => {
  const [expressDeliveryPrice, setExpressDeliveryPriceState] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const expressDeliveryRef = doc(db, "settings", "expressDelivery");

  useEffect(() => {
    const fetchExpressDeliveryPrice = async () => {
      try {
        const docSnap = await getDoc(expressDeliveryRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setExpressDeliveryPriceState(data.price || 0);
        } else {
          // Create default document if it doesn't exist
          await setDoc(expressDeliveryRef, { 
            price: 0,
            enabled: true,
            description: "Fast delivery within 24 hours",
            createdAt: new Date().toISOString()
          });
          setExpressDeliveryPriceState(0);
        }
      } catch (error) {
        console.error("Error fetching express delivery price:", error);
        setExpressDeliveryPriceState(0);
      } finally {
        setLoading(false);
      }
    };

    fetchExpressDeliveryPrice();
  }, []);

  const setExpressDeliveryPrice = async (price: number): Promise<void> => {
    try {
      await setDoc(expressDeliveryRef, { 
        price: price,
        enabled: true,
        description: "Fast delivery within 24 hours to 48 hours",
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setExpressDeliveryPriceState(price);
    } catch (error) {
      console.error("Error updating express delivery price:", error);
      throw error;
    }
  };

  return (
    <ExpressDeliveryContext.Provider value={{ expressDeliveryPrice, setExpressDeliveryPrice, loading }}>
      {children}
    </ExpressDeliveryContext.Provider>
  );
};

export const useExpressDelivery = (): ExpressDeliveryContextType => {
  const context = useContext(ExpressDeliveryContext);
  if (context === undefined) {
    throw new Error("useExpressDelivery must be used within an ExpressDeliveryProvider");
  }
  return context;
};