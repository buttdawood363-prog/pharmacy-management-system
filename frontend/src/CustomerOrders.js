import React, { useState, useEffect } from 'react';
import api from './api';
import { money } from './pricing';

function CustomerOrders() {
    const [myOrders, setMyOrders] = useState([]);

    useEffect(() => {
        fetchMyOrders();
    }, []);

    const fetchMyOrders = async () => {
        try {
            const res = await api.get('/view_orders');
            setMyOrders(res.data);
        } catch (error) {
            console.log(error);
        }
    };

    return (
     <div className="card" style={{overflowX: 'auto'}}>
       <h3>My Orders History</h3>
            {myOrders.length === 0 ? (
                <div className="empty-state">You haven't placed any orders yet.</div>
            ) : (
                <table className="data-table">
                    <thead>
                        <tr>
                        <th>Medicine Name</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th>Payment</th>
                        <th>Date</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {myOrders.map((ord) => (
                        <tr key={ord._id}>
                            <td>
                                <strong>{ord.medicineName}</strong><br />
                                <small style={{color: '#64748b'}}>Batch {ord.batchNumber || 'N/A'}</small>
                            </td>
                            <td>{ord.quantity} {ord.unit || 'Box'}</td>
                            <td>{money(ord.totalPrice)}</td>
                            <td>{ord.paymentMethod || 'COD'}</td>
                            <td>{new Date(ord.createdAt).toLocaleDateString()}</td>
                            <td>
                                <span className={`badge ${ord.status === 'Completed' ? 'badge-completed' : 'badge-pending'}`}>
                                    {ord.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
    </div>
);
}

export default CustomerOrders;