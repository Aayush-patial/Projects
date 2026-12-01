import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { addToCart } from "../../services/cartService";

function ProductList() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/products/getallproducts");
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError("Cannot fetch product");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, []);

  const handleAddToCart = async (e, productId) => {
    e.stopPropagation(); // don't trigger the card's onClick navigation
    console.log(productId);
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in to add items to your cart");
      navigate("/signin");
      return;
    }

    try {
      await addToCart(productId, 1);
      alert("Added to cart");
    } catch (err) {
      alert(err.response?.data?.error || "Could not add to cart");
    }
  };

  return (
    <>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(280px , 1fr))",
          gap: "20px",
          padding: "20px",
        }}
      >
        {products.map((product) => (
          <div
            key={product._id}
            style={{ border: "1px solid black", borderRadius: "8px", padding: "10px", cursor: "pointer" }}
            onClick={() => navigate(`/product/${product._id}`)}
          >
            <img
              src={product.image}
              alt={product.title}
              style={{ width: "100%", height: "300px", objectFit: "cover", borderRadius: "6px" }}
            />
            <h3>{product.title}</h3>
            <p style={{ margin: 0, fontSize: "16px", color: "#333" }}>₹{product.price}</p>

            <button
              onClick={(e) => handleAddToCart(e, product._id)}
              style={{ marginTop: "8px", width: "100%", padding: "8px", cursor: "pointer" }}
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

export default ProductList;
