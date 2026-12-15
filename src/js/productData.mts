import type { Product } from "./types.mts";

const baseURL = import.meta.env.PUBLIC_SERVER_URL;

function convertToJson(res: Response) {
  if (res.ok) {
    return res.json();
  } else {
    throw new Error("Bad Response");
  }
}

export function getProducts(category = "tents") {
  return fetch(baseURL + `products?category=${category}`)
    .then(convertToJson)
    .then((data) => data);
}

// Search products by name or description. The API answers 404 when nothing matches,
// so that case returns an empty result instead of an error.
export async function searchProducts(query: string) {
  const params = new URLSearchParams({ q: query, limit: "100" });
  const response = await fetch(baseURL + `products?${params}`);
  if (response.status === 404) {
    return { count: 0, results: [] as Product[] };
  }
  return convertToJson(response) as Promise<{ count: number; results: Product[] }>;
}

export async function findProductById(id: string) {
  try {
    const response = await fetch(baseURL + `products/${id}`);
    
    // If the response is not ok (e.g., 404), return null instead of throwing an error
    if (!response.ok) {
      return null;
    }
    
    const product = (await response.json()) as Product;
    return product;
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}
