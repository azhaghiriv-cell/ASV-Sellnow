import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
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

export default function App() {
  const [city, setCityState] = useState(() => localStorage.getItem('asv_city') || 'Chennai');
  const setCity = (nextCity) => {
    localStorage.setItem('asv_city', nextCity);
    setCityState(nextCity);
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-br from-slate-100 via-blue-50/50 to-slate-200/70 pt-16 pb-24">
          <Navbar city={city} setCity={setCity} />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage city={city} />} />
              <Route path="/login" element={<LoginPage city={city} setCity={setCity} />} />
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
            </Routes>
          </main>
          <Footer city={city} />
          <BottomNav />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
