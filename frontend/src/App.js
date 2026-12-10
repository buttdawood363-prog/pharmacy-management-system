import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Home from './Home';

import Login from './Login';

import Customer from './Customer';

import Retailer from './Retailer';

import CartPage from './CartPage'; // CartPage import kar liya

import MedicineDetail from './MedicineDetail';

const PrivateRoute = ({ children, allowedRole }) => {

    const token = localStorage.getItem('token');

    const role = localStorage.getItem('role');



    if (!token || role !== allowedRole) {

        return <Navigate to="/login" />;

    }



    return children;

};



function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />

                <Route

                    path="/customer"

                    element={

                        <PrivateRoute allowedRole="customer">

                            <Customer />

                        </PrivateRoute>

                    }

                />

                <Route

                    path="/retailer"

                    element={

                        <PrivateRoute allowedRole="retailer">

                            <Retailer />

                        </PrivateRoute>

                    }

                />

               

               

                <Route

                    path="/cart"

                    element={

                        <PrivateRoute allowedRole="customer">

                            <CartPage />

                        </PrivateRoute>

                    }

                />

<Route

    path="/medicine/:id"

    element={

        <PrivateRoute allowedRole="customer">

            <MedicineDetail />

        </PrivateRoute>

    }

/>

                <Route path="*" element={<Navigate to="/" />} />

            </Routes>

        </BrowserRouter>

    );

}



export default App; 