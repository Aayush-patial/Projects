import { Product } from "../model/product.schema.js";
//Fetching of products :

export const getAllProducts = async(req,res) =>{
  try {
    const products = await Product.find().sort({createdAt: -1}); //Arrange the products according to the time order 
    res.status(200).json(products);
  } catch (err){
    console.error("Error fetching products",err.message);
    res.status(500).json({error : err.message});
  }
};

export const addProduct = async (req,res) =>{
  try{
    const {title, price,image} = req.body;

    if(!title || !price || !image){
      return res.status(500).json({error: "Please enter the required fields"});
    }

    const newProduct = new Product ({title, price, image});
    await newProduct.save();
    res.status(201).json(newProduct);
  }catch(err){
    console.error("Error adding product",err.message);
    res.status(500).json({error: err.message});
  }
}

export const getProductById = async (req, res) =>{
  try {
    const {id} = req.params;
    const product = await Product.findById(id);

    if(!product) {
      return res.status(404).json({error:"Product does not exist"});
    }

    res.status(200).json(product);
   } catch (err){
    console.error("Error fetching products",err.message);
    res.status(500).json({error: err.message});
   }
};

export const updateProduct = async (req,res) =>{
  try{
    const {id} = req.params;
    const {title, price, image} = req.body;

    if(!title || !price || !image){
      return res.status(500).json({error: "Please enter the required fields"});
    }

    const updateProduct = await Product.findByIdAndUpdate(
      id,
      {title,price,image},
      {new :true ,runValidators:true}
    );

    if(!updateProduct){
      return res.status(404).json({error: "Product does not exist"});
    }
    res.status(200).json(updateProduct);
  } catch (err){
    console.error("Error updating product",err.message);
    res.status(500).json({error: err.message});
  }
};

export const deleteProduct = async (req,res) =>{
  try{
    const {id} = req.params;
    const deletedProduct = await Product.findByIdAndDelete(id);

    if(!deletedProduct){
      return res.status(404).json({error: "Product does not exist"});
    }
    res.status(200).json({message: "Product deleted successfully"});
  } catch (err){
    console.error("Error deleting product",err.message);
    res.status(500).json({error: err.message});
  }
};
