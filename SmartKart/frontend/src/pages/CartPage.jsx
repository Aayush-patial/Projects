import Navbar from '../components/Navbar'; import CartSection from '../components/CartSection';
export default function CartPage({ navigate, onAuth, notify }) { return <div className="app"><Navbar navigate={navigate} onAuth={onAuth}/><CartSection navigate={navigate} notify={notify}/></div>; }
