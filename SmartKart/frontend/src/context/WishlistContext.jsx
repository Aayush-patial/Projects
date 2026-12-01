import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../utils/storage';

const WishlistContext = createContext(null);
const KEY = 'shopzone_wishlist';

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => storage.get(KEY, []));
  useEffect(() => storage.set(KEY, wishlist), [wishlist]);
  const ids = useMemo(() => new Set(wishlist.map((p) => p._id || p.id)), [wishlist]);
  function toggle(product) {
    setWishlist((current) => current.some((p) => (p._id || p.id) === product._id) ? current.filter((p) => (p._id || p.id) !== product._id) : [...current, product]);
  }
  function isWishlisted(id) { return ids.has(id); }
  function remove(id) { setWishlist((current) => current.filter((p) => (p._id || p.id) !== id)); }
  return <WishlistContext.Provider value={{ wishlist, toggle, isWishlisted, remove }}>{children}</WishlistContext.Provider>;
}
export const useWishlist = () => useContext(WishlistContext);
