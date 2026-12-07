import { getCustomerWorkspace, updateCustomerWorkspace } from "./customerWorkspace";

const CART_CHANGE_EVENT = "qitaa-customer-cart-change";

export function getCustomerCart() {
  return getCustomerWorkspace().cart;
}

export function saveCustomerCart(cart) {
  updateCustomerWorkspace({ cart });
  window.dispatchEvent(new Event(CART_CHANGE_EVENT));
}

export function getCustomerCartCount(cart = getCustomerCart()) {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

export function addCustomerCartItem(product) {
  const cart = getCustomerCart();
  const existingItem = cart.find((item) => item.code === product.code);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCustomerCart(cart);
}

export function updateCustomerCartQuantity(code, quantity) {
  const cart = getCustomerCart()
    .map((item) => item.code === code ? { ...item, quantity } : item)
    .filter((item) => item.quantity > 0);
  saveCustomerCart(cart);
}

export function removeCustomerCartItem(code) {
  saveCustomerCart(getCustomerCart().filter((item) => item.code !== code));
}

export const customerCartChangeEvent = CART_CHANGE_EVENT;
