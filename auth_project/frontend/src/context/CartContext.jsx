// frontend/src/context/CartContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} from "../../services/cartService";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);


  const refreshCart = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setItems([]);
      return;
    }
    try {
      setLoading(true);
      const res = await getCart();
      setItems(res.data.items || []);
    } catch (err) {
      console.error("Cart fetch failed:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = async (productId, quantity = 1) => {
    const res = await addToCart(productId, quantity);
    setItems(res.data.items || []);
  };

  const updateQty = async (productId, quantity) => {
    if (quantity < 1) return;
    const res = await updateCartItem(productId, quantity);
    setItems(res.data.items || []);
  };

  const removeItem = async (productId) => {
    const res = await removeFromCart(productId);
    setItems(res.data.items || []);
  };

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = items.reduce(
    (sum, i) => sum + (i.product?.price || 0) * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        cartCount,
        cartTotal,
        addItem,
        updateQty,
        removeItem,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);