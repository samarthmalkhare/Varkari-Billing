import React, { useState, useMemo } from 'react';
import { Search, Sparkles, Coffee, Heart, Leaf, Disc, Plus, Check, Info } from 'lucide-react';
import { MenuItem, CustomizationOption, CartItem } from '../types';
import { MENU_ITEMS } from '../data/menu';

interface CustomerMenuProps {
  onAddToCart: (item: CartItem) => void;
}

export default function CustomerMenu({ onAddToCart }: CustomerMenuProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [customizationState, setCustomizationState] = useState<CustomizationOption[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [itemNotes, setItemNotes] = useState('');

  // Categories list
  const categories = ['All', 'Classic Idli', 'Specialty Idli', 'Healthy Idli', 'Sides & Sweets', 'Beverages'];

  // Map categories to visual icons
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Classic Idli':
        return <Disc className="h-4 w-4 text-amber-500" />;
      case 'Specialty Idli':
        return <Sparkles className="h-4 w-4 text-purple-500" />;
      case 'Healthy Idli':
        return <Leaf className="h-4 w-4 text-emerald-500" />;
      case 'Sides & Sweets':
        return <Heart className="h-4 w-4 text-rose-500" />;
      case 'Beverages':
        return <Coffee className="h-4 w-4 text-cyan-500" />;
      default:
        return null;
    }
  };

  // Filter and search menu items
  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchTerm]);

  // Open customization modal
  const startCustomization = (item: MenuItem) => {
    setCustomizingItem(item);
    // Create a deep copy of customization options to manipulate
    setCustomizationState(JSON.parse(JSON.stringify(item.customizations)));
    setQuantity(1);
    setItemNotes('');
  };

  // Quick add item to cart directly with default customizations
  const handleQuickAdd = (item: MenuItem) => {
    const custHash = item.customizations.map(o => `${o.id}:${o.selectedChoice}`).join('|');
    const uniqueCartId = `${item.id}-${custHash}-default`;

    const cartItem: CartItem = {
      id: uniqueCartId,
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      customizations: JSON.parse(JSON.stringify(item.customizations)),
    };

    onAddToCart(cartItem);
  };

  // Handle customization choice change
  const handleChoiceChange = (optionId: string, choice: string) => {
    setCustomizationState(prev =>
      prev.map(opt => (opt.id === optionId ? { ...opt, selectedChoice: choice } : opt))
    );
  };

  // Calculate customized unit price
  const currentUnitPrice = useMemo(() => {
    if (!customizingItem) return 0;
    let price = customizingItem.price;
    customizationState.forEach(option => {
      if (option.priceModifiers && option.priceModifiers[option.selectedChoice]) {
        price += option.priceModifiers[option.selectedChoice];
      }
    });
    return price;
  }, [customizingItem, customizationState]);

  // Submit customized item to cart
  const handleAddConfirm = () => {
    if (!customizingItem) return;

    // Create a unique hash/id for this customized item instance in the cart
    const custHash = customizationState.map(o => `${o.id}:${o.selectedChoice}`).join('|');
    const uniqueCartId = `${customizingItem.id}-${custHash}-${itemNotes}`;

    const cartItem: CartItem = {
      id: uniqueCartId,
      menuItemId: customizingItem.id,
      name: customizingItem.name,
      price: currentUnitPrice,
      quantity,
      customizations: customizationState,
      notes: itemNotes.trim() || undefined
    };

    onAddToCart(cartItem);
    setCustomizingItem(null);
  };

  return (
    <div className="space-y-6" id="customer-menu-container">
      {/* Visual Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-950 px-6 py-12 text-white shadow-xl sm:px-12 border border-slate-800" id="hero-banner">
        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
            📍 Authentic South Indian Recipe
          </span>
          <h2 className="mt-4 font-sans text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
            Steaming Hot Idlis, <span className="text-emerald-400">Steamed to Perfection</span>
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Enjoy fluffy cloud-like idlis seasoned with pure aromatic cow ghee, freshly ground spicy gunpowder podi, and traditional piping hot sambar!
          </p>
        </div>
        <div className="absolute right-0 bottom-0 opacity-15 translate-x-12 translate-y-12">
          <Disc className="h-64 w-64 animate-spin-slow text-white" />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0" id="filter-panel">
        {/* Category Pill Buttons */}
        <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 scrollbar-none" id="category-scroller">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`flex items-center space-x-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 ${
                selectedCategory === category
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
              id={`cat-filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {getCategoryIcon(category)}
              <span>{category}</span>
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative w-full max-w-xs self-start md:self-auto" id="search-container">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search delicious idlis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full border border-slate-200 bg-white py-2 pr-4 pl-9 text-xs font-semibold text-slate-800 placeholder-slate-400 shadow-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            id="search-input"
          />
        </div>
      </div>

      {/* Menu Cards Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" id="menu-grid">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 transition-all duration-350 hover:border-emerald-500 hover:shadow-xl hover:-translate-y-1"
              id={`menu-item-card-${item.id}`}
            >
              <div>
                {/* Meta Tags */}
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center space-x-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                    <span>100% Veg</span>
                  </span>
                  {item.isPopular && (
                    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200/50">
                      🔥 Bestseller
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="mt-4">
                  <h3 className="font-sans text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                    {item.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-500 leading-relaxed min-h-[32px]">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Price & Action */}
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Price</span>
                  <span className="font-mono text-lg font-black text-slate-950">
                    ₹{item.price}
                  </span>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => startCustomization(item)}
                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-700 transition-all cursor-pointer"
                    id={`customize-btn-${item.id}`}
                  >
                    Customize
                  </button>
                  <button
                    onClick={() => handleQuickAdd(item)}
                    className="flex items-center space-x-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                    id={`quick-add-btn-${item.id}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 py-16 text-center" id="empty-menu-state">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-sm font-bold text-neutral-900">No delicious matches found</h3>
          <p className="mt-1 text-xs text-neutral-500 max-w-xs">
            We couldn't find anything matching your filters. Try selecting "All" or adjusting your search term.
          </p>
        </div>
      )}

      {/* Customization Dialog Modal */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs animate-in fade-in duration-200" id="customization-modal">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="relative border-b border-slate-100 bg-slate-50 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                    {customizingItem.category}
                  </span>
                  <h3 className="mt-2 font-sans text-lg font-extrabold text-slate-950">
                    Customize {customizingItem.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-slate-500 leading-relaxed">
                    {customizingItem.description}
                  </p>
                </div>
                <button
                  onClick={() => setCustomizingItem(null)}
                  className="rounded-full bg-slate-200/60 p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-950 transition-colors"
                  id="close-customize-modal"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Body (Customizations) */}
            <div className="max-h-[350px] overflow-y-auto p-6 space-y-5 scrollbar-thin">
              {customizationState.map((option) => (
                <div key={option.id} className="space-y-2 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                    {option.name}
                  </h4>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {option.choices.map((choice) => {
                      const isSelected = option.selectedChoice === choice;
                      const modifier = option.priceModifiers?.[choice];
                      return (
                        <button
                          key={choice}
                          onClick={() => handleChoiceChange(option.id, choice)}
                          className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all ${
                            isSelected
                              ? 'border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                          id={`choice-${option.id}-${choice.replace(/\s+/g, '-').replace(/[^\w-]/g, '')}`}
                        >
                          <span className="text-xs font-bold text-slate-800">{choice}</span>
                          {modifier && modifier > 0 ? (
                            <span className="font-mono text-[10px] font-black text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                              +₹{modifier}
                            </span>
                          ) : isSelected ? (
                            <Check className="h-3 w-3 text-emerald-700" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Special Instructions Input */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block">
                  Cooking Notes / Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={itemNotes}
                  onChange={(e) => setItemNotes(e.target.value)}
                  placeholder="E.g., Make it extra hot, no green chillies, pack chutney separately..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  id="custom-instructions-input"
                />
              </div>
            </div>

            {/* Modal Footer (Qty, Total, and Add to Cart) */}
            <div className="border-t border-slate-100 bg-slate-50 p-6 flex items-center justify-between">
              {/* Quantity Counter */}
              <div className="flex items-center space-x-3 rounded-xl border border-slate-200 bg-white p-1">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 font-bold"
                  id="qty-decrement"
                >
                  -
                </button>
                <span className="font-mono text-sm font-bold text-slate-900 w-4 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 font-bold"
                  id="qty-increment"
                >
                  +
                </button>
              </div>

              {/* Total and Action Button */}
              <button
                onClick={handleAddConfirm}
                className="flex flex-1 ml-4 items-center justify-between rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all"
                id="confirm-add-to-cart"
              >
                <span>Add to Cart</span>
                <span className="font-mono font-black border-l border-white/20 pl-4 text-sm">
                  ₹{currentUnitPrice * quantity}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
