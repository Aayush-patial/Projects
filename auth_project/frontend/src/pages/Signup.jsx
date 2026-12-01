import axios from "axios";
import { useState } from "react";
import { Link} from "react-router-dom";
import { register } from "../../services/authService";


const Signup = () => {
  const [userName, setuserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const backendCall = async (e) => {
    e.preventDefault();
    try {
      const res = await register({userName,email,password});
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user",JSON.stringify(res.data.data));
      alert("SignUp successfully");
      window.location.href = "/";
      
    } catch (err) {
      console.log(err);
      alert(err.message || "signup failed");
    }
  };
  return (
    <>
      <form className="sign" onSubmit={ backendCall }>
        <input
          type="text"
          placeholder="Enter your Username"
          value={userName}
          onChange={(e) => setuserName(e.target.value)}
          required
        />
        <br />
        <br />
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <br />
        <br />
        <input
          type="password"
          placeholder="Create your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <br />
        <br />
        <button type="submit">Create Account</button>
      </form>

      <Link to= "/signin" className="create-account-btn">
       Already have an account ?
      </Link>
    </>
  );
};

export default Signup;
