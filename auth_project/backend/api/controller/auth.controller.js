import { Auth } from "../model/auth.Schema.js";
import jwt from "jsonwebtoken";

export const signup = async (req, res, next) => {
  try {
    const { userName, email, password } = req.body;

    if (!userName || !email || !password) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    const isUserExist = await Auth.findOne({ email });

    if (isUserExist) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const user = await Auth.create({
      userName,
      email,
      password,
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      message: "User created successfully",
      token,
      data: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
      },
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};


export const signin = async (req,res,next)=>{
  try{
    const {email,password} = req.body;
    if(!email || !password){
      return res.status(400).json({
        message: "Please fill all the required fields"
      });
    };

    const  user = await Auth.findOne({email});

    if(!user){
      return res.status(400).json({
        message:"User not found"
      });
    }

    if(user.password !== password){
      return res.status(400).json({
        message: "Incorrect password"
    });
  }

  const token = jwt.sign({id:user._id},process.env.JWT_SECRET,{
    expiresIn: "7d"
  });

     return res.status(200).json({
      message: "User logged in successfully",
      token,
       data: {
        _id: user._id,
        userName:user.userName,
        email: user.email
      },
     });

  }catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
}


