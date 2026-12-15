import {
  getCart,
  MAX_QUANTITY,
  removeFromCart,
  setQuantity,
  type CartItem,
} from "./cartStorage.mts";

function formatPrice(value: number) {
  return `$${value.toFixed(2)}`;
}

function renderCartContents() {
  const cartItems = getCart();

  const listEl = document.querySelector(".product-list");
  if (!listEl) return;

  // Check if the cart is empty to prevent errors and show a message
  if (cartItems.length === 0) {
    listEl.innerHTML = `<li class="cart-card" style="text-align: center; padding: 20px; font-size: 1.2rem;">
      Your cart is currently empty.
    </li>`;
    return; // Stop executing here
  }

  // If there are items, render them normally
  const htmlItems = cartItems.map((item) => cartItemTemplate(item));
  listEl.innerHTML = htmlItems.join("");
}

function cartItemTemplate(item: CartItem) {
  // The price shows the line total; "each" is shown when there is more than one
  const lineTotal = item.finalPrice * item.quantity;
  const eachPrice =
    item.quantity > 1
      ? `<span class="cart-card__each">${formatPrice(item.finalPrice)} each</span>`
      : "";

  // We add the 'X' span with a data-id to identify which product to remove
  const newItem = `<li class="cart-card divider">
  <a href="#" class="cart-card__image">
    <img
      src="${item.images?.primaryExtraLarge ?? ""}"
      alt="${item.name}"
    />
  </a>
  <a href="#">
    <h2 class="card__name">${item.name}</h2>
  </a>
  <p class="cart-card__color">${item.colors[0].colorName}</p>
  <div class="cart-card__quantity">
    <button type="button" class="qty-button qty-decrease" data-id="${item.id}"
      aria-label="Decrease quantity of ${item.name}" ${item.quantity <= 1 ? "disabled" : ""}>&minus;</button>
    <input type="number" class="qty-input" data-id="${item.id}" value="${item.quantity}"
      min="1" max="${MAX_QUANTITY}" inputmode="numeric" aria-label="Quantity of ${item.name}" />
    <button type="button" class="qty-button qty-increase" data-id="${item.id}"
      aria-label="Increase quantity of ${item.name}" ${item.quantity >= MAX_QUANTITY ? "disabled" : ""}>+</button>
  </div>
  <p class="cart-card__price">${formatPrice(lineTotal)}${eachPrice}</p>
  <span class="remove-item" data-id="${item.id}" style="cursor: pointer; color: red; font-weight: bold; margin-left: 10px;">&times;</span>
</li>`;

  return newItem;
}

function changeQuantity(id: string, change: number) {
  const item = getCart().find((cartItem) => cartItem.id === id);
  if (!item) return;
  setQuantity(id, item.quantity + change);
  renderCartContents();
}

// Event Delegation: Listen for clicks on the document
document.addEventListener("click", (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>("[data-id]");
  const productId = target?.dataset.id;
  if (!target || !productId) return;

  if (target.classList.contains("remove-item")) {
    removeFromCart(productId);
    renderCartContents();
  } else if (target.classList.contains("qty-decrease")) {
    changeQuantity(productId, -1);
  } else if (target.classList.contains("qty-increase")) {
    changeQuantity(productId, 1);
  }
});

// Typing a number in the quantity box (saved when the box loses focus or Enter is pressed)
document.addEventListener("change", (event) => {
  const input = event.target as HTMLInputElement;
  if (!input.classList.contains("qty-input") || !input.dataset.id) return;
  setQuantity(input.dataset.id, Number(input.value));
  renderCartContents();
});

renderCartContents();
