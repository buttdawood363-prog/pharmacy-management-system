import React from 'react';

import { Logo, SearchIcon, BellIcon, HelpIcon } from './icons';

import './Portal.css';



function PortalLayout({

    title, tabs, activeTab, onTabChange, extraItems, email, onLogout,

    search, onSearchChange, onSearchSubmit, searchPlaceholder,

    alerts, alertTitle, onBellClick, onHelpClick, children

}) {

    const handleSearch = (e) => {

        e.preventDefault();

        onSearchSubmit();

    };



    return (

        <div className="portal">

            <aside className="portal-sidebar">

                <div className="portal-brand">

                    <Logo size={40} />

                    <span className="brand-text">PharmaSync</span>

                </div>



                <nav className="portal-nav">

                    {tabs.map((tab) => (

                        <button

                            key={tab.key}

                            className={`nav-item ${activeTab === tab.key ? 'active' : ''}`}

                            onClick={() => onTabChange(tab.key)}

                            title={tab.label}>

                            {tab.icon}

                            <span className="nav-label">{tab.label}</span>

                        </button>

                    ))}

                    {extraItems.map((item) => (

                        <button key={item.label} className="nav-item" onClick={item.onClick} title={item.label}>

                            {item.icon}

                            <span className="nav-label">{item.label}</span>

                        </button>

                    ))}

                </nav>



                <div className="sidebar-user">

                    <small>Logged in as:</small>

                    <div className="sidebar-email">{email}</div>

                    <button className="logout-btn" onClick={onLogout}>Logout</button>

                </div>

            </aside>



            <div className="portal-main">

                <header className="portal-topbar">

                    <h1 className="portal-title">{title}</h1>



                    <form className="portal-search" onSubmit={handleSearch}>

                        <SearchIcon size={20} />

                        <input

                            type="text"

                            placeholder={searchPlaceholder}

                            value={search}

                            onChange={(e) => onSearchChange(e.target.value)}

                        />

                    </form>



                    <div className="portal-actions">

                        <button className="icon-btn" onClick={onBellClick} title={alertTitle}>

                            <BellIcon size={24} />

                            {alerts > 0 && <span className="bell-dot"></span>}

                        </button>

                        <button className="icon-btn" onClick={onHelpClick} title="Help and support">

                            <HelpIcon size={24} />

                        </button>

                        <div className="avatar" title={email}>{email.charAt(0).toUpperCase()}</div>

                    </div>

                </header>



                <main className="portal-content">{children}</main>

            </div>

        </div>

    );

}



export default PortalLayout; 