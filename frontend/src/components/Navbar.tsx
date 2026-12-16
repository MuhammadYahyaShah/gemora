import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Camera,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { VisualSearchModal } from './VisualSearchModal';

const MEGA_MENU_STONES = [
  {
    name: 'Swat Emeralds',
    type: 'Emerald',
    subtitle: 'Chromium-rich Mingora crystals',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Jegdalek Rubies',
    type: 'Ruby',
    subtitle: 'Unheated pigeon-blood corundum',
    image: 'https://images.unsplash.com/photo-1551122089-4e3e72477432?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Royal Sapphires',
    type: 'Sapphire',
    subtitle: 'Velvet cornflower blue specimens',
    image: 'https://images.unsplash.com/photo-1583937443566-6fe1a1c6e400?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Skardu Aquamarine',
    type: 'Aquamarine',
    subtitle: 'Glacial Karakoram beryl prisms',
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Katlang Pink Topaz',
    type: 'Topaz',
    subtitle: 'Rare unheated Mardan topaz',
    image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: '925 Silver Rings',
    type: '',
    subtitle: 'Hand-forged Peshawar signets',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80',
  },
];

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  const drawerRef = useRef<HTMLDivElement | null>(null);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('gemora-theme', next ? 'dark' : 'light');
  };

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => {
        if (y > 72) return true;
        if (y < 16) return false;
        return prev;
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMegaMenuOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `gem-glow group relative px-3 py-1.5 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors duration-300 ${
      isActive
        ? 'text-[#171717] dark:text-[#D6C3A1]'
        : 'text-[#858078] hover:text-[#171717] dark:text-[#A39E93] dark:hover:text-[#F4F1EA]'
    }`;

  return (
    <>
      <header
        onMouseLeave={() => setMegaMenuOpen(false)}
        className={`sticky top-0 z-30 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#E7E1D6] bg-[#F8F5EF]/95 shadow-[0_6px_24px_-12px_rgba(23,23,23,0.08)] backdrop-blur-md dark:border-[#2B2926] dark:bg-[#141413]/95'
            : 'border-b border-[#E7E1D6] bg-[#F8F5EF] dark:border-[#2B2926] dark:bg-[#141413]'
        }`}
      >
        {/* Balanced 3-Column Navigation Row: Left Brand | Dead-Center Links | Right Minimal Actions + Sandwich */}
        <div className="grid w-full grid-cols-[1fr_auto] items-center px-4 py-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-10">
          {/* Left: Brand Wordmark */}
          <div className="flex items-center justify-start">
            <Link to="/" className="flex items-baseline gap-3">
              <span className="font-brand text-2xl font-normal tracking-[0.28em] text-[#171717] dark:text-[#F4F1EA] sm:text-[26px]">
                GEMORA
              </span>
            </Link>
          </div>

          {/* Center: Clean Editorial Navigation (Centered on Desktop) */}
          <nav className="hidden items-center justify-center gap-8 lg:flex">
            <NavLink to="/" end onMouseEnter={() => setMegaMenuOpen(false)} className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Home</span>
                  <span
                    className={`absolute bottom-0 left-0 h-[1px] bg-[#A88B59] transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </>
              )}
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
            >
              <button
                type="button"
                onClick={() => setMegaMenuOpen((v) => !v)}
                className="gem-glow group relative inline-flex cursor-pointer items-center gap-1 px-3 py-1.5 text-[11px] font-medium tracking-[0.2em] text-[#858078] uppercase transition-colors duration-300 hover:text-[#171717] dark:text-[#A39E93] dark:hover:text-[#F4F1EA]"
              >
                <span>Collections</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-300 ${megaMenuOpen ? 'rotate-180 text-[#A88B59]' : ''}`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-[1px] bg-[#A88B59] transition-all duration-300 ${
                    megaMenuOpen ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </button>
            </div>

            <NavLink to="/shop" onMouseEnter={() => setMegaMenuOpen(false)} className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>The Vault</span>
                  <span
                    className={`absolute bottom-0 left-0 h-[1px] bg-[#A88B59] transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </>
              )}
            </NavLink>

            <NavLink to="/orders" onMouseEnter={() => setMegaMenuOpen(false)} className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Track Parcel</span>
                  <span
                    className={`absolute bottom-0 left-0 h-[1px] bg-[#A88B59] transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </>
              )}
            </NavLink>

            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                onMouseEnter={() => setMegaMenuOpen(false)}
                className="gem-glow inline-flex items-center gap-1.5 border border-[#A88B59] px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#A88B59] uppercase transition hover:bg-[#A88B59] hover:text-white dark:border-[#D6C3A1] dark:text-[#D6C3A1]"
              >
                <LayoutDashboard className="h-3 w-3" /> Curator Studio
              </NavLink>
            )}
          </nav>

          {/* Right: Streamlined Utilities + Sandwich Menu Drawer */}
          <div ref={drawerRef} onMouseEnter={() => setMegaMenuOpen(false)} className="relative flex items-center justify-end gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search Vault"
              title="Search Gemstones"
              className="gem-glow cursor-pointer p-2 text-[#171717] transition-colors hover:text-[#A88B59] dark:text-[#F4F1EA]"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setVisualSearchOpen(true)}
              aria-label="Stone Match — Identify a Gemstone by Photo"
              className="gem-glow group hidden cursor-pointer items-center p-2 text-[#171717] transition-all duration-300 hover:text-[#A88B59] dark:text-[#F4F1EA] dark:hover:text-[#D6C3A1] sm:inline-flex"
            >
              <Camera className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-105" />
              <span className="max-w-0 overflow-hidden whitespace-nowrap text-[10px] font-semibold tracking-[0.18em] uppercase opacity-0 transition-all duration-300 ease-out group-hover:ml-2 group-hover:max-w-[110px] group-hover:opacity-100">
                Stone Match
              </span>
            </button>

            <Link
              to="/cart"
              className="gem-glow relative inline-flex items-center gap-1 p-2 text-[#171717] transition-colors hover:text-[#A88B59] dark:text-[#F4F1EA]"
              title="Acquisition Bag"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalItems > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center bg-[#A88B59] px-1 text-[10px] font-semibold text-white">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Sandwich Menu Trigger (Houses Account, Saved Specimens, Theme & Sign Out) */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Open Account & Preferences Menu"
              title="Account & Preferences"
              className="gem-glow inline-flex cursor-pointer items-center justify-center border border-[#E7E1D6] bg-white p-2 text-[#171717] transition-colors hover:border-[#A88B59] hover:text-[#A88B59] dark:border-[#2B2926] dark:bg-[#1A1918] dark:text-[#F4F1EA]"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            {/* Clean Editorial Popover Drawer */}
            {menuOpen && (
              <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-72 border border-[#E7E1D6] bg-[#F8F5EF] p-5 shadow-[0_20px_50px_-15px_rgba(23,23,23,0.22)] dark:border-[#2B2926] dark:bg-[#1A1918]">
                {/* Signed-In Member Card or Sign-In CTA */}
                {user ? (
                  <div className="border-b border-[#E7E1D6] pb-4 dark:border-[#2B2926]">
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A88B59] uppercase">
                      {user.role === 'admin' ? 'Vault Curator' : 'Registered Collector'}
                    </p>
                    <p className="font-display mt-1 text-lg font-medium text-[#171717] dark:text-[#F4F1EA]">
                      {user.full_name}
                    </p>
                    <p className="truncate text-xs text-[#858078]">{user.email}</p>
                  </div>
                ) : (
                  <div className="border-b border-[#E7E1D6] pb-4 dark:border-[#2B2926]">
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A88B59] uppercase">
                      Collector Access
                    </p>
                    <p className="mt-1 text-xs text-[#858078]">
                      Sign in to save gemstones and track insured parcels.
                    </p>
                    <Link
                      to="/login"
                      className="mt-3 block w-full bg-[#171717] py-2.5 text-center text-[10px] font-semibold tracking-[0.2em] text-[#F8F5EF] uppercase transition-colors hover:bg-[#A88B59] hover:text-white dark:bg-[#D6C3A1] dark:text-[#141413]"
                    >
                      Sign In / Register
                    </Link>
                  </div>
                )}

                {/* Navigation Links for Mobile/Tablet */}
                <div className="space-y-2.5 border-b border-[#E7E1D6] py-3.5 dark:border-[#2B2926] lg:hidden">
                  <Link to="/" className="block text-[11px] font-medium tracking-[0.2em] uppercase hover:text-[#A88B59]">
                    Home
                  </Link>
                  <Link to="/shop" className="block text-[11px] font-medium tracking-[0.2em] uppercase hover:text-[#A88B59]">
                    The Vault &amp; Collections
                  </Link>
                  <Link to="/orders" className="block text-[11px] font-medium tracking-[0.2em] uppercase hover:text-[#A88B59]">
                    Track Parcel
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setVisualSearchOpen(true);
                    }}
                    className="flex cursor-pointer items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-[#A88B59] uppercase"
                  >
                    <Camera className="h-3.5 w-3.5" /> Stone Match by Photo
                  </button>
                </div>

                {/* Account & Studio Items */}
                <div className="space-y-1 py-3">
                  {user && (
                    <>
                      <Link
                        to="/wishlist"
                        className="flex items-center justify-between px-2 py-2 text-[11px] font-medium tracking-[0.18em] text-[#171717] uppercase transition-colors hover:bg-[#F1ECE1] hover:text-[#A88B59] dark:text-[#F4F1EA] dark:hover:bg-[#242321]"
                      >
                        <span className="flex items-center gap-2.5">
                          <Heart className="h-3.5 w-3.5 text-[#A88B59]" /> Saved Specimens
                        </span>
                      </Link>
                      <Link
                        to="/profile"
                        className="flex items-center justify-between px-2 py-2 text-[11px] font-medium tracking-[0.18em] text-[#171717] uppercase transition-colors hover:bg-[#F1ECE1] hover:text-[#A88B59] dark:text-[#F4F1EA] dark:hover:bg-[#242321]"
                      >
                        <span className="flex items-center gap-2.5">
                          <UserIcon className="h-3.5 w-3.5 text-[#A88B59]" /> Collector Profile
                        </span>
                      </Link>
                    </>
                  )}

                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="flex items-center justify-between px-2 py-2 text-[11px] font-semibold tracking-[0.18em] text-[#A88B59] uppercase transition-colors hover:bg-[#F1ECE1] dark:text-[#D6C3A1] dark:hover:bg-[#242321]"
                    >
                      <span className="flex items-center gap-2.5">
                        <LayoutDashboard className="h-3.5 w-3.5" /> Curator Studio
                      </span>
                    </Link>
                  )}

                  {/* Theme Switcher */}
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex w-full cursor-pointer items-center justify-between px-2 py-2 text-left text-[11px] font-medium tracking-[0.18em] text-[#171717] uppercase transition-colors hover:bg-[#F1ECE1] hover:text-[#A88B59] dark:text-[#F4F1EA] dark:hover:bg-[#242321]"
                  >
                    <span className="flex items-center gap-2.5">
                      {isDark ? (
                        <Sun className="h-3.5 w-3.5 text-[#D6C3A1]" />
                      ) : (
                        <Moon className="h-3.5 w-3.5 text-[#A88B59]" />
                      )}
                      {isDark ? 'Warm Ivory Mode' : 'Deep Charcoal Mode'}
                    </span>
                  </button>
                </div>

                {/* Sign Out */}
                {user && (
                  <div className="border-t border-[#E7E1D6] pt-3 dark:border-[#2B2926]">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 px-2 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-rose-700 uppercase transition-colors hover:bg-rose-950/10"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Expanding Search Drawer */}
        <div
          className={`overflow-hidden border-t border-[#E7E1D6] bg-white transition-all duration-300 dark:border-[#2B2926] dark:bg-[#1A1918] ${
            searchOpen ? 'max-h-24 opacity-100' : 'max-h-0 border-t-0 opacity-0'
          }`}
        >
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3.5 sm:px-8"
          >
            <Search className="h-4 w-4 text-[#A88B59]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Swat emerald, pigeon-blood ruby, aquamarine, 925 ring..."
              className="w-full bg-transparent text-sm text-[#171717] placeholder-[#858078] focus:outline-none dark:text-[#F4F1EA]"
            />
            <button
              type="submit"
              className="cursor-pointer bg-[#171717] px-4 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#F8F5EF] uppercase transition hover:bg-[#A88B59] dark:bg-[#D6C3A1] dark:text-[#141413]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="cursor-pointer p-1 text-[#858078] hover:text-[#171717]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Collections Mega-Menu with Gemstone Thumbnails */}
        <div
          className={`hidden overflow-hidden border-t border-[#E7E1D6] bg-[#F8F5EF] shadow-xl transition-all duration-300 dark:border-[#2B2926] dark:bg-[#181716] lg:block ${
            megaMenuOpen ? 'max-h-[420px] opacity-100' : 'pointer-events-none max-h-0 border-t-0 opacity-0'
          }`}
        >
          <div className="mx-auto w-full px-10 py-8">
            <div className="mb-5 flex items-center justify-between border-b border-[#E7E1D6] pb-3 dark:border-[#2B2926]">
              <span className="text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
                Curated Gemstone Varieties &amp; Atelier Settings
              </span>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.18em] text-[#171717] uppercase hover:text-[#A88B59] dark:text-[#F4F1EA]"
              >
                Explore Complete Vault <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-6 gap-5">
              {MEGA_MENU_STONES.map((stone) => (
                <Link
                  key={stone.name}
                  to={stone.type ? `/shop?gemstone_type=${encodeURIComponent(stone.type)}` : '/shop'}
                  className="group block"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#ECE6DC]">
                    <img
                      src={stone.image}
                      alt={stone.name}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <h4 className="font-display mt-2.5 text-lg font-medium text-[#171717] transition-colors group-hover:text-[#A88B59] dark:text-[#F4F1EA]">
                    {stone.name}
                  </h4>
                  <p className="text-[11px] text-[#858078]">{stone.subtitle}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      <VisualSearchModal open={visualSearchOpen} onClose={() => setVisualSearchOpen(false)} />
    </>
  );
};



