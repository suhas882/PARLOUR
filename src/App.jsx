import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AppProvider } from './AppContext';

// Layout & Global Components
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import BookingModal from './components/BookingModal';
import ChatWidget from './components/ChatWidget';

// Customer Pages
import Home from './pages/Home';
import ServiceDetail from './pages/ServiceDetail';
import BlogDetail from './pages/BlogDetail';

// Admin Pages
import Login from './pages/Admin/Login';
import ForgotPassword from './pages/Admin/ForgotPassword';
import AdminLayout from './pages/Admin/AdminLayout';
import Dashboard from './pages/Admin/Dashboard';
import BookingsManager from './pages/Admin/BookingsManager';
import MediaManager from './pages/Admin/MediaManager';
import InstagramManager from './pages/Admin/InstagramManager';
import ServicesManager from './pages/Admin/ServicesManager';
import TestimonialsManager from './pages/Admin/TestimonialsManager';
import BlogsManager from './pages/Admin/BlogsManager';
import SettingsManager from './pages/Admin/SettingsManager';

const AppContent = () => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  // Shared booking modal state
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingInitialService, setBookingInitialService] = useState('');
  
  // Shared AI assistant chat widget state
  const [chatOpen, setChatOpen] = useState(false);

  const handleOpenBooking = (serviceName = '') => {
    setBookingInitialService(serviceName);
    setBookingOpen(true);
  };

  return (
    <div className="app-container min-h-screen bg-bg-dark text-text-main flex flex-col justify-between">
      {/* Show header on public pages only */}
      {!isAdminPath && <Header onOpenBooking={() => handleOpenBooking()} />}

      <div className="flex-grow">
        <Routes>
          {/* Customer Routes */}
          <Route path="/" element={<Home onOpenBooking={() => handleOpenBooking()} />} />
          <Route path="/services/:slug" element={<ServiceDetail onOpenBooking={() => handleOpenBooking()} />} />
          <Route path="/blogs/:slug" element={<BlogDetail />} />

          {/* Admin Authentication Routes */}
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin/forgot-password" element={<ForgotPassword />} />

          {/* Protected Admin Console Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="bookings" element={<BookingsManager />} />
            <Route path="media" element={<MediaManager />} />
            <Route path="instagram" element={<InstagramManager />} />
            <Route path="services" element={<ServicesManager />} />
            <Route path="testimonials" element={<TestimonialsManager />} />
            <Route path="blogs" element={<BlogsManager />} />
            <Route path="settings" element={<SettingsManager />} />
          </Route>
        </Routes>
      </div>

      {/* Show footer on public pages only */}
      {!isAdminPath && <Footer />}

      {/* Shared Modals and floating action overlay elements */}
      {!isAdminPath && (
        <>
          <FloatingActions onToggleChat={() => setChatOpen(!chatOpen)} />
          <BookingModal 
            isOpen={bookingOpen} 
            onClose={() => setBookingOpen(false)} 
            initialService={bookingInitialService} 
          />
          <ChatWidget 
            isOpen={chatOpen} 
            onClose={() => setChatOpen(false)} 
          />
        </>
      )}
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
};

export default App;
