import React, { useState, useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import api from './api';

import PortalLayout from './PortalLayout';

import { HomeIcon, PlusSquareIcon, PackageIcon, ClipboardIcon, ChatIcon, ArrowLeftIcon } from './icons';

import './Retailer.css';

import Dashboard from './Dashboard';

import AddMedicine from './AddMedicine';

import Inventory from './Inventory';

import Orders from './Orders';

import Complaints from './Complaints';



const tabs = [

    { key: 'Dashboard', label: 'Dashboard', icon: <HomeIcon /> },

    { key: 'AddMedicine', label: 'Add Medicine', icon: <PlusSquareIcon /> },

    { key: 'Inventory', label: 'Inventory', icon: <PackageIcon /> },

    { key: 'Orders', label: 'Orders', icon: <ClipboardIcon /> },

    { key: 'Complaints', label: 'Complaints', icon: <ChatIcon /> }

];



function Retailer() {

    const [activeTab, setActiveTab] = useState('Dashboard');

    const [search, setSearch] = useState('');

    const [pendingItems, setPendingItems] = useState(0);

    const navigate = useNavigate();

    const userEmail = localStorage.getItem('email') || 'Retailer';



    useEffect(() => {

        const loadAlerts = async () => {

            try {

                const ordRes = await api.get('/view_orders');

                const compRes = await api.get('/view_complaints');

                const pendingOrders = ordRes.data.filter(o => o.status === 'Pending').length;

                const openComplaints = compRes.data.filter(c => !c.answer).length;

                setPendingItems(pendingOrders + openComplaints);

            } catch (error) {

                console.log(error);

            }

        };

        loadAlerts();

    }, [activeTab]);



    const logout = () => {

        localStorage.clear();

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

            onSearchSubmit={() => setActiveTab('Inventory')}

            searchPlaceholder="Search inventory..."

            alerts={pendingItems}

            alertTitle={pendingItems > 0 ? `${pendingItems} pending order(s) and complaint(s)` : 'Nothing pending'}

            onBellClick={() => setActiveTab('Orders')}

            onHelpClick={() => setActiveTab('Complaints')}>



            {activeTab === 'Dashboard' && <Dashboard setActiveTab={setActiveTab} />}

            {activeTab === 'AddMedicine' && <AddMedicine setActiveTab={setActiveTab} />}

            {activeTab === 'Inventory' && <Inventory search={search} />}

            {activeTab === 'Orders' && <Orders />}

            {activeTab === 'Complaints' && <Complaints />}

        </PortalLayout>

    );

}



export default Retailer; 