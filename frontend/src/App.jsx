import { useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BottomNav from './components/BottomNav';
import HomePage from './pages/HomePage';
import BrandListPage from './pages/BrandListPage';
import ModelListPage from './pages/ModelListPage';
import VariantPage from './pages/VariantPage';
import EvaluationPage from './pages/EvaluationPage';
import OrdersPage from './pages/OrdersPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';

function AppShell({ city, setCity }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div
      className={`flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-br from-[#F3F8EB] via-[#E8F2D8] to-[#F1F7E8] dark:from-[#0D110E] dark:via-[#121714] dark:to-[#171E19] ${
        isAdminRoute ? '' : 'pt-16 pb-24'
      }`}
    >
      {!isAdminRoute && <Navbar city={city} setCity={setCity} />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage city={city} />} />
          <Route path="/login" element={<LoginPage city={city} setCity={setCity} />} />
          <Route path="/profile" element={<ProfilePage city={city} setCity={setCity} />} />
          <Route path="/sell/:categorySlug" element={<BrandListPage />} />
          <Route path="/sell/:categorySlug/:brandSlug" element={<ModelListPage />} />
          <Route
            path="/sell/:categorySlug/:brandSlug/:modelSlug"
            element={<VariantPage city={city} />}
          />
          <Route
            path="/sell/:categorySlug/:brandSlug/:modelSlug/evaluate"
            element={<EvaluationPage city={city} />}
          />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/orders" element={<AdminPage />} />
          <Route path="/admin/products" element={<AdminPage />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer city={city} />}
      {!isAdminRoute && <BottomNav />}
    </div>
  );
}

export default function App() {
  const [city, setCityState] = useState(() => localStorage.getItem('asv_city') || 'Chennai');
  const setCity = (nextCity) => {
    localStorage.setItem('asv_city', nextCity);
    setCityState(nextCity);
  };

  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppShell city={city} setCity={setCity} />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
