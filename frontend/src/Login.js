import React, { useState, useEffect } from 'react';

import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import api, { errorText } from './api';

import './Login.css';



function Login() {

    const [searchParams] = useSearchParams();

    const [isLogin, setIsLogin] = useState(searchParams.get('mode') !== 'register');

    const [name, setName] = useState('');

    const [email, setEmail] = useState('');

    const [password, setPassword] = useState('');

    const [role, setRole] = useState('customer');

    const navigate = useNavigate();



    useEffect(() => {

        const token = localStorage.getItem('token');

        const savedRole = localStorage.getItem('role');

        if (token) {

            if (savedRole === 'retailer') {

                navigate('/retailer');

            } else if (savedRole === 'customer') {

                navigate('/customer');

            }

        }

    }, [navigate]);



    const handleSubmit = async (e) => {

        e.preventDefault();



        const cleanEmail = email.trim().toLowerCase();



        if (!cleanEmail.endsWith('@gmail.com')) {

            alert('Please enter a valid @gmail.com address!');

            return;

        }



        if (password.length < 8) {

            alert('Password must be at least 8 characters long!');

            return;

        }



        if (isLogin) {

            try {

                const res = await api.post('/login', { email: cleanEmail, password });

                alert('Login Successful');

                localStorage.setItem('token', res.data.token);

                localStorage.setItem('role', res.data.role);

                localStorage.setItem('email', res.data.email);

                navigate(res.data.role === 'retailer' ? '/retailer' : '/customer');

            } catch (error) {

                alert(errorText(error, 'Login failed'));

            }

        } else {

            try {

                const res = await api.post('/register', { name, email: cleanEmail, password, role });

                alert(res.data);

                setIsLogin(true);

            } catch (error) {

                alert(errorText(error, 'Registration failed'));

            }

        }

    };



    return (

        <div className="auth-page">

            <div className="login-container">

                <Link to="/" className="auth-brand">Pharma<span>Sync</span></Link>

                <h1>{isLogin ? 'Login' : 'Register'}</h1>

                <form onSubmit={handleSubmit}>

                    {!isLogin && (

                        <div>

                            <label>Name:</label><br />

                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />

                        </div>

                    )}



                    <div>

                        <label>Email:</label><br />

                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

                    </div>



                    <div>

                        <label>Password:</label><br />

                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

                    </div>



                    {!isLogin && (

                        <div>

                            <label>Role:</label><br />

                            <select value={role} onChange={(e) => setRole(e.target.value)}>

                                <option value="customer">Customer</option>

                                <option value="retailer">Retailer</option>

                            </select>

                        </div>

                    )}



                    <button type="submit">{isLogin ? 'Login' : 'Register'}</button>

                </form>



                <button className="auth-switch" onClick={() => setIsLogin(!isLogin)}>

                    {isLogin ? 'Create an account (Register)' : 'Already have an account? (Login)'}

                </button>

                <Link to="/" className="auth-back">Back to website</Link>

            </div>

        </div>

    );

}



export default Login; 