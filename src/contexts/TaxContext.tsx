import React, { createContext, useContext, useEffect, useState } from "react";
import { getTaxValue, setTaxValue } from "../firebase/taxService";

type TaxContextType = {
  tax: number;
  setTax: (value: number) => Promise<void>;
  loading: boolean;
};

const TaxContext = createContext<TaxContextType>({
  tax: 0,
  setTax: async () => {},
  loading: true,
});

export const useTax = () => useContext(TaxContext);

export const TaxProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tax, setTaxState] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTaxValue().then((val: any) => {
      setTaxState(val ?? 0);
      setLoading(false);
    });
  }, []);

  const setTax = async (value: number) => {
    await setTaxValue(value);
    setTaxState(value);
  };

  return (
    <TaxContext.Provider value={{ tax, setTax, loading }}>
      {children}
    </TaxContext.Provider>
  );
};
