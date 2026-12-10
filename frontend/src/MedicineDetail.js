import React, { useState, useEffect } from 'react';

import { useParams, useNavigate } from 'react-router-dom';

import api from './api';

import { loadCart, saveCart, boxesInCart } from './cart';

import {

    BOX, STRIP, defaultUnit, isSyrup, stockUnit, unitPrice, boxesFor,

    money, isExpired, boxCount, imageSrc, fallbackImage

} from './pricing';



function MedicineDetail() {

    let { id } = useParams();

    let navigate = useNavigate();



    const [medicine, setMedicine] = useState(null);

    const [loading, setLoading] = useState(true);

   

    const [quantity, setQuantity] = useState('1');

    const [unitType, setUnitType] = useState('');

    const [cartItems, setCartItems] = useState(loadCart());

    const [cartMessage, setCartMessage] = useState('');



    useEffect(() => {

        async function getMedicineData() {

            try {

                let res = await api.get('/view_medicines');

                let allData = res.data;

                let foundMed = null;



                for (let i = 0; i < allData.length; i++) {

                    if (allData[i]._id === id) {

                        foundMed = allData[i];

                    }

                }



                setMedicine(foundMed);

                if (foundMed) {

                    let initialUnit = defaultUnit(foundMed);

                    setUnitType(initialUnit);

                }

                setLoading(false);

            } catch (error) {

                console.log("error getting medicine details", error);

                setLoading(false);

            }

        }



        getMedicineData();

    }, [id]);



    function flash(message) {

        setCartMessage(message);

        setTimeout(() => setCartMessage(''), 2000);

    }



    function addToCart() {

        let qty = parseInt(quantity);

       

        if (!qty || qty <= 0) {

            alert('Please enter a valid quantity first!');

            return false;

        }



        let unit = unitType;

        if (!unit) {

            unit = defaultUnit(medicine);

        }



        let currentCartBoxes = boxesInCart(cartItems, medicine);

        let addingBoxes = boxesFor(medicine, unit, qty);

        let totalNeeded = currentCartBoxes + addingBoxes;



        if (totalNeeded > medicine.quantity) {

            alert('Not enough stock available');

            return false;

        }



        let itemPrice = unitPrice(medicine, unit);



        let newItem = {

            medId: medicine._id,

            name: medicine.name,

            batch: medicine.batchNumber,

            image: medicine.image,

            unit: unit,

            qty: qty,

            price: itemPrice

        };



        let tempCart = [];

        for (let i = 0; i < cartItems.length; i++) {

            tempCart.push(cartItems[i]);

        }

       

        let itemFound = false;



        for (let i = 0; i < tempCart.length; i++) {

            if (tempCart[i].medId === newItem.medId && tempCart[i].unit === newItem.unit) {

                tempCart[i].qty = tempCart[i].qty + qty;

                itemFound = true;

            }

        }



        if (itemFound === false) {

            tempCart.push(newItem);

        }



        setCartItems(tempCart);

        saveCart(tempCart);

        setQuantity('1'); // reset quantity after adding

        return true;

    }



    function handleAddToCart() {

        let added = addToCart();

        if (added === true) {

            flash('Item added to cart!');

        }

    }



    function handleBuyNow() {

        let added = addToCart();

        if (added === true) {

            navigate('/cart');

        }

    }



    if (loading === true) {

        return <div style={{ padding: '40px', textAlign: 'center', fontSize: '18px' }}>Loading medicine details...</div>;

    }



    if (!medicine) {

        return (

            <div style={{ padding: '40px', textAlign: 'center' }}>

                <h2>Medicine not found!</h2>

                <button onClick={() => navigate('/customer?tab=Shop')} style={btnStyleSecondary}>Go Back</button>

            </div>

        );

    }



    let isLiquid = isSyrup(medicine);

    let medImage = imageSrc(medicine.image);



    return (

        <div style={{ padding: '20px', fontFamily: 'Poppins, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>

          

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', maxWidth: '1000px', margin: '0 auto 20px auto' }}>

                <button onClick={() => navigate('/customer?tab=Shop')} style={btnStyleSecondary}>

                    ← Back to Shop

                </button>

                <button onClick={() => navigate('/cart')} style={btnStylePrimary}>

                    🛒 Cart ({cartItems.length})

                </button>

            </div>



            {cartMessage && (

                <div style={{ maxWidth: '1000px', margin: '0 auto 15px auto', backgroundColor: '#d1fae5', color: '#065f46', padding: '12px', borderRadius: '6px', textAlign: 'center', fontWeight: 'bold', border: '1px solid #10b981' }}>

                    {cartMessage}

                </div>

            )}



            

            <div style={{ display: 'flex', flexWrap: 'wrap', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', maxWidth: '1000px', margin: '0 auto', overflow: 'hidden', border: '1px solid #e2e8f0' }}>

               

                <div style={{ flex: '1 1 400px', padding: '40px', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f1f5f9' }}>

                    <img

                        src={medImage}

                        alt={medicine.name}

                        onError={fallbackImage}

                        style={{ maxWidth: '100%', maxHeight: '350px', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}

                    />

                </div>



                {/* Right Side: Details & Actions */}

                <div style={{ flex: '1 1 400px', padding: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>

                   

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>

                        <span style={{ backgroundColor: '#e0e7ff', color: '#4f46e5', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 'bold' }}>

                            Batch: {medicine.batchNumber || 'N/A'}

                        </span>

                        <span style={{ backgroundColor: isExpired(medicine.expiryDate) ? '#fee2e2' : '#dcfce7', color: isExpired(medicine.expiryDate) ? '#ef4444' : '#16a34a', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 'bold' }}>

                            Exp: {medicine.expiryDate}

                        </span>

                    </div>



                    <h1 style={{ margin: '0 0 10px 0', fontSize: '32px', color: '#1e293b' }}>{medicine.name}</h1>

                   

                    <p style={{ margin: '0 0 20px 0', color: '#64748b', fontSize: '16px' }}>

                        {isLiquid ? `Syrup · ${medicine.bottleSizeMl}ml` : 'Tablets'}

                    </p>



                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '15px', marginBottom: '20px' }}>

                        <h2 style={{ margin: 0, fontSize: '28px', color: '#10b981' }}>

                            Rs. {money(unitPrice(medicine, unitType || defaultUnit(medicine)))}

                        </h2>

                        <span style={{ color: '#64748b', fontSize: '14px' }}>

                            {boxCount(medicine.quantity)} {stockUnit(medicine)} In Stock

                        </span>

                    </div>



                    <hr style={{ borderColor: '#f1f5f9', width: '100%', margin: '0 0 20px 0' }} />



                    <div style={{ marginBottom: '25px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>

                      

                        <div style={{ flex: 1, minWidth: '150px' }}>

                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: '#334155' }}>Select Packaging</label>

                            {isLiquid ? (

                                <div style={{ padding: '12px', backgroundColor: '#f1f5f9', borderRadius: '8px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 'bold', color: '#475569' }}>

                                    Per Bottle

                                </div>

                            ) : (

                                <select

                                    value={unitType}

                                    onChange={(e) => setUnitType(e.target.value)}

                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '15px', cursor: 'pointer' }}

                                >

                                    <option value={BOX}>Full Box</option>

                                    <option value={STRIP}>Strip (Pata)</option>

                                </select>

                            )}

                        </div>




                        <div style={{ width: '100px' }}>

                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: '#334155' }}>Quantity</label>

                            <input

                                type="number"

                                min="1"

                                value={quantity}

                                onChange={(e) => setQuantity(e.target.value)}

                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '15px', textAlign: 'center' }}

                            />

                        </div>

                    </div>




                    <div style={{ display: 'flex', gap: '15px' }}>

                        <button onClick={handleBuyNow} style={{ flex: 1, backgroundColor: '#10b981', color: 'white', padding: '14px', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.2)' }}>

                            Buy Now

                        </button>

                        <button onClick={handleAddToCart} style={{ flex: 1, backgroundColor: '#f59e0b', color: 'white', padding: '14px', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 6px rgba(245, 158, 11, 0.2)' }}>

                            Add to Cart

                        </button>

                    </div>



                    {medicine.description && (

                        <div style={{ marginTop: '30px' }}>

                            <h4 style={{ margin: '0 0 10px 0', color: '#334155' }}>Description:</h4>

                            <p style={{ margin: 0, color: '#64748b', lineHeight: '1.6', fontSize: '14px' }}>{medicine.description}</p>

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

}


let btnStyleSecondary = {

    backgroundColor: '#cbd5e1',

    color: '#334155',

    border: 'none',

    padding: '10px 20px',

    borderRadius: '6px',

    cursor: 'pointer',

    fontWeight: 'bold',

    fontSize: '14px'

};



let btnStylePrimary = {

    backgroundColor: '#10b981',

    color: 'white',

    border: 'none',

    padding: '10px 20px',

    borderRadius: '6px',

    cursor: 'pointer',

    fontWeight: 'bold',

    fontSize: '14px'

};



export default MedicineDetail; 