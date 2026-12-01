import axios from "axios";

export const register = (userData) =>{
   return axios.post("http://localhost:5000/api/auth/signup",userData)
}

export const login = (userData) =>{
    return axios.post("http://localhost:5000/api/auth/signin",userData);
}