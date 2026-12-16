import { getLocalStorage, setLocalStorage } from "./utils.mts";
import type { Product } from "./types.mts";

const CART_KEY = "so-cart";
export const MAX_QUANTITY = 99;

// A cart item is a product plus how many of it the shopper wants
export type CartItem = Product & { quantity: number };

function clampQuantity(value: number) {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(value)));
}

// Read the cart from localStorage.
// Older carts stored the same product more than once with no quantity,
// so duplicates are merged into one item with a quantity here.
export function getCart(): CartItem[] {
  const stored = getLocalStorage(CART_KEY);
  const list: Product[] = Array.isArray(stored) ? stored : stored ? [stored] : [];

  const items: CartItem[] = [];
  for (const product of list) {
    const quantity = clampQuantity((product as Partial<CartItem>).quantity ?? 1);
    const existing = items.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity = clampQuantity(existing.quantity + quantity);
    } else {
      items.push({ ...product, quantity });
    }
  }
  return items;
}

function saveCart(items: CartItem[]) {
  setLocalStorage(CART_KEY, items);
  // Lets the header update the cart badge
  document.dispatchEvent(new CustomEvent("cartUpdated"));
}

// Add a product. If it is already in the cart, add one to its quantity instead.
export function addToCart(product: Product) {
  const items = getCart();
  const existing = items.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity = clampQuantity(existing.quantity + 1);
  } else {
    items.push({ ...product, quantity: 1 });
  }
  saveCart(items);
}

export function setQuantity(id: string, quantity: number) {
  const items = getCart();
  const item = items.find((cartItem) => cartItem.id === id);
  if (!item) return;
  item.quantity = clampQuantity(quantity);
  saveCart(items);
}

export function removeFromCart(id: string) {
  saveCart(getCart().filter((item) => item.id !== id));
}

// Total number of items, counting quantities (used for the header badge)
export function getCartCount() {
  return getCart().reduce((total, item) => total + item.quantity, 0);
}
