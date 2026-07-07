import React, { useState } from 'react';
import { ShoppingCart, Trash2, X, ChevronRight, User, Smartphone, MapPin, Store, CreditCard, MessageSquare } from 'lucide-react';
import { CartItem } from '../types';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onProceedToPayment: (details: {
    customerName: string;
    customerPhone: string;
    dineOption: 'dine-in' | 'takeaway';
    tableNumber?: string;
    paymentMethod: 'upi' | 'card' | 'netbanking';
  }) => void;
}

export default function Cart({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToPayment
}: CartProps) {
  // Checkout Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [dineOption, setDineOption] = useState<'dine-in' | 'takeaway'>('dine-in');
  const [tableNumber, setTableNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [formError, setFormError] = useState('');
  const [validationErrors, setValidationErrors] = useState<{
    name?: boolean;
    phone?: boolean;
    table?: boolean;
  }>({});

  if (!isOpen) return null;

  // Calculate Subtotals
  const subTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = Math.round(subTotal * 0.05); // 5% CGST/SGST
  const grandTotal = subTotal + tax;

  const handleNameChange = (val: string) => {
    setCustomerName(val);
    setValidationErrors(prev => ({ ...prev, name: false }));
    setFormError('');
  };

  const handlePhoneChange = (val: string) => {
    setCustomerPhone(val.replace(/\D/g, ''));
    setValidationErrors(prev => ({ ...prev, phone: false }));
    setFormError('');
  };

  const handleTableChange = (val: string) => {
    setTableNumber(val);
    setValidationErrors(prev => ({ ...prev, table: false }));
    setFormError('');
  };

  const handleDineOptionChange = (option: 'dine-in' | 'takeaway') => {
    setDineOption(option);
    setValidationErrors(prev => ({ ...prev, table: false }));
    setFormError('');
  };

  // Form Validation and submission
  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const errors: { name?: boolean; phone?: boolean; table?: boolean } = {};

    if (!customerName.trim()) {
      errors.name = true;
      setFormError('Please enter customer name.');
      setValidationErrors(errors);
      return;
    }
    if (!customerPhone.trim()) {
      errors.phone = true;
      setFormError('Please enter phone number.');
      setValidationErrors(errors);
      return;
    }
    if (!/^\d{10}$/.test(customerPhone.trim())) {
      errors.phone = true;
      setFormError('Please enter a valid 10-digit mobile number.');
      setValidationErrors(errors);
      return;
    }
    if (dineOption === 'dine-in' && !tableNumber.trim()) {
      errors.table = true;
      setFormError('Please enter or select a table number.');
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});

    // Call checkout trigger
    onProceedToPayment({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      dineOption,
      tableNumber: dineOption === 'dine-in' ? tableNumber.trim() : undefined,
      paymentMethod
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-neutral-950/60 backdrop-blur-xs" id="cart-drawer-overlay">
      {/* High-visibility top floating banner for validation errors */}
      {formError && (
        <div 
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-4 animate-in slide-in-from-top duration-300" 
          id="floating-validation-alert"
        >
          <div className="flex items-center justify-between space-x-3 rounded-2xl bg-rose-600 p-4 text-white shadow-xl border border-rose-500">
            <div className="flex items-center space-x-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20">
                <span className="text-sm font-bold">⚠️</span>
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black tracking-wider uppercase opacity-75">Missing Details</p>
                <p className="text-xs font-black leading-tight">{formError}</p>
              </div>
            </div>
            <button 
              type="button" 
              onClick={() => setFormError('')} 
              className="rounded-lg p-1 hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
              id="close-validation-alert"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10" id="cart-drawer-container">
        <div className="w-screen max-w-md transform bg-white shadow-2xl transition-all flex flex-col h-full animate-in slide-in-from-right duration-300">
          
          {/* Drawer Header */}
          <div className="border-b border-slate-100 p-6 flex items-center justify-between bg-slate-50" id="cart-drawer-header">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-extrabold text-slate-950">My Order Basket</h2>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-800">
                {cartItems.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="rounded-full bg-neutral-200/60 p-1.5 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 transition-colors"
              id="close-cart-btn"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Drawer Content Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin" id="cart-drawer-body">
            {cartItems.length > 0 ? (
              <>
                {/* Items List */}
                <div className="space-y-4" id="cart-items-list">
                  <h3 className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider">Selected Delicacies</h3>
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col space-y-2 rounded-2xl border border-neutral-100 bg-neutral-50 p-4 relative"
                      id={`cart-item-${item.id}`}
                    >
                      {/* Title & Delete */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-xs font-extrabold text-neutral-900">{item.name}</h4>
                          {/* Selected Customizations Details */}
                          {item.customizations && item.customizations.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.customizations.map((cust) => (
                                <span
                                  key={cust.id}
                                  className="inline-block rounded-md bg-white border border-neutral-200 px-1.5 py-0.5 text-[9px] font-bold text-neutral-500"
                                >
                                  {cust.name}: <strong className="text-neutral-700">{cust.selectedChoice}</strong>
                                </span>
                              ))}
                            </div>
                          )}
                          {/* Notes */}
                          {item.notes && (
                            <p className="mt-1.5 flex items-center space-x-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 rounded-md px-2 py-1">
                              <MessageSquare className="h-3 w-3 shrink-0" />
                              <span>"{item.notes}"</span>
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-neutral-400 hover:text-red-500 transition-colors p-1"
                          title="Remove item"
                          id={`remove-cart-item-${item.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Quantity & Price */}
                      <div className="flex items-center justify-between border-t border-neutral-200/50 pt-2.5 mt-2">
                        {/* Quantity controls */}
                        <div className="flex items-center space-x-2 bg-white rounded-lg border border-neutral-200 p-0.5">
                          <button
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="h-6 w-6 rounded hover:bg-neutral-100 text-xs font-bold text-neutral-600"
                            id={`cart-qty-dec-${item.id}`}
                          >
                            -
                          </button>
                          <span className="font-mono text-xs font-bold text-neutral-800 w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="h-6 w-6 rounded hover:bg-neutral-100 text-xs font-bold text-neutral-600"
                            id={`cart-qty-inc-${item.id}`}
                          >
                            +
                          </button>
                        </div>
                        {/* Cost */}
                        <span className="font-mono text-sm font-extrabold text-neutral-950">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Divider */}
                <hr className="border-neutral-100" />

                {/* Customer Checkout Form */}
                <form onSubmit={handleSubmitCheckout} className="space-y-4" id="billing-form">
                  <h3 className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider">Billing & Table Details</h3>
                  
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Customer Name</label>
                    <div className="relative">
                      <User className={`absolute top-3 left-3 h-4 w-4 transition-colors ${validationErrors.name ? 'text-rose-500' : 'text-slate-400'}`} />
                      <input
                        type="text"
                        placeholder="E.g., Samarth"
                        value={customerName}
                        onChange={(e) => handleNameChange(e.target.value)}
                        className={`w-full rounded-xl border py-2.5 pr-4 pl-9 text-xs font-bold placeholder-slate-400 focus:outline-none transition-all ${
                          validationErrors.name 
                            ? 'border-rose-500 bg-rose-50/30 text-rose-900 focus:border-rose-600 focus:ring-1 focus:ring-rose-600 animate-pulse'
                            : 'border-slate-200 bg-white text-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                        }`}
                        id="customer-name-field"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Mobile Number</label>
                    <div className="relative">
                      <Smartphone className={`absolute top-3 left-3 h-4 w-4 transition-colors ${validationErrors.phone ? 'text-rose-500' : 'text-slate-400'}`} />
                      <input
                        type="tel"
                        maxLength={10}
                        placeholder="10-Digit Mobile Number"
                        value={customerPhone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        className={`w-full rounded-xl border py-2.5 pr-4 pl-9 text-xs font-bold placeholder-slate-400 focus:outline-none transition-all ${
                          validationErrors.phone 
                            ? 'border-rose-500 bg-rose-50/30 text-rose-900 focus:border-rose-600 focus:ring-1 focus:ring-rose-600 animate-pulse'
                            : 'border-slate-200 bg-white text-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                        }`}
                        id="customer-phone-field"
                      />
                    </div>
                  </div>

                  {/* Dining Option Toggle */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Dining Choice</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleDineOptionChange('dine-in')}
                        className={`flex items-center justify-center space-x-1.5 rounded-xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                          dineOption === 'dine-in'
                            ? 'border-emerald-600 bg-emerald-50/40 text-emerald-700 ring-1 ring-emerald-600'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        id="dine-option-dinein"
                      >
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Dine-In</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDineOptionChange('takeaway')}
                        className={`flex items-center justify-center space-x-1.5 rounded-xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                          dineOption === 'takeaway'
                            ? 'border-emerald-600 bg-emerald-50/40 text-emerald-700 ring-1 ring-emerald-600'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        id="dine-option-takeaway"
                      >
                        <Store className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Takeaway</span>
                      </button>
                    </div>
                  </div>

                  {/* Table Number (Only if Dine-In) */}
                  {dineOption === 'dine-in' && (
                    <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-200">
                      <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Table / Seat Number</label>
                      <div className="grid grid-cols-5 gap-1.5" id="table-selector-grid">
                        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '12'].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => handleTableChange(num)}
                            className={`rounded-lg border py-1.5 text-xs font-mono font-bold transition-all cursor-pointer ${
                              tableNumber === num
                                ? 'bg-slate-900 border-slate-900 text-white'
                                : validationErrors.table
                                ? 'border-rose-400 bg-rose-50 text-rose-700 hover:border-rose-500 hover:bg-rose-100/50'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                            id={`table-selector-btn-${num}`}
                          >
                            T{num}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        placeholder="Or type other Table / Room Number..."
                        value={tableNumber}
                        onChange={(e) => handleTableChange(e.target.value)}
                        className={`w-full rounded-xl border py-2 pr-4 pl-3 text-xs font-bold placeholder-slate-400 focus:outline-none mt-2 transition-all ${
                          validationErrors.table
                            ? 'border-rose-500 bg-rose-50/30 text-rose-900 focus:border-rose-600 focus:ring-1 focus:ring-rose-600 animate-pulse'
                            : 'border-slate-200 bg-white text-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                        }`}
                        id="table-manual-input"
                      />
                    </div>
                  )}

                  {/* Payment Method Selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Payment Gateway</label>
                    <div className="space-y-2">
                      <label className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                        paymentMethod === 'upi' ? 'border-emerald-600 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-300'
                      }`} id="pay-method-upi-label">
                        <div className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'upi'}
                            onChange={() => setPaymentMethod('upi')}
                            className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300"
                            id="pay-method-upi-radio"
                          />
                          <span className="text-xs font-bold text-slate-800">Instant UPI (Paytm, PhonePe, GPay)</span>
                        </div>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-black uppercase">Popular</span>
                      </label>

                      <label className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                        paymentMethod === 'card' ? 'border-emerald-600 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-300'
                      }`} id="pay-method-card-label">
                        <div className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'card'}
                            onChange={() => setPaymentMethod('card')}
                            className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300"
                            id="pay-method-card-radio"
                          />
                          <span className="text-xs font-bold text-slate-800">Debit / Credit Card (Visa, RuPay, MC)</span>
                        </div>
                        <CreditCard className="h-4 w-4 text-slate-400" />
                      </label>

                      <label className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                        paymentMethod === 'netbanking' ? 'border-emerald-600 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-300'
                      }`} id="pay-method-netbanking-label">
                        <div className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'netbanking'}
                            onChange={() => setPaymentMethod('netbanking')}
                            className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300"
                            id="pay-method-netbanking-radio"
                          />
                          <span className="text-xs font-bold text-slate-800">Net Banking</span>
                        </div>
                        <span className="text-xs text-slate-400 font-medium">All Banks</span>
                      </label>
                    </div>
                  </div>

                  {/* Form Error Banner */}
                  {formError && (
                    <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-bold text-red-600 animate-pulse" id="checkout-error">
                      ⚠️ {formError}
                    </div>
                  )}

                  {/* Submit Hidden Button so enter key works */}
                  <button type="submit" className="hidden" />
                </form>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center" id="empty-cart-state">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <ShoppingCart className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">Your basket is empty</h3>
                <p className="mt-1 text-xs text-slate-500 max-w-xs leading-relaxed">
                  Head over to our delicious traditional menu and add some steaming hot idlis and coffee!
                </p>
                <button
                  onClick={onClose}
                  className="mt-6 rounded-full bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer"
                  id="browse-menu-btn"
                >
                  Browse Menu
                </button>
              </div>
            )}
          </div>

          {/* Drawer Footer (Price and Submit) */}
          {cartItems.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50 p-6 space-y-4 shadow-2xl" id="cart-drawer-footer">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-mono">₹{subTotal}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span>Tax & GST (5%)</span>
                  <span className="font-mono">₹{tax}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200/60 pt-2 text-sm font-black text-slate-900">
                  <span>Grand Total</span>
                  <span className="font-mono text-base text-emerald-700 font-extrabold">₹{grandTotal}</span>
                </div>
              </div>

              <button
                onClick={handleSubmitCheckout}
                className="w-full flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 py-3.5 text-xs font-extrabold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-98 cursor-pointer"
                id="cart-checkout-proceed-btn"
              >
                <span>Proceed to Payment Gateway</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
