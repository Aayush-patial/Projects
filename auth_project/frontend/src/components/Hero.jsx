import React from "react";
import { useNavigate } from "react-router-dom";

const Hero = () =>{
    const navigate = useNavigate();
    return (
        <>
        <section className="hero">
            <div className="hero-content">
                <h1>Style Your Space with Comfort</h1>
                <p>Discover premium furniture crafted for modern living.</p>
                <button className="shop-btn"onClick={()=>{navigate('/shop')}}> Shop Now</button>
            </div>
        </section>
        </>
    )
}

export default Hero;