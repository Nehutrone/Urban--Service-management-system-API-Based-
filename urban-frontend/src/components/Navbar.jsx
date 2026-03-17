import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const NavLinks = () => (
    <>
      {user?.role === "customer" && (
        <>
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/services" className="nav-link">Services</Link>
          <Link to="/bookings" className="nav-link">My Bookings</Link>
        </>
      )}

      {user?.role === "serviceman" && (
        <>
          <Link to="/serviceman-dashboard" className="nav-link">Dashboard</Link>
          <Link to="/bookings" className="nav-link">Assigned Jobs</Link>
        </>
      )}

      {user?.role === "admin" && (
        <>
          <Link to="/admin" className="nav-link">Admin</Link>
          <Link to="/services" className="nav-link">Services</Link>
          <Link to="/bookings" className="nav-link">Bookings</Link>
          <Link to="/charges" className="nav-link">Charges</Link>
          <Link to="/invoices" className="nav-link">Invoices</Link>
        </>
      )}
    </>
  );

  return (
    <header className="bg-white shadow-lg border-b">
      <nav className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">

        {/* LOGO */}
        <Link to="/" className="flex items-center gap-3 group">
          <span className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-lg group-hover:scale-105 transition">
            U
          </span>
          <span className="text-xl font-bold text-gray-800">
            Urban Project
          </span>
        </Link>

        {/* DESKTOP LINKS */}
        {user && (
          <div className="hidden md:flex items-center gap-6">
            <NavLinks />
          </div>
        )}

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/profile"
                className="px-4 py-1.5 text-sm rounded-full bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 hover:from-blue-100 hover:to-blue-200 transition font-medium"
              >
                👤 Profile
              </Link>

              <button
                onClick={handleLogout}
                className="px-4 py-1.5 text-sm rounded-full bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 transition font-semibold"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-1.5 text-sm rounded-full border border-blue-600 text-blue-600 hover:bg-blue-50 transition font-medium"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="px-4 py-1.5 text-sm rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-90 transition font-semibold"
              >
                Register
              </Link>
            </>
          )}

          {/* MOBILE MENU BTN */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden text-2xl text-gray-700"
          >
            ☰
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {open && (
        <div className="md:hidden bg-white border-t px-5 py-4 space-y-3">
          {user ? <NavLinks /> : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link">Register</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
