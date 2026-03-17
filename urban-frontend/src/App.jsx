import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Services from "./pages/Services";
import Bookings from "./pages/Bookings";
import CustomerDashboard from "./pages/CustomerDashboard";
import ServicemanDashboard from "./pages/ServicemanDashboard";
import AdminPanel from "./pages/AdminPanel";
import Charges from "./pages/Charges";
import Invoices from "./pages/Invoices";
import EmailLogs from "./pages/EmailLogs";
import { AuthProvider } from "./context/AuthContext";
import './App.css'
import Footer from "./pages/Footer";
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home/>} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/dashboard" element={<CustomerDashboard />} />
              <Route
                path="/serviceman-dashboard"
                element={<ServicemanDashboard />}
              />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/services" element={<Services />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/charges" element={<Charges />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/email-logs" element={<EmailLogs />} />
            </Routes>
          </main>
        </div>
        <Footer/>
      </Router>
    </AuthProvider>
  );
};

export default App;