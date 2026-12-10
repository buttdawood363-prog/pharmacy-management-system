import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from './api';
import { STRIP, money, unitPrice, isExpired, boxCount, fallbackImage, imageSrc, isSyrup, stockUnit } from './pricing';
import './Home.css';
import './Shop.css';

let featuresList = [
    { icon: '💊', title: 'Genuine Medicines', text: 'Every batch is recorded with its lot number and expiry date so you always know what you receive.' },
    { icon: '🚚', title: 'Home Delivery', text: 'Place your order online and get it delivered to your doorstep with cash on delivery or online payment.' },
    { icon: '🧾', title: 'Box & Strip Pricing', text: 'Buy a full box or just the strips you need. Prices are calculated for you automatically.' },
    { icon: '💬', title: 'Support Desk', text: 'Raise a complaint or question and get a direct reply from the pharmacy team.' }
];

let stepsList = [
    { title: 'Create an account', text: 'Register as a customer in less than a minute.' },
    { title: 'Choose your medicines', text: 'Search the catalogue, pick a box or strips and add them to your cart.' },
    { title: 'Get it delivered', text: 'Confirm your address and payment method and track the order status.' }
];

function Home() {
    const [medicines, setMedicines] = useState([]);
    const [loadFailed, setLoadFailed] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    
    let navigate = useNavigate();

    let token = localStorage.getItem('token');
    let role = localStorage.getItem('role');
    let dashboardPath = '/customer';
    if (role === 'retailer') {
        dashboardPath = '/retailer';
    }

    useEffect(() => {
        async function fetchHomeMedicines() {
            try {
                let res = await api.get('/view_medicines');
                let allMeds = res.data;
                let validMeds = [];

                // Simple loop instead of complex .filter().slice()
                for (let i = 0; i < allMeds.length; i++) {
                    let m = allMeds[i];
                    let exp = isExpired(m.expiryDate);
                    
                    if (m.quantity > 0 && exp === false) {
                        validMeds.push(m);
                        if (validMeds.length === 8) {
                            break;
                        }
                    }
                }
                setMedicines(validMeds);
            } catch (error) {
                console.log("Error loading home page medicines", error);
                setLoadFailed(true);
            }
        }

        fetchHomeMedicines();
    }, []);

    function shopNow() {
        if (token) {
            navigate(dashboardPath);
        } else {
            navigate('/login');
        }
    }

    function closeMenu() {
        setMenuOpen(false);
    }

    function toggleMenu() {
        if (menuOpen === true) {
            setMenuOpen(false);
        } else {
            setMenuOpen(true);
        }
    }

    function goToDetail(id) {
        if (token) {
            navigate('/medicine/' + id);
        } else {
            navigate('/login');
        }
    }

    return (
        <div className="hp">
            <nav className="hp-nav">
                <div className="hp-container hp-nav-inner">
                    <a href="#home" className="hp-logo">Pharma<span>Sync</span></a>
                    <button className="hp-burger" onClick={toggleMenu}>☰</button>
                    <div className={`hp-menu ${menuOpen ? 'open' : ''}`}>
                        <div className="hp-links">
                            <a href="#home" onClick={closeMenu}>Home</a>
                            <a href="#products" onClick={closeMenu}>Medicines</a>
                            <a href="#features" onClick={closeMenu}>Why Us</a>
                            <a href="#how" onClick={closeMenu}>How It Works</a>
                            <a href="#contact" onClick={closeMenu}>Contact</a>
                        </div>
                        <div className="hp-actions">
                            {token ? (
                                <Link to={dashboardPath} className="hp-btn hp-btn-solid">My Dashboard</Link>
                            ) : (
                                <>
                                    <Link to="/login" className="hp-btn hp-btn-outline">Login</Link>
                                    <Link to="/login?mode=register" className="hp-btn hp-btn-solid">Register</Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <header className="hp-hero" id="home" style={{ backgroundImage: "url('/images/doctor-bg.png')" }}>
                <div className="hp-container hp-hero-inner">
                    <div>
                        <h1>Your trusted <span>online pharmacy</span>, delivered to your door</h1>
                        <p>
                            Browse genuine medicines, choose full boxes or single strips, and order in a few clicks.
                            Fresh stock, clear expiry dates and a support team that replies.
                        </p>
                        <div className="hp-hero-btns">
                            <button className="hp-btn hp-btn-solid" onClick={shopNow}>Shop Medicines</button>
                            <a href="#how" className="hp-btn hp-btn-outline">How It Works</a>
                        </div>
                        <div className="hp-hero-stats">
                            <div><strong>{medicines.length > 0 ? `${medicines.length}+` : '10+'}</strong><small>Medicines listed</small></div>
                            <div><strong>24/7</strong><small>Online ordering</small></div>
                            <div><strong>COD</strong><small>Cash on delivery</small></div>
                        </div>
                    </div>
                    <div className="hp-hero-image-wrap">
    <img src="/images/main.png" alt="Medicines" />
</div>
                </div>
            </header>

            <section className="hp-section" id="products">
                <div className="hp-container">
                    <div className="hp-title">
                        <h2>Popular Medicines</h2>
                        <p>A look at what is currently in stock</p>
                    </div>

                    {loadFailed && (
                        <div className="hp-empty">Medicines could not be loaded. Please make sure the backend server is running.</div>
                    )}

                    <div className="product-grid">
                        {medicines.map((med) => {
                            let isLiquid = isSyrup(med);
                            let medImg = imageSrc(med.image);

                            return (
                                <div className="product-card" key={med._id}>
                                    <img 
                                        src={medImg} 
                                        alt={med.name} 
                                        onError={fallbackImage} 
                                        onClick={() => goToDetail(med._id)}
                                        style={{ cursor: 'pointer' }}
                                    />
                                    <div className="product-body">
                                        <h4 
                                            onClick={() => goToDetail(med._id)}
                                            style={{ cursor: 'pointer', color: '#10b981' }}
                                            title="View Details"
                                        >
                                            {med.name}
                                        </h4>
                                        <small>Exp {med.expiryDate} · {boxCount(med.quantity)} {stockUnit(med)} in stock</small>
                                        <div className="price-row">
                                            {isLiquid ? (
                                                <>
                                                    <span>Bottle {money(med.price)}</span>
                                                    <span>{med.bottleSizeMl}ml</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>Box {money(med.price)}</span>
                                                    <span>Strip {money(unitPrice(med, STRIP))}</span>
                                                </>
                                            )}
                                        </div>
                                        <div className="product-actions">
                                            <button className="btn-cart" onClick={() => goToDetail(med._id)}>View Details</button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="hp-section alt" id="features">
                <div className="hp-container">
                    <div className="hp-title">
                        <h2>Why Choose PharmaSync</h2>
                        <p>Everything you need from a modern pharmacy</p>
                    </div>
                    <div className="hp-features">
                        {featuresList.map((f) => (
                            <div className="hp-feature" key={f.title}>
                                <div className="ico">{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="hp-section" id="how">
                <div className="hp-container">
                    <div className="hp-title">
                        <h2>How It Works</h2>
                        <p>Three simple steps to get your medicines</p>
                    </div>
                    <div className="hp-steps">
                        {stepsList.map((s, i) => (
                            <div className="hp-step" key={s.title}>
                                <b>{i + 1}</b>
                                <h3>{s.title}</h3>
                                <p>{s.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="hp-cta">
                <div className="hp-container">
                    <h2>Ready to place your first order?</h2>
                    <p>Create a free account and start shopping today.</p>
                    <button className="hp-btn hp-btn-solid" onClick={() => navigate(token ? dashboardPath : '/login?mode=register')}>
                        {token ? 'Go to Dashboard' : 'Get Started'}
                    </button>
                </div>
            </section>

            <footer className="hp-footer" id="contact">
                <div className="hp-container">
                    <div className="hp-footer-grid">
                        <div>
                            <h4>PharmaSync</h4>
                            <p>Your neighbourhood pharmacy, now online. Quality medicines with simple ordering and honest support.</p>
                        </div>
                        <div>
                            <h4>Quick Links</h4>
                            <a href="#products">Medicines</a>
                            <a href="#features">Why Us</a>
                            <Link to="/login">Login</Link>
                            <Link to="/login?mode=register">Register</Link>
                        </div>
                        <div>
                            <h4>Contact</h4>
                            <p>123 Health Street, SHEIKHUPURA</p>
                            <p>support@pharmasync.com</p>
                            <p>0327-6505550</p>
                        </div>
                    </div>
                    <div className="hp-copy">© {new Date().getFullYear()} PharmaSync. All rights reserved.</div>
                </div>
            </footer>
        </div>
    );
}

export default Home;