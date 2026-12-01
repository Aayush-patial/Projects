import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../utils/storage';

const CartContext = createContext(null);
const CART_KEY = 'shopzone_cart';

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => storage.get(CART_KEY, []));
  useEffect(() => storage.set(CART_KEY, cart), [cart]);
  const count = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  function add(product) {
    if (!product.stock) return;
    setCart((current) => current.some((item) => item.id === product._id) ? current.map((item) => item.id === product._id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item) : [...current, { id: product._id, name: product.name, price: product.price, stock: product.stock, emoji: product.emoji || '🛍️', image: product.image || '', quantity: 1 }]);
  }
  function update(id, amount) { setCart((current) => current.map((item) => item.id === id ? { ...item, quantity: Math.max(0, Math.min(item.stock || 99, item.quantity + amount)) } : item).filter((item) => item.quantity > 0)); }
  function remove(id) { setCart((current) => current.filter((item) => item.id !== id)); }
  function clear() { setCart([]); }
  return <CartContext.Provider value={{ cart, count, total, add, update, remove, clear }}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
