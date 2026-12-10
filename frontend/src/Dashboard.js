import React, { useState, useEffect } from 'react';
import api from './api';
import DashboardHome from './DashboardHome';
import { PackageIcon, ChatIcon } from './icons';

function Dashboard({ setActiveTab }) {
    const [medicinesCount, setMedicinesCount] = useState(0);
    const [pendingOrders, setPendingOrders] = useState(0);
    const [openComplaints, setOpenComplaints] = useState(0);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const medRes = await api.get('/view_medicines');
                setMedicinesCount(medRes.data.length);

                const ordRes = await api.get('/view_orders');
                setPendingOrders(ordRes.data.filter(o => o.status === 'Pending').length);

                const compRes = await api.get('/view_complaints');
                setOpenComplaints(compRes.data.filter(c => !c.answer).length);
            } catch (error) {
                console.log(error);
            }
        };
        fetchStats();
    }, []);

    return (
        <DashboardHome
            heading="Welcome to PharmaSync Retailer Portal"
            text="Welcome to your dashboard. From here, you can add new medicine batches, keep an eye on stock and expiry dates, process customer orders, and answer customer complaints. Please select an option from the sidebar to get started."
            stats={[
                { label: 'Total Medicine Batches', value: medicinesCount },
                { label: 'Pending Orders', value: pendingOrders },
                { label: 'Open Complaints', value: openComplaints }
            ]}
            quick={{
                title: 'Quick Actions',
                icon: <PackageIcon size={30} />,
                label: 'Add Medicine',
                onClick: () => setActiveTab('AddMedicine')
            }}
            support={{
                title: 'Support Desk',
                icon: <ChatIcon size={30} />,
                label: 'View Complaints',
                onClick: () => setActiveTab('Complaints')
            }}
        />
    );
}

export default Dashboard;
