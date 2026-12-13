import React, { useState } from 'react';
import {
  Search,
  ShoppingCart,
  User,
  Truck,
  Menu,
  X,
  Sparkles,
  Heart,
  ShieldCheck,
  Zap,
  Tag
} from 'lucide-react';
import { useUI } from '../context/UIContext';
import { useCart } from '../context/CartContext';

export const Navbar = () => {
  const {
    activeTab,
    setActiveTab,
    setIsSearchOpen,
    setIsCartOpen,
    setIsAuthOpen,
    setIsQuizOpen,
    setIsTrackOrderOpen,
    user
  } = useUI();

  const { totalItemsCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id) => {
    if (activeTab !== 'home') {
      setActiveTab('home');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile Menu Toggle & Brand Logo */}
          <div className="flex items-center space-x-2.5 sm:space-x-3 flex-shrink-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Amega Max Brand Logo */}
            <div
              onClick={() => {
                setActiveTab('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="cursor-pointer flex items-center space-x-2.5 sm:space-x-3 group select-none flex-shrink-0"
            >
              <img
                src="/logo.png"
                alt="Amega Max Logo"
                className="w-10 h-10 sm:w-12 sm:h-12 object-contain group-hover:scale-105 transition-transform drop-shadow-sm rounded-full flex-shrink-0"
              />
              <div className="flex flex-col justify-center">
                <span className="text-xl sm:text-2xl font-black tracking-tight leading-none text-[#7A0000] whitespace-nowrap">
                  Amega Max
                </span>
                <span className="text-[10px] font-medium text-slate-500 tracking-[0.04em] leading-tight mt-0.5 whitespace-nowrap">
                  Omega-3 Super Strength
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 font-semibold text-xs xl:text-sm text-slate-600 whitespace-nowrap">
            
            <button
              onClick={() => {
                setActiveTab('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 xl:px-2.5 py-2 rounded-xl transition-colors ${
                activeTab === 'home'
                  ? 'text-[#7A0000] font-bold bg-rose-50'
                  : 'hover:text-[#7A0000] hover:bg-slate-50'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => scrollToSection('benefits-section')}
              className="px-2 xl:px-2.5 py-2 rounded-xl hover:text-[#7A0000] hover:bg-slate-50 transition-colors"
            >
              Health Benefits
            </button>

            <button
              onClick={() => scrollToSection('product-showcase')}
              className="px-2 xl:px-2.5 py-2 rounded-xl text-[#7A0000] hover:bg-rose-50 transition-colors flex items-center space-x-1.5"
            >
              <span>Offers</span>
              <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                40% OFF
              </span>
            </button>

            <button
              onClick={() => setIsQuizOpen(true)}
              className="flex items-center space-x-1.5 px-2 xl:px-2.5 py-2 rounded-xl text-slate-600 font-semibold hover:text-[#7A0000] hover:bg-rose-50 transition-colors group"
            >
              <Sparkles className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
              <span>Dosage Calculator</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('about');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 xl:px-2.5 py-2 rounded-xl transition-colors ${
                activeTab === 'about'
                  ? 'text-[#7A0000] font-bold bg-rose-50'
                  : 'hover:text-[#7A0000] hover:bg-slate-50'
              }`}
            >
              Purity & Science
            </button>

            <button
              onClick={() => {
                setActiveTab('faq');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 xl:px-2.5 py-2 rounded-xl transition-colors ${
                activeTab === 'faq'
                  ? 'text-[#7A0000] font-bold bg-rose-50'
                  : 'hover:text-[#7A0000] hover:bg-slate-50'
              }`}
            >
              FAQ
            </button>

            {/* Track Order */}
            <button
              onClick={() => setIsTrackOrderOpen(true)}
              className="flex items-center space-x-1 px-2 xl:px-2.5 py-2 rounded-xl text-slate-600 hover:text-[#7A0000] hover:bg-blue-50 transition-colors text-xs font-bold"
            >
              <Truck className="w-4 h-4 text-[#7A0000]" />
              <span>Track Order</span>
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            
            {/* Quick Offer Button */}
            <button
              onClick={() => scrollToSection('product-showcase')}
              className="hidden 2xl:flex items-center space-x-1.5 px-3 py-2 rounded-full bg-rose-50 text-[#7A0000] border border-rose-200 text-xs font-black hover:bg-rose-100 transition-colors whitespace-nowrap"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Buy 2 @ ₹778.80 (40% OFF)</span>
            </button>

            {/* User Account / Login */}
            <button
              onClick={() => setIsAuthOpen(true)}
              className="p-2 rounded-full text-slate-600 hover:bg-slate-100 hover:text-[#7A0000] transition-colors relative"
              aria-label="User Account"
            >
              <User className="w-5 h-5" />
              {user && (
                <span className="absolute bottom-1 right-1 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white"></span>
              )}
            </button>

            {/* Cart Drawer Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full bg-[#7A0000] text-white hover:bg-[#600000] shadow-md hover:shadow-lg transition-all transform hover:scale-105 focus:outline-none"
              aria-label={`Cart with ${totalItemsCount} items`}
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-slate-900 text-xs font-black w-5 h-5 rounded-full flex items-center justify-center shadow border-2 border-white animate-bounce">
                  {totalItemsCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-3 shadow-xl animate-in slide-in-from-top-4 duration-200">
          <div className="p-3 bg-rose-50 text-[#7A0000] rounded-2xl border border-rose-200 text-center font-black text-sm">
            🔥 Special Launch Offer: 40% OFF on 2 Bottles + FREE Shipping
          </div>

          <div className="space-y-1 text-sm font-semibold">
            <button
              onClick={() => {
                setActiveTab('home');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 px-3 rounded-xl text-slate-900 hover:bg-slate-50"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('benefits-section')}
              className="w-full text-left py-2.5 px-3 rounded-xl text-slate-900 hover:bg-slate-50"
            >
              Health Benefits
            </button>
            <button
              onClick={() => scrollToSection('product-showcase')}
              className="w-full text-left py-2.5 px-3 rounded-xl text-[#7A0000] font-bold hover:bg-rose-50 flex items-center justify-between"
            >
              <span>Omega-3 Pricing & Offers</span>
              <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                40% OFF
              </span>
            </button>
            <button
              onClick={() => {
                setIsQuizOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 px-3 rounded-xl text-slate-900 hover:bg-slate-50 flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Personalized Dosage Calculator</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('about');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 px-3 rounded-xl text-slate-900 hover:bg-slate-50"
            >
              About Amega Max & Purity Science
            </button>
            <button
              onClick={() => {
                setActiveTab('faq');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 px-3 rounded-xl text-slate-900 hover:bg-slate-50"
            >
              Frequently Asked Questions (FAQ)
            </button>
            <button
              onClick={() => {
                setIsTrackOrderOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left py-2.5 px-3 rounded-xl text-[#7A0000] font-bold hover:bg-blue-50 flex items-center space-x-2"
            >
              <Truck className="w-4 h-4" />
              <span>Track Your Order</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
