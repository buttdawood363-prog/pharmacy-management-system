import React, { useState, useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import api from './api';

import { loadCart, saveCart, boxesInCart } from './cart';

import {

    BOX, STRIP, defaultUnit, isSyrup, stockUnit, unitPrice, boxesFor,

    money, isExpired, boxCount, imageSrc, fallbackImage

} from './pricing';
import './Shop.css';

function CustomerShop({ search = '' }) {

    const [medicines, setMedicines] = useState([]);

    const [quantity, setQuantity] = useState({});

    const [unitType, setUnitType] = useState({});

    const [cartItems, setCartItems] = useState(loadCart());

    const [cartMessage, setCartMessage] = useState('');

   

    let navigate = useNavigate();



    useEffect(() => {

        fetchMedicines();

    }, []);



    async function fetchMedicines() {

        try {

            let res = await api.get('/view_medicines');

            let availableData = [];

           

            for (let i = 0; i < res.data.length; i++) {

                let med = res.data[i];

                let isExp = isExpired(med.expiryDate);

               

                if (med.quantity > 0 && isExp === false) {

                    availableData.push(med);

                }

            }

            setMedicines(availableData);

        } catch (error) {

            console.log('error getting medicines', error);

        }

    }



    function flash(message) {

        setCartMessage(message);

        setTimeout(() => setCartMessage(''), 2000);

    }



    function addToCart(med) {

        let qty = parseInt(quantity[med._id]);

       

        if (!qty || qty <= 0) {

            alert('Please enter a valid quantity first!');

            return false;

        }



        let unit = unitType[med._id];

        if (!unit) {

            unit = defaultUnit(med);

        }



        let currentCartBoxes = boxesInCart(cartItems, med);

        let addingBoxes = boxesFor(med, unit, qty);

        let totalNeeded = currentCartBoxes + addingBoxes;



        if (totalNeeded > med.quantity) {

            alert('Not enough stock available');

            return false;

        }



        let itemPrice = unitPrice(med, unit);



        let newItem = {

            medId: med._id,

            name: med.name,

            batch: med.batchNumber,

            image: med.image,

            unit: unit,

            qty: qty,

            price: itemPrice

        };



        console.log("cart item processing: ", newItem);



        let tempCart = [...cartItems];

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

        setQuantity({ ...quantity, [med._id]: '' });

        return true;

    }



    function handleAddToCart(med) {

        let added = addToCart(med);

        if (added === true) {

            flash('Item added to cart!');

        }

    }



    function handleBuyNow(med) {

        let added = addToCart(med);

        if (added === true) {

            navigate('/cart');

        }

    }



    let searchData = [];

    for (let i = 0; i < medicines.length; i++) {

        if (medicines[i].name.toLowerCase().includes(search.toLowerCase())) {

            searchData.push(medicines[i]);

        }

    }



    return (

        <div className="card">

            <div className="shop-bar">

                <h3 style={{ margin: 0, border: 'none', padding: 0 }}>Available Medicines</h3>

                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>

                    <button className="cart-open-btn" onClick={() => navigate('/cart')}>

                        Cart ({cartItems.length})

                    </button>

                </div>

            </div>



            {cartMessage && <div className="notice">{cartMessage}</div>}



            {searchData.length === 0 ? (

                <div className="empty-state">

                    {search ? `No medicine found for "${search}"` : 'No medicines available in stock right now.'}

                </div>

            ) : (

                <div className="product-grid">

                    {searchData.map((med) => {

                        let isLiquid = isSyrup(med);

                        let medImage = imageSrc(med.image);

                       

                        return (

                            <div className="product-card" key={med._id}>

                                <img

                                    src={medImage}

                                    alt={med.name}

                                    onError={fallbackImage}

                                    onClick={() => navigate('/medicine/' + med._id)}

                                    style={{ cursor: 'pointer' }}

                                />

                                <div className="product-body">

                                    <h4

                                        onClick={() => navigate('/medicine/' + med._id)}

                                        style={{ cursor: 'pointer', color: '#10b981' }}

                                        title="View Details"

                                    >

                                        {med.name}

                                    </h4>

                                    <small>

                                        {isLiquid ? `Syrup · ${med.bottleSizeMl}ml` : 'Tablets'} · Batch {med.batchNumber || 'N/A'}

                                    </small>

                                    <small>Exp {med.expiryDate} · {boxCount(med.quantity)} {stockUnit(med)} in stock</small>

                                   

                                    <div className="price-row">

                                        {isLiquid ? (

                                            <span>Bottle {money(med.price)}</span>

                                        ) : (

                                            <>

                                                <span>Box {money(med.price)}</span>

                                                <span>Strip {money(unitPrice(med, STRIP))}</span>

                                            </>

                                        )}

                                    </div>

                                   

                                    <div className="product-controls">

                                        {isLiquid ? (

                                            <div className="unit-label">Per Bottle</div>

                                        ) : (

                                            <select

                                                value={unitType[med._id] || BOX}

                                                onChange={(e) => setUnitType({ ...unitType, [med._id]: e.target.value })}

                                            >

                                                <option value={BOX}>Full Box</option>

                                                <option value={STRIP}>Strip</option>

                                            </select>

                                        )}

                                        <input

                                            type="number"

                                            min="1"

                                            placeholder="Qty"

                                            value={quantity[med._id] || ''}

                                            onChange={(e) => setQuantity({ ...quantity, [med._id]: e.target.value })}

                                        />

                                    </div>

                                   

                                    <div className="product-actions">

                                        <button className="btn-buy" onClick={() => handleBuyNow(med)}>Buy Now</button>

                                        <button className="btn-cart" onClick={() => handleAddToCart(med)}>Add to Cart</button>

                                    </div>

                                </div>

                            </div>

                        );

                    })}

                </div>

            )}

        </div>

    );

}



export default CustomerShop; 