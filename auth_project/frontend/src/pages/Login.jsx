import React,{useState} from "react";
import axios from "axios"
import { login } from "../../services/authService";

const Signin = () =>{
    const [email,setEmail] = useState("");
    const [password, setPassword] = useState("");
   

    const backendCall = async (e) =>{
        e.preventDefault(); //prevents page from reloading
        try{
            const res = await login ({email,password}); 
            localStorage.setItem("token",res.data.token);
            localStorage.setItem("user",JSON.stringify(res.data.data));
            alert("SignIn successfully");
            window.location.href = "/";
        }catch(err){
            console.log(err);
            alert(err.message || "SignIn failed")
        }

    }
    return (
        <>
        <div>
            <form className="sign" onSubmit={backendCall}>
                <input type="email" 
                placeholder="Enter your email"
                value={email}
                required
                onChange={(e) => setEmail(e.target.value)}>
                </input>
                <br /><br />
                <input type="password" 
                placeholder="Enter your password"
                value={password}
                required
                onChange={(e)=> setPassword(e.target.value)}></input>
                <br /><br />
                <button type="submit">Log In</button>
            </form>
        </div>

       
        </>
    )
}

export default Signin ;