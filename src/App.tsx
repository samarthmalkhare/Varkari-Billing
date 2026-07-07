import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import CustomerMenu from './components/CustomerMenu';
import Cart from './components/Cart';
import PaymentGateway from './components/PaymentGateway';
import OwnerDashboard from './components/OwnerDashboard';
import { CartItem, Order, OrderStatus } from './types';
import { ChefHat, ShoppingBag, ArrowLeft, ShoppingCart } from 'lucide-react';

export default function App() {
  const [currentView, setView] = useState<'customer' | 'owner'>('customer');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);

  // Active checkout details (when on payment gateway screen)
  const [successOrder, setSuccessOrder] = useState<{ id: string; customerName: string; total: number } | null>(null);
  const [activeCheckoutDetails, setActiveCheckoutDetails] = useState<{
    customerName: string;
    customerPhone: string;
    dineOption: 'dine-in' | 'takeaway';
    tableNumber?: string;
    paymentMethod: 'upi' | 'card' | 'netbanking';
  } | null>(null);

  // Fetch all orders from server
  const fetchOrders = async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to sync orders:', error);
    } finally {
      if (!silent) setIsRefreshing(false);
    }
  };

  // Poll orders on mount & every 4 seconds to simulate real-time updates
  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => {
      fetchOrders(true); // silent background fetch
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Sync count of pending orders for header badge
  const pendingOrdersCount = orders.filter((o) => o.orderStatus === 'pending').length;

  // Total cart item quantity
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Cart actions
  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === newItem.id);
      if (existingIndex > -1) {
        const copy = [...prev];
        copy[existingIndex].quantity += newItem.quantity;
        return copy;
      }
      return [...prev, newItem];
    });
    // Do NOT automatically open the cart so the customer stays on the menu/orders page
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleProceedToPayment = (details: typeof activeCheckoutDetails) => {
    setActiveCheckoutDetails(details);
    setIsCartOpen(false); // Close cart sidebar to focus on payment gateway
  };

  // Submit order to API after successful payment
  const handlePaymentSuccess = async (paymentId: string) => {
    if (!activeCheckoutDetails) return;

    // Subtotal & taxes
    const subTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const tax = Math.round(subTotal * 0.05);
    const grandTotal = subTotal + tax;

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: cartItems,
          totalAmount: grandTotal,
          customerName: activeCheckoutDetails.customerName,
          customerPhone: activeCheckoutDetails.customerPhone,
          dineOption: activeCheckoutDetails.dineOption,
          tableNumber: activeCheckoutDetails.tableNumber,
          paymentMethod: activeCheckoutDetails.paymentMethod,
          paymentId
        })
      });

      if (response.ok) {
        const result = await response.json();
        // Clear customer ordering states
        setCartItems([]);
        setActiveCheckoutDetails(null);
        // Sync orders
        await fetchOrders();
        // Show success screen and stay on customer menu
        setSuccessOrder({
          id: result.id,
          customerName: result.customerName,
          total: result.totalAmount
        });
        setView('customer');
      } else {
        const errData = await response.json();
        alert(`Order placement failed: ${errData.error || 'Server error'}`);
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Network failure while placing order. Please try again.');
    }
  };

  // Update order status (accepting, completing)
  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        fetchOrders(true); // Silently update state
      } else {
        const err = await response.json();
        console.error('Failed to update status:', err.error);
      }
    } catch (error) {
      console.error('Network error during status update:', error);
    }
  };

  // Reset demo history
  const handleResetDatabase = async () => {
    if (!confirm('Are you sure you want to reset the order database to default demo data?')) return;
    try {
      const response = await fetch('/api/orders/reset', {
        method: 'POST'
      });
      if (response.ok) {
        fetchOrders();
      }
    } catch (error) {
      console.error('Failed to reset:', error);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-950 text-neutral-800" id="app-root">
      {/* Top sticky navigation and controls */}
      <Header
        currentView={currentView}
        setView={(view) => {
          setView(view);
          setActiveCheckoutDetails(null); // Cancel payment screen on route switch
        }}
        cartCount={cartCount}
        openCart={() => setIsCartOpen(true)}
        pendingOrdersCount={pendingOrdersCount}
        onRefresh={() => fetchOrders()}
        isRefreshing={isRefreshing}
      />

      {/* Main Content Layout */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 space-y-6" id="main-content-area">
        
        {/* CHECKOUT PAYMENT SCREEN (Interrupts menu when active) */}
        {activeCheckoutDetails ? (
          <div className="space-y-4 animate-in fade-in duration-300" id="checkout-view-overlay">
            {/* Back button */}
            <button
              onClick={() => setActiveCheckoutDetails(null)}
              className="inline-flex items-center space-x-1 text-xs font-bold text-neutral-500 hover:text-neutral-900 transition-colors"
              id="back-to-shop-btn"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Menu Shop</span>
            </button>

            {/* Customizer total */}
            <PaymentGateway
              details={activeCheckoutDetails}
              cartItems={cartItems}
              grandTotal={cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0) + Math.round(cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0) * 0.05)}
              onPaymentSuccess={handlePaymentSuccess}
              onCancel={() => {
                setActiveCheckoutDetails(null);
                setIsCartOpen(true); // Return back to sliding cart
              }}
            />
          </div>
        ) : (
          /* REGULAR PAGE VIEWS */
          currentView === 'customer' ? (
            <CustomerMenu onAddToCart={handleAddToCart} />
          ) : (
            <OwnerDashboard
              orders={orders}
              onUpdateStatus={handleUpdateStatus}
              onRefresh={() => fetchOrders()}
              isRefreshing={isRefreshing}
              onReset={handleResetDatabase}
            />
          )
        )}

      </main>

      {/* Beautiful Order Success Overlay Dialog */}
      {successOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs animate-in fade-in duration-200" id="order-success-overlay">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-center space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100/50">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            
            <div className="space-y-2">
              <h3 className="font-sans text-xl font-extrabold text-slate-900">Order Placed Successfully!</h3>
              <p className="text-xs font-semibold text-slate-500">
                Your delicious meal has been sent directly to the kitchen queue.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-150 p-4 text-left space-y-2.5">
              <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                <span>Order ID:</span>
                <span className="font-mono text-sm font-black text-slate-900">{successOrder.id}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                <span>Customer:</span>
                <span className="text-slate-800 font-extrabold">{successOrder.customerName}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                <span>Total Amount:</span>
                <span className="font-mono text-sm font-black text-emerald-700">₹{successOrder.total}</span>
              </div>
              <div className="pt-2 border-t border-slate-200/60 flex items-center space-x-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider justify-center">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                <span>Fresh preparation in progress</span>
              </div>
            </div>

            <button
              onClick={() => setSuccessOrder(null)}
              className="w-full rounded-xl bg-slate-900 hover:bg-slate-950 py-3 text-xs font-extrabold text-white shadow-xs transition-colors cursor-pointer"
              id="success-dismiss-btn"
            >
              Back to Menu
            </button>
          </div>
        </div>
      )}

      {/* Slide-out Sidebar Shopping Basket Drawer */}
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToPayment={handleProceedToPayment}
      />

      {/* Persistent Floating Bottom Cart Bar (highly visible checkout entrypoint) */}
      {currentView === 'customer' && cartCount > 0 && !isCartOpen && !activeCheckoutDetails && (
        <div className="fixed bottom-6 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:right-auto z-40 w-auto md:w-full md:max-w-md animate-in slide-in-from-bottom duration-300" id="floating-bottom-cart-bar">
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-slate-900 hover:bg-slate-950 p-4 sm:px-6 sm:py-4 text-white shadow-2xl border border-slate-800 transition-all active:scale-98 cursor-pointer ring-4 ring-emerald-500/20"
            id="floating-cart-inner-btn"
          >
            <div className="flex items-center space-x-3 text-left">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 border border-emerald-500 shrink-0">
                <ShoppingCart className="h-5 w-5 text-white animate-pulse" />
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-black text-slate-900 border border-amber-300">
                  {cartCount}
                </span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider leading-none mb-1">Basket Total</p>
                <p className="text-xs sm:text-sm font-black font-mono leading-none">
                  ₹{cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)}
                  <span className="text-[10px] font-semibold text-slate-400 ml-1.5 font-sans normal-case">
                    ({cartCount} {cartCount === 1 ? 'item' : 'items'})
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1 text-[11px] sm:text-xs font-black text-emerald-400 uppercase tracking-wider">
              <span>View Cart & Checkout</span>
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </div>
          </button>
        </div>
      )}

      {/* Simple Footer credit for visual finishing */}
      <footer className="border-t border-neutral-200/50 bg-white py-6" id="app-footer">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs font-medium text-neutral-400 sm:px-6">
          <p>© {new Date().getFullYear()} Idli Shop Digital Kitchen. Designed for seamless billing & operations.</p>
        </div>
      </footer>
    </div>
  );
}
