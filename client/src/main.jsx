import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';
import SignIn from './pages/SignIn.jsx';
import Today from './pages/Today.jsx';
import Inbox from './pages/Inbox.jsx';
import Orders from './pages/Orders.jsx';
import Stock from './pages/Stock.jsx';
import Deliveries from './pages/Deliveries.jsx';
import Customers from './pages/Customers.jsx';
import CashFlow from './pages/CashFlow.jsx';
import Settings from './pages/Settings.jsx';
import More from './pages/More.jsx';
import './styles/app.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/signin" element={<SignIn key="signin" />} />
        <Route path="/register" element={<SignIn key="register" register />} />
        <Route element={<AppLayout />}>
          <Route index element={<Today />} />
          <Route path="inbox" element={<Inbox />} />
          <Route path="orders" element={<Orders />} />
          <Route path="stock" element={<Stock />} />
          <Route path="deliveries" element={<Deliveries />} />
          <Route path="customers" element={<Customers />} />
          <Route path="cash-flow" element={<CashFlow />} />
          <Route path="settings" element={<Settings />} />
          <Route path="more" element={<More />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
