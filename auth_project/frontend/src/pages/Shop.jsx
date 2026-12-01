import React from "react";

import sofa from "../assets/sofa.jpeg";
import bed from "../assets/bed.jpg";
import dining from "../assets/Dining_table.jpg";
import wall from "../assets/wall_decor.jpg";
import office_Chair from "../assets/office_chair.jpg"
import bookShelf from "../assets/book_shelf.jpg"
import coffee from "../assets/coffee_table.jpg"
import tv_unit from "../assets/tv_unit.jpg"
import recliner from "../assets/Recliner_sofa.jpg"
import wardrobe from "../assets/Wardrobe.jpg"
import studyDesk from "../assets/Study_desk.jpeg"
import side_table from "../assets/side_table.jpeg"
import mirrorFrame from '../assets/mirror_frame.jpeg'
import shoeRack from "../assets/shoe_rack.jpg"
import kidsTable from "../assets/kids_table.jpeg"
import rockingChair from "../assets/rocking_chair.jpeg"
import glassTable from "../assets/glass_table.jpeg"
import bedsideLamp from "../assets/bedside_lamp.jpg"
import curtains from "../assets/curtains_set.jpg"
import kitchen_cabinet from '../assets/kitchen_cabinet.jpeg'
import outdoorChair from "../assets/outdoor_chair.jpeg"
import gardenTable from "../assets/garden_table.jpg"
import wallClock from "../assets/wall_clock.jpg"
import beanBag from "../assets/bean_bag.jpg"
import tvStand from "../assets/tv_stand.jpg"
import diningChair from "../assets/dining_chair.jpg"
import floorRug from "../assets/floor_rug.jpg"
import drawers from "../assets/drawers.jpg"
import wallShelf from '../assets/wall_shelf.jpeg'
import pedantLight from "../assets/pedant_light.jpg"

const products = [
  {
    id: 1,
    name: "Modern Sofa",
    price: "₹ 25000",
    category: "Living Room",
    image: sofa,
  },
  {
    id: 2,
    name: "Wooden Bed",
    price: "Rs.40000",
    category: "Bedroom",
    image: bed,
  },
  {
    id: 3,
    name: "Dining Table Set",
    price: "Rs.32000",
    category: "Dining",
    image: dining,
  },
  {
    id: 4,
    name: "Wall Decor Frame",
    price: "Rs.5000",
    category: "Decor",
    image: wall,
  },
  {
    id: 5,
    name: "Office Chair",
    price: "Rs.12000",
    category: "Office",
    image:office_Chair,
  },
  {
    id: 6,
    name: "Bookshelf",
    price: "Rs.8000",
    category: "Storage",
    image:bookShelf,
  },
  {
    id: 7,
    name: "Coffee Table",
    price: "Rs.9000",
    category: "Living Room",
    image:coffee
  },
  {
    id: 8,
    name: "TV Unit",
    price: "Rs.15000",
    category: "Living Room",
    image: tv_unit
  },
  {
    id: 9,
    name: "Recliner Sofa",
    price: "Rs.35000",
    category: "Living Room",
    image: recliner
  },
  {
    id: 10,
    name: "Wardrobe",
    price: "Rs.28000",
    category: "Bedroom",
    image: wardrobe
  },
  {
    id: 11,
    name: "Study Desk",
    price: "Rs.10000",
    category: "Office",
    image: studyDesk
  },
  {
    id: 12,
    name: "Side Table",
    price: "Rs.6000",
    category: "Living Room",
    image: side_table
  },
  {
    id: 13,
    name: "Mirror Frame",
    price: "Rs.4500",
    category: "Decor",
    image:mirrorFrame
  },
  {
    id: 14,
    name: "Shoe Rack",
    price: "Rs.7000",
    category: "Storage",
    image:shoeRack
  },
  {
    id: 15,
    name: "Kids Study Table",
    price: "Rs.8500",
    category: "Kids",
    image: kidsTable
  },
  {
    id: 16,
    name: "Rocking Chair",
    price: "Rs.11000",
    category: "Living Room",
    image:rockingChair
  },
  {
    id: 17,
    name: "Glass Dining Table",
    price: "Rs.30000",
    category: "Dining",
    image:glassTable
  },
  {
    id: 18,
    name: "Bedside Lamp",
    price: "Rs.3500",
    category: "Lighting",
    image: bedsideLamp
  },
  {
    id: 19,
    name: "Curtains Set",
    price: "Rs.4000",
    category: "Decor",
    image: curtains
  },
  {
    id: 20,
    name: "Kitchen Cabinet",
    price: "Rs.22000",
    category: "Kitchen",
    image: kitchen_cabinet
  },
  {
    id: 21,
    name: "Outdoor Chair",
    price: "Rs.9500",
    category: "Outdoor",
    image: outdoorChair
  },
  {
    id: 22,
    name: "Garden Table",
    price: "Rs.12000",
    category: "Outdoor",
    image: gardenTable
  },
  {
    id: 23,
    name: "Wall Clock",
    price: "Rs.3000",
    category: "Decor",
    image:wallClock
  },
  {
    id: 24,
    name: "Bean Bag",
    price: "Rs.5500",
    category: "Living Room",
    image: beanBag
  },
  {
    id: 25,
    name: "TV Stand",
    price: "Rs.13000",
    category: "Living Room",
    image: tvStand
  },
  {
    id: 26,
    name: "Dining Chair",
    price: "Rs.7000",
    category: "Dining",
    image: diningChair
  },
  {
    id: 27,
    name: "Floor Rug",
    price: "Rs.6000",
    category: "Decor",
    image: floorRug
  },
  {
    id: 28,
    name: "Bookshelf with Drawers",
    price: "Rs.15000",
    category: "Storage",
    image:drawers
  },
  {
    id: 29,
    name: "Wall Shelf",
    price: "Rs.5000",
    category: "Storage",
    image: wallShelf
  },
  {
    id: 30,
    name: "Pendant Light",
    price: "Rs.7500",
    category: "Lighting",
    image: pedantLight
  },
];

const Shop = () => {
  return (
    <>
      <div className="shop-container">
        <h2>Explore Our Furniture Collections</h2>
        <div className="product-grid">
          {products.map((item) => (
            <div key={item.id} className="product-card">
              <img src={item.image} alt={item.name}></img>
              <h3>{item.name}</h3>
              <p>{item.price}</p>
              <button className="buy-btn">Add to Cart</button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Shop;
