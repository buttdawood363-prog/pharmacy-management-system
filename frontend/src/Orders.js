import React, { useState, useEffect } from 'react';

import api, { errorText } from './api';

import { money } from './pricing';



function Orders() {

    const [orders, setOrders] = useState([]);



    useEffect(() => {

        fetchOrders();

    }, []);



    const fetchOrders = async () => {

        try {

            const res = await api.get('/view_orders');

            setOrders(res.data);

        } catch (error) {

            console.log(error);

        }

    };



    const handleUpdateOrderStatus = async (id, status) => {

        try {

            await api.post('/update_order_status', { id, status });

            fetchOrders();

        } catch (error) {

            alert(errorText(error, 'Error updating status'));

        }

    };



    return (

        <div className="card" style={{overflowX: 'auto'}}>

            <h3>Customer Orders Management</h3>

            {orders.length === 0 ? (

                <div className="empty-state">No customer orders have been placed yet.</div>

            ) : (

                <table className="data-table">

                    <thead>

                        <tr>

                            <th>Customer Email</th>

                            <th>Medicine</th>

                            <th>Qty</th>

                            <th>Total Price</th>

                            <th>Phone</th>

                            <th>Delivery Address</th>

                            <th>Payment</th>

                            <th>Date</th>

                            <th>Status</th>

                            <th>Action</th>

                        </tr>

                    </thead>

                    <tbody>

                        {orders.map((ord) => (

                            <tr key={ord._id}>

                                <td>{ord.customerEmail}</td>

                                <td><strong>{ord.medicineName}</strong><br /><small style={{color: '#64748b'}}>Batch {ord.batchNumber || 'N/A'}</small></td>

                                <td>{ord.quantity} {ord.unit || 'Box'}</td>

                                <td>{money(ord.totalPrice || 0)}</td>

                                <td>{ord.phone || 'N/A'}</td>

                                <td>{ord.address || 'N/A'}</td>

                                <td>{ord.paymentMethod || 'COD'}</td>

                                <td>{new Date(ord.createdAt).toLocaleDateString()}</td>

                                <td>

                                    <span className={`badge ${ord.status === 'Completed' ? 'badge-completed' : 'badge-pending'}`}>

                                        {ord.status}

                                    </span>

                                </td>

                                <td>

                                    {ord.status === 'Pending' && (

                                        <button className="action-btn btn-add" onClick={() => handleUpdateOrderStatus(ord._id, 'Completed')}>Mark Done</button>

                                    )}

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            )}

        </div>

    );

}



export default Orders; 