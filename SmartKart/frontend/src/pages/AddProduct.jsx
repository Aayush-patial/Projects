import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { sellerApi } from '../services/api';
import Navbar from '../components/Navbar';

export default function AddProduct({navigate,onAuth,notify}) {
  const {token}=useAuth();
  const [f,setF]=useState({name:'',description:'',price:'',stock:'',category:'',brand:'',image:''});
  const [file,setFile]=useState(null); const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);try{
    let image=f.image.trim(); if(file){ const uploaded=await sellerApi.uploadImage(token,file); image=uploaded.image; }
    await sellerApi.createProduct(token,{...f,image,price:Number(f.price),stock:Number(f.stock)});
    notify?.('Product added successfully'); navigate('/seller/products');
  }catch(err){notify?.(err.message)}finally{setBusy(false)}};
  return <><Navbar navigate={navigate} onAuth={onAuth}/><main className="page"><h1>Add Product</h1><form className="seller-form" onSubmit={submit}>
    {Object.entries({name:'Product Name',description:'Description',price:'Price',stock:'Stock',category:'Category',brand:'Brand'}).map(([k,l])=><label key={k}>{l}{k==='description'?<textarea required value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>:<input required type={['price','stock'].includes(k)?'number':'text'} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>}</label>)}
    <label>Product Image <span className="field-optional">(JPG, PNG, WEBP or GIF • max 5MB)</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
    {file&&<div className="upload-preview"><img src={URL.createObjectURL(file)} alt="Selected product"/></div>}
    <label>Or Image URL <span className="field-optional">(optional)</span><input value={f.image} onChange={e=>setF({...f,image:e.target.value})} placeholder="https://..."/></label>
    <button type="submit" disabled={busy}>{busy?'Uploading...':'Create Product'}</button>
  </form></main></>;
}
