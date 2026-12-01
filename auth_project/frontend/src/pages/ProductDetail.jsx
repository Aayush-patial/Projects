import { useState ,useEffect } from "react";
import { useParams,useNavigate } from "react-router-dom";
import { addToCart } from "../../services/cartService";



function ProductDetail () {
    const {id} = useParams();
    const [product,setProduct] = useState(null);
    const [loading ,setLoading] = useState(true);
    const [error , setError] = useState(null);
    const [reviews,setReview] = useState([]);
    const [name , setName] = useState("");
    const [rating,setRating] = useState(5);
    const [comment,setComment] = useState("");
    const [submitting,setSubmitting]=useState(false);
    const [reviewError,setReviewError] =useState(null);
    const [others,setOthers] = useState([]);
    const navigate = useNavigate();

    useEffect(()=>{
        const fetchProduct = async () =>{
            try{
                const response = await fetch (`http://localhost:5000/api/products/${id}`);
                const data = await response.json();
                setProduct(data);
            }catch(err){
                setError ("OOPS! An error occurred");
                console.log(error);
            }finally{
                setLoading(false);
            }
        };
        fetchProduct();
        const fetchReviews = async() =>{
            try{
                const response = await fetch(`http://localhost:5000/api/reviews/${id}`);
                const data = await response.json();
                setReview(data);
            }catch(err){
                console.log(err);
            }
        }
        fetchReviews();
        const fetchOtherProducts = async() =>{
            try {
                const response = await fetch ("http://localhost:5000/api/products/getallproducts");
                const data = await response.json();
                const list = Array.isArray(data) ? data :data.products || [];
                setOthers(list.filter((p) => p._id !== id));
            } catch (err){
                console.log(err);
            }
        };
        fetchOtherProducts();
        window.scrollTo(0,0);
    } ,[id]);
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
    
    if (loading) return <p>loading ...</p>
    if(error) return <p>{error}</p>
    if(!product) return <p> Product does not exist</p>

        const handleSumit = async (e) =>{
            e.preventDefault();
            setSubmitting(true);
            setReviewError(null);
            try{
                const response = await fetch(`http://localhost:5000/api/reviews/${id}`, {
                    method: "POST",
                    headers: {"Content-Type" : "application/json"},
                    body :JSON.stringify({name,rating,comment}),
                });
                if(!response.ok){
                    throw new Error ("Failed to submit the Review , Please try again later");
                }
                const savedReview = await response.json();
                setReview([savedReview,...reviews]);
                setName("");
                setRating(5);
                setComment("");
            }catch(err){
                setReviewError("Could not submit the review, Try again");
                console.log(err);
            }finally{
                setSubmitting(false);
            }
        }
    return (
        <>
        <div style={ {display: "flex", gap: "40px", padding: "40px"}}>
            <img src={product.image} alt={product.title}
            style={{width : "400px", height:"400px", objectFit: "cover", borderRadius:"10px"}}
            />
            <div>
                <h1>{product.title}</h1>
                <p style={ { fontSize : "22px", fontWeight : "bold"}}>₹{product.price}</p>
            </div>
               
        </div>
  
        
        <div style={{ padding: "40px", maxWidth: "600px" }}>
  <h2>Reviews</h2>

  <form onSubmit={handleSumit} style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "30px" }}>
    <input
      type="text"
      placeholder="Your name"
      value={name}
      onChange={(e) => setName(e.target.value)}
      required
      style={{ padding: "8px" }}
    />
    <select
      value={rating}
      onChange={(e) => setRating(Number(e.target.value))}
      style={{ padding: "8px" }}
    >
      {[5, 4, 3, 2, 1].map((r) => (
        <option key={r} value={r}>{r} star{r > 1 ? "s" : ""}</option>
      ))}
    </select>
    <textarea
      placeholder="Write your review..."
      value={comment}
      onChange={(e) => setComment(e.target.value)}
      required
      style={{ padding: "8px", minHeight: "80px" }}
    />
    <button type="submit" disabled={submitting} style={{ padding: "10px", fontWeight: "bold" }}>
      {submitting ? "Submitting..." : "Submit Review"}
    </button>
    {reviewError && <p style={{ color: "red" }}>{reviewError}</p>}
  </form>

  {reviews.length === 0 && <p>No reviews yet. Be the first!</p>}

  {reviews.map((r) => (
    <div key={r._id} style={{ borderBottom: "1px solid #ccc", padding: "10px 0" }}>
      <strong>{r.name}</strong> — {r.rating}★
      <p>{r.comment}</p>
    </div>
  ))}


</div>
<div style={{ padding: "40px" }}>
  <h2>Other Products</h2>
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(5, 1fr)",
      gap: "16px",
      marginTop: "16px",
    }}
  >
    {others.map((p) => (
      <div
        key={p._id}
        onClick={() => navigate(`/product/${p._id}`)}
        style={{
          border: "1px solid #000",
          borderRadius: "12px",
          padding: "10px",
          cursor: "pointer",
        }}
      >
        <img
          src={p.image}
          alt={p.title}
          style={{ width: "100%", height: "300px", objectFit: "cover", borderRadius: "6px" }}
        />
        <h3>{p.title}</h3>
        <p style ={{ objectFit:"cover", borderRadius: "8px" }}>₹{Number(p.price).toLocaleString("en-IN")}</p>
        <button 
        onClick={(e) => handleAddToCart(e, p._id)}
        style={{ marginTop: "8px", width: "100%", padding: "8px", cursor: "pointer" }}
        >
          Add to Cart
        </button>
      </div>
    ))}
  </div>
</div>


        </>
    )
}

export default ProductDetail;