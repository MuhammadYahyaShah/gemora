import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, MapPin, ShieldCheck, Sparkles, Truck } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="mt-20 border-t border-[#32302D] bg-[#242321] text-[#D8D3C8]">
      {/* Upper Commitment Strip */}
      <div className="border-b border-[#32302D] px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#D6C3A1]" />
            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
                Verified Origin &amp; Disclosure
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#A39E93]">
                Every specimen includes transparent mine provenance and natural vs. heated disclosure.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#D6C3A1]" />
            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
                Insured Nationwide COD
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#A39E93]">
                Tamper-evident vault packaging delivered safely to your doorstep across Pakistan.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#D6C3A1]" />
            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
                Bespoke 925 Lapidary Craft
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#A39E93]">
                Hand-forged sterling silver signets and custom stone sourcing in Peshawar.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 5-Column Showroom Footer */}
      <div className="grid w-full grid-cols-1 gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:px-10">
        {/* Brand Column */}
        <div className="lg:col-span-4">
          <span className="font-brand text-2xl font-semibold tracking-[0.26em] text-white">
            GEMORA
          </span>
          <p className="mt-1.5 text-[10px] font-medium tracking-[0.24em] text-[#D6C3A1] uppercase">
            Peshawar Lapidary House • Natural Vault
          </p>
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#A39E93]">
            Curating rare Himalayan emeralds, unheated rubies, royal sapphires, and heirloom 925 silver rings with museum-grade transparency for discerning collectors.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#D6C3A1]">
            <MapPin className="h-3.5 w-3.5" /> Namak Mandi &amp; Hayatabad, Peshawar, Pakistan
          </p>
        </div>

        {/* Collections Column */}
        <div className="space-y-3 text-xs lg:col-span-2">
          <h4 className="text-[10px] font-semibold tracking-[0.22em] text-[#D6C3A1] uppercase">
            Collections
          </h4>
          <ul className="space-y-2.5 text-[#B8B3A8]">
            <li><Link to="/shop?gemstone_type=Emerald" className="transition-colors hover:text-white">Swat Emeralds</Link></li>
            <li><Link to="/shop?gemstone_type=Ruby" className="transition-colors hover:text-white">Jegdalek Rubies</Link></li>
            <li><Link to="/shop?gemstone_type=Sapphire" className="transition-colors hover:text-white">Royal Sapphires</Link></li>
            <li><Link to="/shop?gemstone_type=Aquamarine" className="transition-colors hover:text-white">Skardu Aquamarines</Link></li>
            <li><Link to="/shop" className="transition-colors hover:text-white">925 Sterling Rings</Link></li>
          </ul>
        </div>

        {/* Client Care Column */}
        <div className="space-y-3 text-xs lg:col-span-2">
          <h4 className="text-[10px] font-semibold tracking-[0.22em] text-[#D6C3A1] uppercase">
            Client Care
          </h4>
          <ul className="space-y-2.5 text-[#B8B3A8]">
            <li><Link to="/shop" className="transition-colors hover:text-white">Explore The Vault</Link></li>
            <li><Link to="/orders" className="transition-colors hover:text-white">Track COD Parcel</Link></li>
            <li><Link to="/cart" className="transition-colors hover:text-white">Acquisition Bag</Link></li>
            <li><Link to="/login" className="transition-colors hover:text-white">Collector Sign In</Link></li>
          </ul>
        </div>

        {/* Newsletter Column */}
        <div className="lg:col-span-4">
          <h4 className="text-[10px] font-semibold tracking-[0.22em] text-[#D6C3A1] uppercase">
            Private Vault Dispatches
          </h4>
          <p className="mt-3 text-xs leading-relaxed text-[#A39E93]">
            Receive quiet notifications when new unheated Himalayan parcels and single-stone lots enter our Peshawar vault.
          </p>

          <form onSubmit={handleSubscribe} className="mt-4 flex border border-[#3E3B37] bg-[#1C1B19]">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full bg-transparent px-4 py-3 text-xs text-white placeholder-[#7D786F] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 bg-[#A88B59] px-5 py-3 text-[10px] font-semibold tracking-[0.2em] text-white uppercase transition-colors hover:bg-[#937748]"
            >
              {subscribed ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Joined
                </>
              ) : (
                <>
                  Join <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>
          {subscribed && (
            <p className="mt-2 text-[11px] text-[#D6C3A1]">
              You are registered for private Gemora vault dispatches.
            </p>
          )}
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-[#32302D] px-4 py-6 text-[11px] text-[#858078] sm:flex-row sm:px-6 lg:px-10">
        <p>© {new Date().getFullYear()} GEMORA Peshawar. All rights reserved.</p>
        <p className="tracking-[0.16em] uppercase">Natural Gemstones • Insured PKR Checkout</p>
      </div>
    </footer>
  );
};
