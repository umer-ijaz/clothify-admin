import React, { useState } from "react";
import { useTax } from "../contexts/TaxContext";

const TaxManagement = () => {
  const { tax, setTax, loading } = useTax();
  const [input, setInput] = useState(tax);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await setTax(Number(input));
    setSaving(false);
    alert("Tax value updated!");
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Tax Management</h2>
      <label className="block mb-2 font-medium">Tax Value (%)</label>
      <input
        type="text"
        value={input}
        onChange={e => setInput(Number(e.target.value))}
        className="border px-3 py-2 rounded w-full mb-4"
        min={1}
        step={0.01}
      />
      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
};

export default TaxManagement;