import { Link } from 'react-router-dom';
import { Laptop, Mail, MapPin, Phone, Smartphone } from 'lucide-react';

export default function Footer({ city }) {
  return (
    <footer className="border-t border-[#263029] bg-[#141816] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        {/* Brand Info */}
        <div className="space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#97C353] text-lg font-extrabold text-[#141816]">
              A
            </span>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold text-white">
                ASV <span className="text-[#97C353]">Mobiles</span>
              </span>
              <span className="block text-[10px] font-medium text-[#9BB082]">
                Sell · Reuse · Recycle
              </span>
            </div>
          </Link>
          <p className="text-xs leading-relaxed text-slate-400">
            Sell your used smartphones and laptops at the best market price with free doorstep
            pickup and instant UPI or bank payout.
          </p>
        </div>

        {/* Sell Devices */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
            Sell Devices
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                to="/sell/sell-old-phone"
                className="inline-flex items-center gap-1.5 hover:text-blue-400"
              >
                <Smartphone className="h-3.5 w-3.5" /> Sell Old Phone
              </Link>
            </li>
            <li>
              <Link
                to="/sell/sell-old-laptop"
                className="inline-flex items-center gap-1.5 hover:text-blue-400"
              >
                <Laptop className="h-3.5 w-3.5" /> Sell Old Laptop
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-blue-400">
                Track Pickup Order
              </Link>
            </li>
            <li>
              <a href="/#how-it-works" className="hover:text-blue-400">
                How It Works
              </a>
            </li>
          </ul>
        </div>

        {/* Popular Brands */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
            Popular Brands
          </h3>
          <ul className="grid grid-cols-2 gap-y-2 text-sm">
            <li>
              <Link to="/sell/sell-old-phone/apple" className="hover:text-blue-400">
                Apple iPhone
              </Link>
            </li>
            <li>
              <Link to="/sell/sell-old-phone/vivo" className="hover:text-blue-400">
                Vivo
              </Link>
            </li>
            <li>
              <Link to="/sell/sell-old-phone/oppo" className="hover:text-blue-400">
                Oppo
              </Link>
            </li>
            <li>
              <Link to="/sell/sell-old-phone/samsung" className="hover:text-blue-400">
                Samsung
              </Link>
            </li>
            <li>
              <Link to="/sell/sell-old-phone/oneplus" className="hover:text-blue-400">
                OnePlus
              </Link>
            </li>
            <li>
              <Link to="/sell/sell-old-laptop/apple" className="hover:text-blue-400">
                MacBook
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact & Service City */}
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
            Contact &amp; Pickup
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-blue-400" />
              <span>Active City: {city} &amp; Major Cities</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-blue-400" />
              <span>+91 98765 43210</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-blue-400" />
              <span>support@asvmobiles.in</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} ASV Mobiles. All rights reserved.</p>
          <p>Instant Valuation · Free Doorstep Pickup · Same-Day Payout</p>
        </div>
      </div>
    </footer>
  );
}
