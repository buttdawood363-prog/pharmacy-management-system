import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';
import DashboardHome from './DashboardHome';
import { CartIcon, ChatIcon } from './icons';

function CustomerDashboard({ setActiveTab }) {
    const [totalOrders, setTotalOrders] = useState(0);
    const [totalComplaints, setTotalComplaints] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const ordRes = await api.get('/view_orders');
                setTotalOrders(ordRes.data.length);

                const compRes = await api.get('/view_complaints');
                setTotalComplaints(compRes.data.length);
            } catch (error) {
                console.log(error);
            }
        };
        fetchDashboardData();
    }, []);

    return (
        <DashboardHome
            heading="Welcome to PharmaSync Customer Portal"
            text="Welcome to your dashboard. From here, you can easily search for available medicines, place new orders, and track the status of your support tickets. Please select an option from the sidebar to get started."
            stats={[
                { label: 'Total Orders Placed', value: totalOrders },
                { label: 'My Complaints', value: totalComplaints }
            ]}
            quick={{
                title: 'Quick Actions',
                icon: <CartIcon size={30} />,
                iconTitle: 'Open cart',
                onIconClick: () => navigate('/cart'),
                label: 'Shop Medicines',
                onClick: () => setActiveTab('Shop')
            }}
            support={{
                title: 'Need Support?',
                icon: <ChatIcon size={30} />,
                label: 'Contact Support',
                onClick: () => setActiveTab('Complaints')
            }}
        />
    );
}

export default CustomerDashboard;
