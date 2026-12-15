import { findProductById } from "./productData.mts";
import { addToCart } from "./cartStorage.mts";

// add to cart button event handler
async function addToCartHandler(e: Event) {
  const target = e.target as HTMLButtonElement;
  if (target.dataset.id) {
    const product = await findProductById(target.dataset.id);
    
    // --- FIX: Check if the product exists before adding it to the cart ---
    if (product) {
      // Adds the product, or increases its quantity if it's already in the cart
      addToCart(product);
    } else {
      console.error("Product not found");
    }
  }
}

// add listener to Add to Cart button
document
  .getElementById("addToCart")
  ?.addEventListener("click", addToCartHandler);
