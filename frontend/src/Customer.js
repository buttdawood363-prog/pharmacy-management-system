import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from './api';
import PortalLayout from './PortalLayout';
import { HomeIcon, CartIcon, ClipboardIcon, LifeBuoyIcon, ArrowLeftIcon } from './icons';
import './Retailer.css';

import CustomerDashboard from './CustomerDashboard';
import CustomerShop from './CustomerShop';
import CustomerOrders from './CustomerOrders';
import CustomerComplaints from './CustomerComplaints';

const tabs = [
    { key: 'Dashboard', label: 'Dashboard', icon: <HomeIcon /> },
    { key: 'Shop', label: 'Buy Medicines', icon: <CartIcon /> },
    { key: 'Orders', label: 'My Orders', icon: <ClipboardIcon /> },
    { key: 'Complaints', label: 'Support / Complaints', icon: <LifeBuoyIcon /> }
];

function Customer() {
    const [searchParams] = useSearchParams();
    const tabFromUrl = searchParams.get('tab');
    const [activeTab, setActiveTab] = useState(tabs.some(t => t.key === tabFromUrl) ? tabFromUrl : 'Dashboard');
    const [search, setSearch] = useState('');
    const [pendingOrders, setPendingOrders] = useState(0);
    const navigate = useNavigate();
    const userEmail = localStorage.getItem('email') || 'Customer';

    useEffect(() => {
        const loadAlerts = async () => {
            try {
                const res = await api.get('/view_orders');
                setPendingOrders(res.data.filter(o => o.status === 'Pending').length);
            } catch (error) {
                console.log(error);
            }
        };
        loadAlerts();
    }, [activeTab]);

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('email');
        navigate('/');
    };

    return (
        <PortalLayout
            title={tabs.find(t => t.key === activeTab).label}
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            extraItems={[{ label: 'Back to Website', icon: <ArrowLeftIcon />, onClick: () => navigate('/') }]}
            email={userEmail}
            onLogout={logout}
            search={search}
            onSearchChange={setSearch}
            onSearchSubmit={() => setActiveTab('Shop')}
            searchPlaceholder="Search medicines..."
            alerts={pendingOrders}
            alertTitle={pendingOrders > 0 ? `${pendingOrders} order(s) in progress` : 'No orders in progress'}
            onBellClick={() => setActiveTab('Orders')}
            onHelpClick={() => setActiveTab('Complaints')}>

            {activeTab === 'Dashboard' && <CustomerDashboard setActiveTab={setActiveTab} />}
            {activeTab === 'Shop' && <CustomerShop search={search} />}
            {activeTab === 'Orders' && <CustomerOrders />}
            {activeTab === 'Complaints' && <CustomerComplaints />}
        </PortalLayout>
    );
}

export default Customer;
