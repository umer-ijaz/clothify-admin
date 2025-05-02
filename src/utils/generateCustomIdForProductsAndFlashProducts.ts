const generateProductId = (name: string, productType: "simple" | "sale") => {
  const cleanName = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  const namePrefix =
    cleanName || (productType === "simple" ? "prod-item" : "sale-item");

  const randomNum = Math.floor(1002300 + Math.random() * 1032000);

  return productType === "simple"
    ? `prod-${namePrefix}-${randomNum}`
    : `sale-${namePrefix}-${randomNum}`;
};

export default generateProductId;
