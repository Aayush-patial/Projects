import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const items = [
  ['dashboard','Dashboard','▦'],['users','Users','♙'],['sellers','Sellers','⌂'],['products','Products','▣'],['orders','Orders','🛒'],['returns','Returns','↩'],['analytics','Analytics','▥'],['audit','Audit Log','◷']
];
export default function AdminLayout({navigate,active,children}){
 const {user,logout}=useAuth(); const [open,setOpen]=useState(false);
 if(user?.role!=='admin') return <main className="admin-shell"><div className="admin-denied"><h1>Admin access required</h1><p>Please sign in with an administrator account.</p><button className="primary-btn" onClick={()=>navigate('/')}>Go to Store</button></div></main>;
 const go=(key)=>{setOpen(false);navigate(`/admin/${key}`)};
 return <div className="admin-shell"><aside className={`admin-sidebar ${open?'open':''}`}><div className="admin-brand"><span>SC</span><div><b>SmartCart</b><small>ADMIN CONSOLE</small></div></div><nav>{items.map(([key,label,icon])=><button className={active===key?'active':''} key={key} onClick={()=>go(key)}><span>{icon}</span>{label}</button>)}</nav><div className="admin-side-bottom"><button onClick={()=>navigate('/products')}>↗ View Store</button><button onClick={()=>{logout();navigate('/')}}>⇥ Logout</button></div></aside><button className="admin-mobile-toggle" onClick={()=>setOpen(!open)}>☰</button><section className="admin-main"><header className="admin-topbar"><div><small>SMARTCART / ADMIN</small><strong>{items.find(x=>x[0]===active)?.[1]||'Dashboard'}</strong></div><div className="admin-user"><span>{user.name?.charAt(0)?.toUpperCase()}</span><div><b>{user.name}</b><small>Administrator</small></div></div></header>{children}</section></div>
}
