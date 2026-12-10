import React, { useState, useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import api, { errorText } from './api';

import { loadCart, saveCart, boxesInCart, cartTotal } from './cart';

import { money, boxesFor, imageSrc, fallbackImage } from './pricing';

import './Cart.css';



function CartPage() {

    const [medicines, setMedicines] = useState([]);

    const [cartItems, setCartItems] = useState(loadCart);

    const [phone, setPhone] = useState('');

    const [address, setAddress] = useState('');

    const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');

    const [placing, setPlacing] = useState(false);

    const navigate = useNavigate();

    const userEmail = localStorage.getItem('email') || '';



    useEffect(() => {

        fetchMedicines();

    }, []);



    const fetchMedicines = async () => {

        try {

            const res = await api.get('/view_medicines');

            setMedicines(res.data);

        } catch (error) {

            console.log(error);

        }

    };



    const updateCart = (items) => {

        setCartItems(items);

        saveCart(items);

    };



    const removeItem = (item) => {

        updateCart(cartItems.filter(i => i !== item));

    };



    const changeQty = (item, delta) => {

        const next = item.qty + delta;

        if (next < 1) {

            removeItem(item);

            return;

        }



        const med = medicines.find(m => m._id === item.medId);

        if (!med) {

            alert('This medicine is no longer available');

            return;

        }

        if (boxesInCart(cartItems, med, item) + boxesFor(med, item.unit, next) > med.quantity + 0.0001) {

            alert('Not enough stock available');

            return;

        }



        updateCart(cartItems.map(i => (i === item ? { ...i, qty: next } : i)));

    };



    const handlePlaceOrder = async (e) => {

        e.preventDefault();

        setPlacing(true);



        const placed = [];

        let failure = '';



        for (const item of cartItems) {

            try {

                await api.post('/add_order', {

                    medicineId: item.medId,

                    unit: item.unit,

                    quantity: item.qty,

                    phone,

                    address,

                    paymentMethod

                });

                placed.push(item);

            } catch (error) {

                failure = `${item.name}: ${errorText(error, 'Error placing order')}`;

                break;

            }

        }



        updateCart(cartItems.filter(i => !placed.includes(i)));

        setPlacing(false);



        if (failure) {

            alert(`${placed.length} order(s) placed. Could not place: ${failure}`);

            fetchMedicines();

            return;

        }



        alert('Order Placed Successfully!');

        navigate('/customer?tab=Orders');

    };



    return (

        <div className="cart-page">

            <header className="cart-top">

                <span className="cart-brand">Pharma<span>Sync</span></span>

                <button className="cart-back" onClick={() => navigate('/customer?tab=Shop')}>

                    Continue Shopping

                </button>

            </header>



            <div className="cart-wrap">

                <h2>Shopping Cart</h2>



                {cartItems.length === 0 ? (

                    <div className="cart-card cart-empty">

                        <p>Your cart is empty.</p>

                        <button className="cart-submit" onClick={() => navigate('/customer?tab=Shop')}>

                            Browse Medicines

                        </button>

                    </div>

                ) : (

                    <div className="cart-layout">

                        <div className="cart-card">

                            {cartItems.map((item) => (

                                <div className="cart-line" key={`${item.medId}-${item.unit}`}>

                                    <img src={imageSrc(item.image)} alt={item.name} onError={fallbackImage} />

                                    <div className="info">

                                        <strong>{item.name}</strong><br />

                                        <small>{item.unit} · {money(item.price)} each</small>

                                    </div>

                                    <div className="qty-box">

                                        <button className="qty-btn" onClick={() => changeQty(item, -1)}>-</button>

                                        <span>{item.qty}</span>

                                        <button className="qty-btn" onClick={() => changeQty(item, 1)}>+</button>

                                    </div>

                                    <strong className="line-total">{money(item.price * item.qty)}</strong>

                                    <button className="cart-remove" onClick={() => removeItem(item)}>Remove</button>

                                </div>

                            ))}

                        </div>



                        <form className="cart-card cart-summary" onSubmit={handlePlaceOrder}>

                            <h3>Order Summary</h3>

                            <div className="summary-row">

                                <span>Items</span>

                                <span>{cartItems.length}</span>

                            </div>

                            <div className="summary-row summary-total">

                                <span>Total</span>

                                <span>{money(cartTotal(cartItems))}</span>

                            </div>



                            <label>Customer Email</label>

                            <input type="email" value={userEmail} readOnly />



                            <label>Phone Number</label>

                            <input

                                type="text"

                                placeholder="0300-1234567"

                                pattern="[0-9+\- ]{10,15}"

                                title="Enter a valid phone number"

                                value={phone}

                                onChange={(e) => setPhone(e.target.value)}

                                required

                            />



                            <label>Delivery Address</label>

                            <input

                                type="text"

                                placeholder="House, Street, Area, City"

                                value={address}

                                onChange={(e) => setAddress(e.target.value)}

                                required

                            />



                            <label>Payment Method</label>

                            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>

                                <option value="Cash on Delivery">Cash on Delivery</option>

                                <option value="Online Banking / Card">Online Banking / Card</option>

                            </select>



                            <button type="submit" className="cart-submit" disabled={placing}>

                                {placing ? 'Placing Order...' : 'Place Order'}

                            </button>

                        </form>

                    </div>

                )}

            </div>

        </div>

    );

}



export default CartPage; 