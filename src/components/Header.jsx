import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext';

const Header = ({ onOpenBooking }) => {
  const { services } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setDropdownOpen(false);
  }, [location]);

  return (
    <header className={scrolled ? 'scrolled' : ''}>
      <Link to="/" className="logo">
        VARSHINI BEAUTY PARLOUR CHIRALA
      </Link>

      <ul className="nav-links">
        <li>
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            Home
          </Link>
        </li>
        <li 
          className={`dropdown ${dropdownOpen ? 'open' : ''}`}
          onMouseEnter={() => setDropdownOpen(true)}
          onMouseLeave={() => setDropdownOpen(false)}
        >
          <span 
            className={`dropdown-trigger cursor-pointer ${location.pathname.startsWith('/services') ? 'active' : ''}`}
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            Services <span className="arrow">▼</span>
          </span>
          <ul className="dropdown-menu">
            {services.map(srv => (
              <li key={srv.id}>
                <Link to={`/services/${srv.slug}`}>{srv.name}</Link>
              </li>
            ))}
          </ul>
        </li>
        <li>
          <a href="https://share.google/j1UJa43TyOJhqfgnO" target="_blank" rel="noopener noreferrer">
            Reviews
          </a>
        </li>
        {/* Admin Dashboard Quicklink if logged in */}
        {localStorage.getItem('token') && (
          <li>
            <Link to="/admin/dashboard" className="text-yellow-600 font-semibold">
              Admin
            </Link>
          </li>
        )}
      </ul>

      <button id="openBookingModal" className="btn-book" onClick={onOpenBooking}>
        Book Now
      </button>
    </header>
  );
};

export default Header;
