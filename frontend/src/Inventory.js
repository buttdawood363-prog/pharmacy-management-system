import React, { useState, useEffect } from 'react';

import api, { errorText } from './api';

import { boxCount, fallbackImage, imageSrc, isSyrup } from './pricing';



function Inventory({ search = '' }) {

    const [medicines, setMedicines] = useState([]);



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



    const handleStockChange = async (id, changeValue) => {

        try {

            await api.post('/update_stock', { id, quantityChange: changeValue });

            fetchMedicines();

        } catch (error) {

            alert(errorText(error, 'Error updating stock'));

        }

    };



    const handleDeleteMedicine = async (id) => {

        if (window.confirm('Are you sure you want to remove this batch?')) {

            try {

                await api.post('/delete_medicine', { id });

                fetchMedicines();

            } catch (error) {

             

            }

        }

    };



    const visibleMedicines = medicines.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));



    const checkExpiry = (date) => {

        const today = new Date().toISOString().split('T')[0];

        return date < today ? 'Expired' : 'In Stock';

    };



    return (

        <div className="card" style={{overflowX: 'auto'}}>

            <h3>Current Medicine Inventory (Batch & Expiry View)</h3>

            {visibleMedicines.length === 0 ? (

                <div className="empty-state">

                    {medicines.length === 0 ? 'No medicines found in stock. Go to Add Medicine to add some!' : `No medicine found for "${search}"`}

                </div>

            ) : (

                <table className="data-table">

                    <thead>

                        <tr>

                            <th>Medicine Name</th>

                            <th>Batch No.</th>

                            <th>Type</th>

                            <th>Price</th>

                            <th>Stock</th>

                            <th>Packaging Config</th>

                            <th>Batch Expiry</th>

                            <th>Status</th>

                            <th>Actions</th>

                        </tr>

                    </thead>

                    <tbody>

                        {visibleMedicines.map((med) => {

                            const syrup = isSyrup(med);

                            const totalStrips = med.quantity * (med.stripsPerBox || 10);

                            const totalTablets = totalStrips * (med.tabletsPerStrip || 10);

                            const unitName = syrup ? 'Bottle' : 'Box';



                            return (

                                <tr key={med._id}>

                                    <td><img className="thumb" src={imageSrc(med.image)} alt={med.name} onError={fallbackImage} /><strong>{med.name}</strong></td>

                                    <td><span className="badge" style={{backgroundColor: '#e2e8f0', color: '#1e293b'}}>{med.batchNumber || 'N/A'}</span></td>

                                    <td>{syrup ? 'Syrup' : 'Tablet'}</td>

                                    <td>Rs. {med.price} / {unitName}</td>

                                    <td>{boxCount(med.quantity)} {syrup ? 'Bottles' : 'Boxes'}</td>

                                    <td>

                                        <small>

                                            {syrup

                                                ? `${med.bottleSizeMl || 0}ml per bottle`

                                                : `${med.stripsPerBox || 10} Strips/Box (${Math.round(totalTablets)} Total Tabs)`}

                                        </small>

                                    </td>

                                    <td><strong>{med.expiryDate}</strong></td>

                                    <td>

                                        <span className={`badge ${checkExpiry(med.expiryDate) === 'Expired' ? 'badge-expired' : 'badge-instock'}`}>

                                            {checkExpiry(med.expiryDate)}

                                        </span>

                                    </td>

                                    <td>

                                        <button className="action-btn btn-add" onClick={() => handleStockChange(med._id, 1)}>+1 {unitName}</button>

                                        <button className="action-btn btn-minus" onClick={() => handleStockChange(med._id, -1)}>-1 {unitName}</button>

                                        <button className="action-btn btn-remove" onClick={() => handleDeleteMedicine(med._id)}>Trash</button>

                                    </td>

                                </tr>

                            );

                        })}

                    </tbody>

                </table>

            )}

        </div>

    );

}

export default Inventory;