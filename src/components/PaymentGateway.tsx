import React, { useState, useEffect, useRef } from 'react';
import { Shield, QrCode, Smartphone, CreditCard, Lock, CheckCircle2, RotateCw, Sparkles, Receipt, Clock, ExternalLink } from 'lucide-react';
import { CartItem } from '../types';

interface PaymentDetails {
  customerName: string;
  customerPhone: string;
  dineOption: 'dine-in' | 'takeaway';
  tableNumber?: string;
  paymentMethod: 'upi' | 'card' | 'netbanking';
}

interface PaymentGatewayProps {
  details: PaymentDetails;
  cartItems: CartItem[];
  grandTotal: number;
  onPaymentSuccess: (paymentId: string) => void;
  onCancel: () => void;
}

export default function PaymentGateway({
  details,
  cartItems,
  grandTotal,
  onPaymentSuccess,
  onCancel
}: PaymentGatewayProps) {
  const [paymentStep, setPaymentStep] = useState<'checkout' | 'processing' | 'otp' | 'success'>('checkout');
  const [otpValue, setOtpValue] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(details.customerName || '');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minute countdown for UPI
  const [simulatedTxnId, setSimulatedTxnId] = useState('');

  // Generate simulated Txn ID on load
  useEffect(() => {
    setSimulatedTxnId('TXN-' + Math.floor(10000000 + Math.random() * 90000000));
  }, []);

  // UPI Countdown Timer
  useEffect(() => {
    if (details.paymentMethod !== 'upi' || paymentStep !== 'checkout') return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [details.paymentMethod, paymentStep]);

  // Format time (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Auto-simulate successful UPI scan after 8 seconds
  useEffect(() => {
    if (details.paymentMethod === 'upi' && paymentStep === 'checkout') {
      const timer = setTimeout(() => {
        handleTriggerPayment();
      }, 7000); // Trigger simulated pay in 7 seconds
      return () => clearTimeout(timer);
    }
  }, [paymentStep, details.paymentMethod]);

  const handleTriggerPayment = () => {
    setPaymentStep('processing');
    setTimeout(() => {
      if (details.paymentMethod === 'card') {
        setPaymentStep('otp'); // Cards request OTP first
      } else {
        setPaymentStep('success'); // UPI and netbanking proceed directly
      }
    }, 2500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpValue.length === 6) {
      setPaymentStep('processing');
      setTimeout(() => {
        setPaymentStep('success');
      }, 2000);
    }
  };

  // Notify parent component about completion
  const handleFinalizeOrder = () => {
    onPaymentSuccess(simulatedTxnId);
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-6" id="payment-gateway-wrapper">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4" id="payment-gateway-header">
        <div className="flex items-center space-x-2">
          <Shield className="h-5 w-5 text-emerald-600" />
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 tracking-tight">Idli Shop Secure Pay</h2>
            <p className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">PCI-DSS Certified Gateway</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-semibold text-slate-400 uppercase block">Amount to pay</span>
          <span className="font-mono text-lg font-black text-emerald-700">₹{grandTotal}</span>
        </div>
      </div>

      {/* RENDER STEPS */}
      {paymentStep === 'checkout' && (
        <div className="space-y-5 animate-in fade-in duration-200" id="step-checkout">
          
          {/* UPI GATEWAY DESIGN */}
          {details.paymentMethod === 'upi' && (
            <div className="flex flex-col items-center text-center space-y-4" id="upi-simulator">
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                QR Code expires in <span className="font-mono font-black text-emerald-700">{formatTime(timeLeft)}</span>
              </span>

              {/* GORGEOUS CSS MOCK QR CODE */}
              <div className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-inner">
                <div className="grid grid-cols-5 gap-1.5 h-44 w-44 bg-slate-50 p-2 border border-dashed border-emerald-600 rounded-lg">
                  {/* Decorative QR Corners */}
                  <div className="border-4 border-slate-900 h-9 w-9 rounded-sm"></div>
                  <div className="col-span-3"></div>
                  <div className="border-4 border-slate-900 h-9 w-9 rounded-sm"></div>
                  <div className="col-span-5 h-6 flex justify-center items-center">
                    <span className="text-[10px] font-extrabold font-mono text-emerald-600">IDLI-BHIM-UPI</span>
                  </div>
                  <div className="border-4 border-slate-900 h-9 w-9 rounded-sm"></div>
                  <div className="col-span-3"></div>
                  <div className="border-2 border-slate-900 border-dashed h-9 w-9 rounded-sm flex items-center justify-center bg-emerald-50">
                    <QrCode className="h-5 w-5 text-emerald-700" />
                  </div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-white/5 opacity-0 hover:opacity-100 transition-opacity">
                  <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded">Simulating Scanner</span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-800">Scan QR Code using Paytm, PhonePe, or GPay</p>
                <p className="text-[10px] text-slate-400 font-medium">Or wait 7 seconds to auto-approve payment simulation.</p>
              </div>

              {/* Fast-forward payment simulator */}
              <button
                onClick={handleTriggerPayment}
                className="inline-flex items-center space-x-1.5 text-xs font-extrabold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-full transition-all"
                id="simulate-scan-btn"
              >
                <RotateCw className="h-3.5 w-3.5 animate-spin-slow" />
                <span>Simulate Scan Payment</span>
              </button>
            </div>
          )}

          {/* CARD PAYMENT INTERFACE */}
          {details.paymentMethod === 'card' && (
            <div className="space-y-4" id="card-simulator">
              {/* Card visual UI */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 p-5 text-white shadow-xl h-44 flex flex-col justify-between" id="visual-credit-card">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Primary Bank</span>
                    <span className="text-xs font-black italic">Platinum Elite</span>
                  </div>
                  <span className="text-sm font-extrabold italic text-emerald-400">RuPay</span>
                </div>

                <div className="space-y-1">
                  <span className="font-mono text-base font-bold tracking-widest block">
                    {cardNumber ? cardNumber.replace(/(\d{4})/g, '$1 ').trim() : '•••• •••• •••• ••••'}
                  </span>
                  <div className="flex justify-between text-xs font-mono">
                    <div>
                      <span className="text-[8px] text-slate-400 block uppercase">Card Holder</span>
                      <span className="uppercase text-[10px] font-bold">{cardHolder || 'CUSTOMER NAME'}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 block uppercase">Expires</span>
                      <span className="text-[10px] font-bold">{cardExpiry || 'MM/YY'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="space-y-3" id="card-input-form">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Card Number</label>
                  <input
                    type="text"
                    maxLength={16}
                    placeholder="1234567890123456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-mono font-bold text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
                    id="card-number-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Expiration Date</label>
                    <input
                      type="text"
                      maxLength={5}
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, '');
                        if (val.length > 2) {
                          val = val.slice(0, 2) + '/' + val.slice(2, 4);
                        }
                        setCardExpiry(val);
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-mono font-bold text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
                      id="card-expiry-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">CVV</label>
                    <input
                      type="password"
                      maxLength={3}
                      placeholder="•••"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-mono font-bold text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
                      id="card-cvv-input"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={cardNumber.length < 16 || cardExpiry.length < 5 || cardCvv.length < 3}
                  onClick={handleTriggerPayment}
                  className="w-full rounded-xl bg-slate-900 py-3 text-xs font-extrabold text-white shadow-md hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                  id="card-pay-btn"
                >
                  Pay Securely ₹{grandTotal}
                </button>
              </div>
            </div>
          )}

          {/* NETBANKING INTERFACE */}
          {details.paymentMethod === 'netbanking' && (
            <div className="space-y-4 animate-in fade-in" id="netbanking-simulator">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Select Bank Account</label>
              <div className="grid grid-cols-2 gap-2" id="netbanking-grid">
                {['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'Punjab National Bank'].map((bank) => (
                  <button
                    key={bank}
                    onClick={() => setSelectedBank(bank)}
                    className={`flex items-center space-x-2 rounded-xl border p-3.5 text-left transition-all ${
                      selectedBank === bank
                        ? 'border-emerald-600 bg-emerald-50/20 text-emerald-800 ring-1 ring-emerald-600'
                        : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
                    }`}
                    id={`netbank-btn-${bank.replace(/\s+/g, '-')}`}
                  >
                    <div className="h-2 w-2 rounded-full bg-emerald-600"></div>
                    <span className="text-xs font-bold">{bank}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleTriggerPayment}
                className="w-full rounded-xl bg-emerald-600 py-3 text-xs font-extrabold text-white shadow-md hover:bg-emerald-700 transition-colors cursor-pointer"
                id="netbanking-pay-btn"
              >
                Log In & Pay with {selectedBank}
              </button>
            </div>
          )}

          {/* Secondary back-cancel option */}
          <button
            onClick={onCancel}
            className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors py-1 cursor-pointer"
            id="cancel-payment-btn"
          >
            Cancel and Return to Cart
          </button>
        </div>
      )}

      {/* STEP PROCESSING PAYMENT */}
      {paymentStep === 'processing' && (
        <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 animate-in fade-in" id="step-processing">
          <div className="relative">
            <div className="h-14 w-14 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin"></div>
            <Lock className="absolute top-4 left-4 h-6 w-6 text-emerald-600 animate-pulse" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-extrabold text-slate-900">Authorizing Secure Transaction</h3>
            <p className="text-xs text-slate-400 font-medium">Please do not refresh this page or close the browser.</p>
          </div>
        </div>
      )}

      {/* STEP OTP VERIFICATION FOR CARDS */}
      {paymentStep === 'otp' && (
        <form onSubmit={handleVerifyOtp} className="space-y-4 animate-in fade-in" id="step-otp">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-center space-y-1">
            <p className="text-xs font-bold text-slate-800">OTP Sent Successfully!</p>
            <p className="text-[10px] text-slate-400 font-medium">We sent a 6-digit verification code to customer mobile {details.customerPhone}.</p>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Enter OTP Code (Simulate: 123456)</label>
            <input
              type="text"
              maxLength={6}
              placeholder="••••••"
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))}
              className="w-full text-center rounded-xl border border-slate-200 bg-white py-3 font-mono text-lg font-black tracking-widest text-slate-800 focus:border-emerald-500 focus:outline-none"
              id="otp-input-field"
            />
          </div>

          <button
            type="submit"
            disabled={otpValue.length < 6}
            className="w-full rounded-xl bg-emerald-600 py-3 text-xs font-extrabold text-white shadow-md hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            id="otp-verify-submit"
          >
            Verify & Authorize Payment
          </button>
        </form>
      )}

      {/* STEP SUCCESSFUL RECEIPT */}
      {paymentStep === 'success' && (
        <div className="space-y-6 animate-in zoom-in-95 duration-300" id="step-success">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 animate-bounce">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Payment Received successfully!</h3>
            <p className="text-xs text-slate-500 font-medium max-w-sm">
              Your billing invoice is processed, and your order is now pushed to the chef's dashboard.
            </p>
          </div>

          {/* RECEIPT DESIGN */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4 shadow-sm relative" id="receipt-box">
            {/* Receipt Decorative Notch */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
            
            <div className="flex items-center justify-between text-xs font-extrabold border-b border-slate-200/60 pb-3">
              <div className="flex items-center space-x-1">
                <Receipt className="h-4 w-4 text-slate-500" />
                <span className="text-slate-900">Billing Invoice Receipt</span>
              </div>
              <span className="font-mono text-emerald-700">PAID</span>
            </div>

            {/* Invoice Metadata */}
            <div className="grid grid-cols-2 gap-3 text-[10px] font-semibold text-slate-500 font-mono">
              <div>
                <span className="block text-slate-400 font-sans uppercase">CUSTOMER</span>
                <span className="text-slate-800 font-bold font-sans">{details.customerName}</span>
              </div>
              <div>
                <span className="block text-slate-400 font-sans uppercase">PHONE</span>
                <span className="text-slate-800 font-bold">{details.customerPhone}</span>
              </div>
              <div>
                <span className="block text-slate-400 font-sans uppercase">TRANSACTION ID</span>
                <span className="text-slate-800 font-bold">{simulatedTxnId}</span>
              </div>
              <div>
                <span className="block text-slate-400 font-sans uppercase">DINING TYPE</span>
                <span className="text-slate-800 font-bold uppercase font-sans">
                  {details.dineOption} {details.tableNumber ? `(Table T${details.tableNumber})` : ''}
                </span>
              </div>
            </div>

            {/* Items breakdown list */}
            <div className="border-t border-slate-200/60 pt-3 space-y-2">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase block">Purchased Items</span>
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-start text-xs font-bold text-slate-800">
                  <div className="max-w-[70%]">
                    <span>{item.name} <span className="font-mono text-[10px] text-slate-400">x{item.quantity}</span></span>
                    {item.customizations && item.customizations.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {item.customizations.map(c => (
                          <span key={c.id} className="text-[9px] font-medium text-slate-400">
                            {c.name}: {c.selectedChoice}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="font-mono">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="border-t border-dashed border-slate-300 pt-3 flex justify-between items-center text-sm font-black text-slate-900">
              <span>Total Paid Amount (incl. Tax)</span>
              <span className="font-mono text-base text-emerald-700 font-extrabold">₹{grandTotal}</span>
            </div>
          </div>

          {/* Active Order Progress Tracker Simulation */}
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/20 p-4 space-y-3" id="delivery-tracker">
            <h4 className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider flex items-center space-x-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>Real-Time Kitchen Queue Tracking</span>
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center rounded-lg bg-slate-900 text-white p-2 text-[10px] font-extrabold shadow">
                Placed & Paid
              </div>
              <div className="text-center rounded-lg bg-emerald-100 border border-emerald-200 text-emerald-800 p-2 text-[10px] font-extrabold animate-pulse">
                Chef Preparing...
              </div>
              <div className="text-center rounded-lg bg-slate-100 text-slate-400 p-2 text-[10px] font-extrabold">
                Completed
              </div>
            </div>
            <p className="text-[10px] text-slate-600 font-medium leading-relaxed text-center">
              Chef is starting the preparation of your orders. Toggle the <strong>"Owner Board"</strong> at the top to watch and manage your active orders in real time!
            </p>
          </div>

          {/* Done CTA */}
          <button
            onClick={handleFinalizeOrder}
            className="w-full flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 py-3.5 text-xs font-extrabold text-white shadow-md shadow-emerald-600/10 hover:bg-emerald-700 transition-all cursor-pointer"
            id="complete-payment-cta"
          >
            <span>Confirm Order & Open Owner Board</span>
            <ExternalLink className="h-4 w-4" />
          </button>
        </div>
      )}

    </div>
  );
}
