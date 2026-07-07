import React from 'react';
import { ChefHat, ShoppingCart, Eye, Store, RefreshCw } from 'lucide-react';

interface HeaderProps {
  currentView: 'customer' | 'owner';
  setView: (view: 'customer' | 'owner') => void;
  cartCount: number;
  openCart: () => void;
  pendingOrdersCount: number;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export default function Header({
  currentView,
  setView,
  cartCount,
  openCart,
  pendingOrdersCount,
  onRefresh,
  isRefreshing
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-xs" id="app-header">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-sm shadow-slate-900/20 border border-slate-800">
            <ChefHat className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-sans text-sm sm:text-base md:text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
              Varkari Idli House
            </h1>
            <p className="text-[9px] sm:text-[10px] font-mono text-emerald-600 uppercase tracking-widest font-semibold whitespace-nowrap">
              Digital Kitchen System
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-xs cursor-pointer"
            title="Sync Orders"
            id="btn-sync-orders"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          {/* Customer / Owner View Toggle */}
          <div className="flex items-center rounded-xl bg-slate-100 p-0.5 sm:p-1 border border-slate-200/50">
            <button
              onClick={() => setView('customer')}
              className={`flex items-center space-x-1 sm:space-x-1.5 rounded-lg px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                currentView === 'customer'
                  ? 'bg-white text-emerald-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              id="view-toggle-customer"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Menu</span>
            </button>
            <button
              onClick={() => setView('owner')}
              className={`relative flex items-center space-x-1 sm:space-x-1.5 rounded-lg px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                currentView === 'owner'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              id="view-toggle-owner"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Owner</span>
              {pendingOrdersCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 sm:h-4.5 sm:w-4.5 items-center justify-center rounded-full bg-rose-500 text-[8px] sm:text-[9px] font-black text-white animate-pulse">
                  {pendingOrdersCount}
                </span>
              )}
            </button>
          </div>

          {/* Cart Trigger (Only active in customer view) */}
          {currentView === 'customer' && (
            <button
              onClick={openCart}
              className="relative flex h-9 sm:h-10 items-center space-x-1.5 sm:space-x-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all border border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 shadow-md shadow-emerald-600/15 cursor-pointer hover:scale-102 active:scale-98"
              id="cart-trigger-btn"
            >
              <ShoppingCart className="h-4 w-4 text-emerald-50" />
              <span className="text-xs font-extrabold text-emerald-50">
                Cart
              </span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-slate-900 border border-amber-300 shadow-sm">
                {cartCount}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
