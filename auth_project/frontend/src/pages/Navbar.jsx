import { useState, useEffect } from "react";
import DropdownNavbar from "../components/DropdownNavbar";
import TopBrandBar from "../components/TopBar";
import { Link } from "react-router-dom";
import {useCart} from "../context/CartContext";
function Navbar() {
  const {cartCount} = useCart();
  const [showPanel, setShowPanel] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const[searchQuery,setSearchQuery] = useState("");
  const [user, setUser] = useState (() =>{
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if(token && userData) {
      return JSON.parse(userData);
    }
    return null;
  });

  const handelMouseEnter = () => {
    if (!showPanel) setShowPanel(true);
  };

  
  const handleClick = () => {
    setShowPanel(!showPanel);
  };
  const handleSearch = async () =>{
    try{
      const res = await axios.get(`/api/products?search=${searchQuery}`);
      console.log(res.data);
    }catch (err) {
      console.error(err);
    }
  };
  return (
    <>
      <TopBrandBar />
      <nav className="navbar">
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <i className="fa-solid fa-bars"></i>
        </button>
        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        <div className="home">
          <a href="/" className="nav-item">
            <i className="fa-solid fa-house"></i>
            <p>Home</p>
          </a>
            </div>
          <div className="search-bar">
            <form onSubmit = {(e) =>{
              e.preventDefault();
              handleSearch();
            }}>
              <input type="text" placeholder="What can we help you find? " value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              <i class="fa-solid fa-magnifying-glass"
              onClick={handleSearch}
              style={{cursor: "pointer"}}></i>

            </form>
          </div>
          <h1 className="logo">Crate&Barrel</h1>
          <div className="icon">
            {user ? (
              <div className="user-menu">
                <Link to="/profile">
                {user.profileImage ? (
                  <img src = {user.profileImage} alt ="Profile" className = "navbar-avatar-img"/>
                ) : (
                  <i className="fa-solid fa-user"></i>
                )}
                <p>{user.userName}</p>
                </Link>
                <button
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    setUser(null);
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <a href="/signup">
                <i className="fa-solid fa-user"></i>
              </a>
            )}
            <div
              className="location-wrapper"
              onMouseEnter={handelMouseEnter}
              // onMouseLeave={handelMouseLeave}
              onClick={handleClick}
            >
              <i
                class="fa-solid fa-location-dot"
                onMouseEnter={() => setShowPanel(true)}
              ></i>
              {showPanel && (
                <div className="location-panel">
                  <p>Share your location </p>
                  <button onClick={() => alert("Fetching current location ..")}>
                    Use Current location
                  </button>
                  <button onClick={() => setShowPanel(false)}>Close</button>
                </div>
              )}
            </div>

            <a href="/wishlist">
              <i class="fa-solid fa-heart"></i>
            </a>
            <a href="/cart" style={{ position: "relative" }}>
  <i className="fa-solid fa-cart-arrow-down"></i>
  {cartCount > 0 && (
    <span style={{
      position: "absolute", top: -8, right: -10,
      background: "#d9534f", color: "#fff", borderRadius: "50%",
      fontSize: 12, minWidth: 18, height: 18,
      display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      {cartCount}
    </span>
  )}
</a>
          </div>
      
        </div>
      </nav>
      <DropdownNavbar />
    </>
  );
}

export default Navbar;
