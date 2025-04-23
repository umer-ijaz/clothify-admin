import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { app } from "./config";

const db = getFirestore(app);

const TAX_DOC = "settings/globalTax";

export async function getTaxValue(): Promise<number | null> {
  const docRef = doc(db, TAX_DOC);
  const snap = await getDoc(docRef);
  if (snap.exists()) {
    return snap.data().value ?? 0;
  }
  return 0;
}

export async function setTaxValue(value: number): Promise<void> {
  const docRef = doc(db, TAX_DOC);
  await setDoc(docRef, { value });
}
