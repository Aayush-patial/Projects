import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { sellerApi } from '../services/api';
import Navbar from '../components/Navbar';
import { formatPrice } from '../utils/format';

const stockState = stock => Number(stock) <= 0 ? ['Out of Stock','stock-danger'] : Number(stock) <= 5 ? ['Low Stock','stock-warning'] : ['Healthy','stock-good'];

export default function SellerProducts({navigate,onAuth,notify}) {
  const {token,user}=useAuth(); const [products,setProducts]=useState([]); const [search,setSearch]=useState(''); const [loading,setLoading]=useState(true);
  const load=()=>{if(!token)return;setLoading(true);sellerApi.products(token).then(d=>setProducts(d.products||d)).catch(e=>notify?.(e.message)).finally(()=>setLoading(false));};
  useEffect(load,[token]);
  const filtered=useMemo(()=>products.filter(p=>`${p.name} ${p.brand||''} ${p.category||''}`.toLowerCase().includes(search.toLowerCase())),[products,search]);
  const remove=async id=>{if(!window.confirm('Delete this product? This action cannot be undone.'))return;try{await sellerApi.deleteProduct(token,id);setProducts(v=>v.filter(p=>p._id!==id));notify?.('Product deleted successfully');}catch(e){notify?.(e.message)}};
  return <><Navbar navigate={navigate} onAuth={onAuth}/><main className="page seller-products-page">
    <div className="page-header seller-page-heading"><div><span className="seller-eyebrow">CATALOG</span><h1>My Products</h1><p>Manage the products listed in your SmartCart store.</p></div><button onClick={()=>navigate('/seller/add-product')}>+ Add Product</button></div>
    <div className="seller-toolbar"><div className="seller-search"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..."/></div><span className="seller-count">{filtered.length} of {products.length} products</span></div>
    {loading?<div className="seller-loading"><div className="loader-dot"/><p>Loading products...</p></div>:filtered.length===0?<div className="seller-empty"><div className="empty-icon">□</div><h2>{search?'No products found':'No products yet'}</h2><p>{search?'Try another search term.':'Add your first product to start selling.'}</p>{!search&&<button className="primary-btn" onClick={()=>navigate('/seller/add-product')}>Add Product</button>}</div>:<div className="seller-products-table">
      <div className="seller-table-head"><span>PRODUCT</span><span>PRICE</span><span>STOCK</span><span>STATUS</span><span>ACTIONS</span></div>
      {filtered.map(p=>{const [label,cls]=stockState(p.stock);return <div className="seller-table-row" key={p._id}>
        <div className="seller-product-main"><div className="seller-product-image">{p.image?<img src={p.image} alt="" onError={e=>{e.currentTarget.style.display='none'}}/>:<span>{p.emoji||'🛍️'}</span>}</div><div><strong>{p.name}</strong><small>{p.brand||p.category||'General'}</small></div></div>
        <strong>{formatPrice(p.price)}</strong><span>{p.stock}</span><span className={`stock-pill ${cls}`}>{label}</span>
        <div className="seller-row-actions"><button onClick={()=>navigate(`/seller/edit-product/${p._id}`)}>Edit</button><button className="danger-btn" onClick={()=>remove(p._id)}>Delete</button></div>
      </div>})}
    </div>}
  </main></>;
}
