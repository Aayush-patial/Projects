import axios from "axios";

const API_BASE = "http://localhost:5000/api/cart";

const authHeaders = () =>({
    headers : {Authorization : `Bearer ${localStorage.getItem("token")}`},
});

export const getCart =  () => axios.get(API_BASE , authHeaders());

export const addToCart = (productId , quantity = 1) => 
axios.post(`${API_BASE}/add`, {productId , quantity} , authHeaders());

export const updateCartItem = (productId , quantity) => 
axios.put(`${API_BASE}/update/${productId}`, {quantity} , authHeaders());

export const removeFromCart = (productId) =>
    axios.delete(`${API_BASE}/remove/${productId}`, authHeaders());