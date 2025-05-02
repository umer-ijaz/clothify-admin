const generateProductId = (name: string, productType: "simple" | "sale") => {
  // Replace spaces with hyphens and remove special characters except hyphens
  const cleanName = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  // Ensure the name is not truncated unnecessarily
  const namePrefix =
    cleanName || (productType === "simple" ? "prod-item" : "sale-item");

  // Generate random 3-digit number (100-999)
  const randomNum = Math.floor(1002300 + Math.random() * 1032000);

  // Combine with a hyphen
  return productType === "simple"
    ? `prod-${namePrefix}-${randomNum}`
    : `sale-${namePrefix}-${randomNum}`;
};

export default generateProductId;
