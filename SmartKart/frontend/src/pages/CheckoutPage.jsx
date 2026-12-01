import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi, couponApi } from '../services/api';
import { formatPrice } from '../utils/format';

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-razorpay]');
    if (existing) {
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', () => reject(new Error('Razorpay could not load. Check your internet connection.')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT;
    script.async = true;
    script.dataset.razorpay = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Razorpay could not load. Check your internet connection or browser extensions.'));
    document.body.appendChild(script);
  });
}

export default function CheckoutPage({ navigate, onAuth, notify }) {
  const { cart, total, clear } = useCart();
  const { user, token } = useAuth();
  const [method, setMethod] = useState('cod');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ name: user?.name || '', phone: '', address: '', city: '', state: '', pincode: '' });
  const [couponInput, setCouponInput] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponMessage, setCouponMessage] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount }

  const FREE_SHIPPING_THRESHOLD = 999;
  const FLAT_SHIPPING_FEE = 49;
  const shippingEstimate = total >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const discountEstimate = appliedCoupon?.discount || 0;
  const estimatedTotal = Math.max(total - discountEstimate + shippingEstimate, 0);

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    setCouponMessage('');
    try {
      const result = await couponApi.validate({ code: couponInput.trim(), subtotal: total });
      setAppliedCoupon(result.coupon);
      setCouponMessage(`Coupon ${result.coupon.code} applied.`);
    } catch (error) {
      setAppliedCoupon(null);
      setCouponMessage(error.message);
    } finally {
      setCouponBusy(false);
    }
  };

  const removeCoupon = () => { setAppliedCoupon(null); setCouponInput(''); setCouponMessage(''); };

  useEffect(() => {
    if (user) setForm((current) => ({ ...current, name: user.name }));
  }, [user]);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!user) return onAuth('login');
    if (!cart.length) return navigate('#/cart');

    setBusy(true);
    setMessage('');
    let createdOrderId = '';

    const abandonCreatedOrder = async () => {
      if (!createdOrderId || method !== 'razorpay') return;
      try { await orderApi.abandonPayment(token, createdOrderId); } catch { /* original payment error is more useful to the customer */ }
      createdOrderId = '';
    };

    try {
      const result = await orderApi.create(token, {
        items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
        shippingAddress: form,
        paymentMethod: method,
        couponCode: appliedCoupon?.code || undefined,
      });
      createdOrderId = result.order?._id || '';

      if (method === 'cod') {
        clear();
        notify('Order placed successfully.');
        navigate('#/orders');
        return;
      }

      if (!result.razorpay?.keyId || !result.razorpay?.orderId) {
        throw new Error('Razorpay is not configured correctly. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.');
      }

      await loadRazorpay();
      if (!window.Razorpay) throw new Error('Razorpay checkout is unavailable in this browser.');

      const options = {
        key: result.razorpay.keyId,
        amount: result.razorpay.amount,
        currency: result.razorpay.currency || 'INR',
        name: 'SmartCart',
        description: `SmartCart order ${String(result.order._id).slice(-8)}`,
        order_id: result.razorpay.orderId,
        prefill: { name: form.name, email: user.email, contact: form.phone },
        theme: { color: '#171717' },
        handler: async (response) => {
          try {
            await orderApi.verifyPayment(token, {
              orderId: result.order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            createdOrderId = '';
            clear();
            notify('Payment successful. Order confirmed.');
            navigate('#/orders');
          } catch (error) {
            setMessage(error.message);
          } finally {
            setBusy(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await abandonCreatedOrder();
            setBusy(false);
            setMessage('Payment window closed. The unpaid order was cancelled. You can try again.');
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', async (response) => {
        await abandonCreatedOrder();
        setMessage(response.error?.description || 'Payment failed. You can try again.');
        setBusy(false);
      });
      razorpay.open();
    } catch (error) {
      await abandonCreatedOrder();
      setMessage(error.message);
      setBusy(false);
    }
  };

  if (!cart.length) return (
    <div className="app">
      <Navbar navigate={navigate} onAuth={onAuth} />
      <div className="empty-panel checkout-empty"><h2>Your cart is empty</h2><button className="primary-btn" onClick={() => navigate('#/products')}>Browse products</button></div>
    </div>
  );

  return (
    <div className="app">
      <Navbar navigate={navigate} onAuth={onAuth} />
      <section className="checkout-page">
        <div className="page-title"><span className="eyebrow">SECURE CHECKOUT</span><h1>Complete your order</h1><p>Enter delivery details and choose how you want to pay.</p></div>
        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={submit}>
            <div className="checkout-card">
              <h2>Delivery address</h2>
              <div className="form-grid">
                <label>Full name<input name="name" value={form.name} onChange={change} required /></label>
                <label>Phone<input name="phone" value={form.phone} onChange={change} required pattern="[0-9]{10}" inputMode="numeric" placeholder="10 digit number" /></label>
                <label className="wide">Address<textarea name="address" value={form.address} onChange={change} required rows="3" /></label>
                <label>City<input name="city" value={form.city} onChange={change} required /></label>
                <label>State<input name="state" value={form.state} onChange={change} required /></label>
                <label>Pincode<input name="pincode" value={form.pincode} onChange={change} required pattern="[0-9]{6}" inputMode="numeric" /></label>
              </div>
            </div>
            <div className="checkout-card">
              <h2>Payment method</h2>
              <div className="payment-options">
                <label className={`payment-option ${method === 'cod' ? 'selected' : ''}`}><input type="radio" name="payment" checked={method === 'cod'} onChange={() => setMethod('cod')} /><span><strong>Cash on Delivery</strong><small>Pay when your order arrives</small></span></label>
                <label className={`payment-option ${method === 'razorpay' ? 'selected' : ''}`}><input type="radio" name="payment" checked={method === 'razorpay'} onChange={() => setMethod('razorpay')} /><span><strong>Razorpay</strong><small>UPI, cards, net banking & wallets</small></span></label>
              </div>
              {method === 'razorpay' && <p className="razorpay-note">Test mode is safe for development. The Razorpay checkout opens after your order is created on the server.</p>}
              {message && <div className="form-message" role="alert">{message}</div>}
              {!user && <div className="login-note">Please log in before placing an order. <button type="button" onClick={() => onAuth('login')}>Log in</button></div>}
              <button className="primary-btn full" disabled={busy}>{busy ? (method === 'razorpay' ? 'Opening secure payment…' : 'Placing order…') : method === 'razorpay' ? 'Pay securely with Razorpay' : 'Place COD order'}</button>
            </div>
          </form>
          <aside className="summary checkout-summary">
            <h3>Your order</h3>
            {cart.map((item) => <div className="checkout-line" key={item.id}><span>{item.name} × {item.quantity}</span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}
            <div className="checkout-card coupon-card">
              <label>Coupon code
                <div className="coupon-row">
                  <input value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder="e.g. SAVE10" disabled={Boolean(appliedCoupon)} />
                  {appliedCoupon
                    ? <button type="button" onClick={removeCoupon}>Remove</button>
                    : <button type="button" onClick={applyCoupon} disabled={couponBusy || !couponInput.trim()}>{couponBusy ? 'Checking…' : 'Apply'}</button>}
                </div>
              </label>
              {couponMessage && <p className={appliedCoupon ? 'coupon-success' : 'coupon-error'}>{couponMessage}</p>}
            </div>
            <div className="checkout-line"><span>Subtotal</span><strong>{formatPrice(total)}</strong></div>
            {discountEstimate > 0 && <div className="checkout-line"><span>Discount</span><strong>-{formatPrice(discountEstimate)}</strong></div>}
            <div className="checkout-line"><span>Shipping</span><strong>{shippingEstimate === 0 ? 'Free' : formatPrice(shippingEstimate)}</strong></div>
            <div className="summary-total"><span>Total</span><strong>{formatPrice(estimatedTotal)}</strong></div>
          </aside>
        </div>
      </section>
    </div>
  );
}
