// frontend/src/pages/Cart.jsx
import { useCart } from "../context/CartContext";
import {useNavigate} from "react-router-dom";

const IMG_BASE = "http://localhost:5000/uploads/";
const getImage = (p) => {
  const img = p?.image || p?.images?.[0] || "";
  if (!img) return "https://placehold.co/120x120?text=No+Image";
  return img.startsWith("http") ? img : IMG_BASE + img;
};


function Cart() {
  const { items, loading, cartTotal, updateQty, removeItem } = useCart();

  const validItems = items.filter((i) => i.product);
  const navigate = useNavigate();

  if (loading && validItems.length === 0) {
    return <p style={styles.center}>Loading your cart...</p>;
  }

  if (validItems.length === 0) {
    return (
      <div style={styles.center}>
        <h2>Your cart is empty</h2>
        <a href="/">Continue shopping</a>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h2>Your Cart</h2>

      {validItems.map(({ product, quantity }) => (
        <div key={product._id} style={styles.row}>
          <img src={getImage(product)} alt={product.name} style={{ ...styles.img ,cursor:"pointer"}}
          onClick ={() => navigate(`/product/${product._id}`)}
          />

          <div style={styles.info}>
            <h4 style={{ margin: 0 }}>{product.name}</h4>
            <p style={{ margin: "4px 0" }}>₹{Number(product.price).toLocaleString("en-IN")}</p>

            <div style={styles.qty}>
              <button
                onClick={() => updateQty(product._id, quantity - 1)}
                disabled={quantity <= 1}
              >
                −
              </button>
              <span>{quantity}</span>
              <button onClick={() => updateQty(product._id, quantity + 1)}>
                +
              </button>
            </div>
          </div>

          <div style={styles.right}>
            <strong>₹{product.price * quantity}</strong>
            <button onClick={() => removeItem(product._id)}>Remove</button>
          </div>
        </div>
      ))}

      <div style={styles.total}>
        <h3>Total: ₹{cartTotal}</h3>
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 800, margin: "30px auto", padding: "0 16px" },
  center: { textAlign: "center", marginTop: 60 },
  row: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    padding: "14px 0",
    borderBottom: "1px solid #ddd",
  },
  img: { width: 100, height: 100, objectFit: "cover", borderRadius: 6 },
  info: { flex: 1 },
  qty: { display: "flex", alignItems: "center", gap: 10 },
  right: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 },
  total: { textAlign: "right", marginTop: 20 },
};

export default Cart;