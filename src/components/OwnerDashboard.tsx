import React, { useState, useMemo } from 'react';
import { 
  ChefHat, 
  TrendingUp, 
  Inbox, 
  CheckCircle2, 
  AlertCircle, 
  ShoppingBag, 
  Smartphone, 
  Clock, 
  RefreshCw, 
  MessageSquare,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  History
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OwnerDashboardProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onReset: () => void;
}

export default function OwnerDashboard({
  orders,
  onUpdateStatus,
  onRefresh,
  isRefreshing,
  onReset
}: OwnerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'preparing' | 'completed'>('all');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  // Calculate live cumulative queue metrics
  const stats = useMemo(() => {
    let revenue = 0;
    let pending = 0;
    let preparing = 0;
    let completed = 0;
    const itemsCountMap: Record<string, number> = {};

    orders.forEach((o) => {
      // Calculate revenue from paid/completed orders
      if (o.paymentStatus === 'paid') {
        revenue += o.totalAmount;
      }

      // Count order states
      if (o.orderStatus === 'pending') pending++;
      else if (o.orderStatus === 'preparing') preparing++;
      else if (o.orderStatus === 'completed') completed++;

      // Count popular items
      o.items.forEach((item) => {
        itemsCountMap[item.name] = (itemsCountMap[item.name] || 0) + item.quantity;
      });
    });

    const popularItems = Object.entries(itemsCountMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    return {
      totalRevenue: revenue,
      pending,
      preparing,
      completed,
      popularItems
    };
  }, [orders]);

  // Filter main active orders based on active tab
  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return orders;
    return orders.filter((o) => o.orderStatus === activeTab);
  }, [orders, activeTab]);

  // Helper helper to check if two dates are same calendar day
  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  // Find all orders placed on the user-selected calendar date
  const selectedDayOrders = useMemo(() => {
    return orders.filter((o) => {
      const orderDate = new Date(o.createdAt);
      return isSameDay(orderDate, selectedDate);
    });
  }, [orders, selectedDate]);

  // Calculate total paid sales on that custom calendar date
  const selectedDayRevenue = useMemo(() => {
    return selectedDayOrders.reduce((sum, o) => {
      if (o.paymentStatus === 'paid') {
        return sum + o.totalAmount;
      }
      return sum;
    }, 0);
  }, [selectedDayOrders]);

  // Determine if a calendar date has any registered orders (for dots on days)
  const hasOrdersOnDate = (date: Date) => {
    return orders.some((o) => {
      const orderDate = new Date(o.createdAt);
      return isSameDay(orderDate, date);
    });
  };

  // Format active queue item's age/elapsed time
  const getElapsedTime = (isoString: string) => {
    const elapsedMs = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(elapsedMs / (60 * 1000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    return `${hours}h ago`;
  };

  // Build the calendar days grid
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 (Sunday) to 6 (Saturday)
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Previous month trailing days
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const prevMonthDays = Array.from({ length: startDayOfWeek }, (_, i) => {
      const dayVal = daysInPrevMonth - startDayOfWeek + 1 + i;
      return {
        day: dayVal,
        isCurrentMonth: false,
        date: new Date(year, month - 1, dayVal)
      };
    });

    // Current month days
    const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => {
      return {
        day: i + 1,
        isCurrentMonth: true,
        date: new Date(year, month, i + 1)
      };
    });

    // Next month leading days to round out 42 grid slots
    const totalSlots = 42;
    const nextMonthDaysCount = totalSlots - (prevMonthDays.length + currentMonthDays.length);
    const nextMonthDays = Array.from({ length: nextMonthDaysCount }, (_, i) => {
      return {
        day: i + 1,
        isCurrentMonth: false,
        date: new Date(year, month + 1, i + 1)
      };
    });

    return [...prevMonthDays, ...currentMonthDays, ...nextMonthDays];
  }, [currentMonth]);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start" id="owner-dashboard-root">
      
      {/* ================= LEFT MAIN COLUMN: ACTIVE KITCHEN QUEUE (8/12 Cols) ================= */}
      <div className="lg:col-span-8 space-y-6" id="owner-main-queue">
        
        {/* Order queue focus header card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm" id="live-dispatch-control">
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest block">Live Digital Kitchen</span>
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Active Orders Queue</h2>
            </div>

            {/* Manual Sync controls */}
            <div className="flex items-center space-x-2 self-start sm:self-auto" id="queue-actions">
              <button
                onClick={onRefresh}
                className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer active:scale-95 transition-all"
                id="queue-refresh-btn"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Sync Queue</span>
              </button>

              <button
                onClick={onReset}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer active:scale-95 transition-all"
                id="queue-reset-btn"
                title="Restore Demo Data"
              >
                Reset Demo
              </button>
            </div>
          </div>

          {/* Tab switches for state transitions */}
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl" id="queue-state-tabs">
            <button
              onClick={() => setActiveTab('all')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="tab-all"
            >
              All Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="tab-pending"
            >
              <span>Pending</span>
              <span className={`rounded-full px-1.5 py-0.2 text-[9px] font-black ${activeTab === 'pending' ? 'bg-white text-red-600' : 'bg-red-500 text-white'}`}>
                {stats.pending}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('preparing')}
              className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'preparing'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="tab-preparing"
            >
              <span>Preparing</span>
              <span className={`rounded-full px-1.5 py-0.2 text-[9px] font-black ${activeTab === 'preparing' ? 'bg-white text-emerald-600' : 'bg-emerald-600 text-white'}`}>
                {stats.preparing}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'completed'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="tab-completed"
            >
              <span>Completed</span>
              <span className={`rounded-full px-1.5 py-0.2 text-[9px] font-black ${activeTab === 'completed' ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}`}>
                {stats.completed}
              </span>
            </button>
          </div>
        </div>

        {/* Floating audio-visual warning box */}
        {stats.pending > 0 && (
          <div className="flex items-center justify-between rounded-2xl bg-red-50 border border-red-200 p-4 text-red-800 animate-pulse shadow-xs" id="queue-pending-banner">
            <div className="flex items-center space-x-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600 animate-bounce" />
              <div>
                <p className="text-xs font-black">🛎️ NEW ORDERS IN PIPELINE!</p>
                <p className="text-[10px] text-red-600/90 font-semibold">There are {stats.pending} pending tickets that need immediate kitchen attention.</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('pending')}
              className="rounded-xl bg-red-600 hover:bg-red-700 px-3 py-1.5 text-[10px] font-black text-white transition-all shadow-sm cursor-pointer"
              id="banner-focus-pending-btn"
            >
              Process
            </button>
          </div>
        )}

        {/* Filtered active orders list container */}
        {filteredOrders.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2" id="orders-cards-grid">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all hover:shadow-md ${
                  order.orderStatus === 'pending'
                    ? 'border-red-200 ring-2 ring-red-100/50'
                    : order.orderStatus === 'preparing'
                    ? 'border-emerald-200 ring-2 ring-emerald-100/30 bg-emerald-50/10'
                    : 'border-slate-200'
                }`}
                id={`order-card-${order.id}`}
              >
                <div>
                  {/* Top order metadata */}
                  <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-mono text-sm font-black text-slate-900">{order.id}</span>
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                          order.dineOption === 'dine-in'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                            : 'bg-slate-100 text-slate-800 border-slate-200/60'
                        }`}>
                          {order.dineOption === 'dine-in' ? `Table ${order.tableNumber || 'N/A'}` : 'Takeaway'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1 text-[10px] font-semibold text-slate-400 mt-1">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{getElapsedTime(order.createdAt)}</span>
                        <span>({new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})</span>
                      </div>
                    </div>

                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase border ${
                      order.orderStatus === 'pending'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : order.orderStatus === 'preparing'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse'
                        : 'bg-slate-900 text-slate-50 border-slate-950'
                    }`}>
                      {order.orderStatus}
                    </span>
                  </div>

                  {/* Customer information bar */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-500 py-3 border-b border-slate-100">
                    <div className="flex items-center space-x-1">
                      <ShoppingBag className="h-3 w-3 text-slate-400 shrink-0" />
                      <span className="truncate text-slate-700 font-extrabold">{order.customerName}</span>
                    </div>
                    <div className="flex items-center space-x-1 justify-end font-mono">
                      <Smartphone className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{order.customerPhone}</span>
                    </div>
                  </div>

                  {/* Items detailed breakdown */}
                  <div className="py-4 space-y-3" id={`items-box-${order.id}`}>
                    {order.items.map((item, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between items-start text-xs font-extrabold text-slate-800">
                          <span>
                            {item.name} <span className="font-mono text-[10px] text-emerald-700">x{item.quantity}</span>
                          </span>
                          <span className="font-mono text-slate-500">₹{item.price * item.quantity}</span>
                        </div>
                        
                        {item.customizations && item.customizations.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {item.customizations.map((c: any, i: number) => {
                              const isExtra = c.selectedChoice.includes('+₹');
                              return (
                                <span
                                  key={i}
                                  className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded border ${
                                    isExtra 
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-150' 
                                      : 'bg-slate-50 text-slate-500 border-slate-100'
                                  }`}
                                >
                                  {c.name}: {c.selectedChoice}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        {item.notes && (
                          <p className="text-[9px] font-black text-emerald-800 flex items-center space-x-1 bg-emerald-50/40 border border-emerald-100/30 rounded px-1.5 py-0.5 mt-1">
                            <MessageSquare className="h-2.5 w-2.5 shrink-0" />
                            <span>"{item.notes}"</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status shift controller CTA */}
                <div className="border-t border-slate-100 pt-4 flex items-center justify-between mt-auto">
                  <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Grand Total</span>
                    <span className="font-mono text-sm font-black text-slate-950">₹{order.totalAmount}</span>
                  </div>

                  {order.orderStatus === 'pending' && (
                    <button
                      onClick={() => onUpdateStatus(order.id, 'preparing')}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition-colors cursor-pointer active:scale-95"
                      id={`queue-accept-btn-${order.id}`}
                    >
                      Accept & Cook
                    </button>
                  )}

                  {order.orderStatus === 'preparing' && (
                    <button
                      onClick={() => onUpdateStatus(order.id, 'completed')}
                      className="rounded-xl bg-slate-900 hover:bg-slate-950 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition-colors cursor-pointer active:scale-95"
                      id={`queue-done-btn-${order.id}`}
                    >
                      Mark Done
                    </button>
                  )}

                  {order.orderStatus === 'completed' && (
                    <span className="flex items-center space-x-1 text-emerald-600 text-xs font-bold" id={`served-badge-${order.id}`}>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Served Hot</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/50 py-16 text-center" id="empty-queue-state">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-bold text-slate-900">No active orders in queue</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-xs leading-relaxed">
              There are no matching items under the "{activeTab}" filter. Switch to customer view to place demo tickets.
            </p>
          </div>
        )}
      </div>

      {/* ================= RIGHT COLUMN: SALES AUDIT & HISTORY SIDEBAR (4/12 Cols) ================= */}
      <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-4" id="owner-sidebar-audit">
        
        {/* Cumulative Live Sales Panel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm" id="sidebar-sales-card">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-slate-950 uppercase tracking-widest">Total Sales (Today)</h3>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-150 p-4 text-center sm:text-left lg:text-center">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Today's Sales Revenue</span>
              <span className="font-mono text-3xl font-black text-slate-900 block mt-1">₹{stats.totalRevenue}</span>
              <span className="text-[9px] text-emerald-600 font-bold block mt-1.5">100% collected digitally</span>
            </div>

            {/* Popular items scoreboard */}
            <div className="rounded-xl bg-slate-50 border border-slate-150 p-4 space-y-2.5">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Best Sellers Today</span>
              {stats.popularItems.length > 0 ? (
                <div className="space-y-2">
                  {stats.popularItems.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-xs">
                      <span className="truncate max-w-[70%] font-bold text-slate-800">{item.name}</span>
                      <span className="font-mono font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-[9px]">x{item.count} items</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-slate-400 font-medium italic block">No sales items tracked</span>
              )}
            </div>
          </div>
        </div>

        {/* Date Selector Audit Calendar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm" id="sidebar-calendar-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <CalendarIcon className="h-4 w-4 text-slate-500" />
              <h3 className="text-xs font-black text-slate-950 uppercase tracking-widest">Sales Calendar</h3>
            </div>
            
            {/* Month controls */}
            <div className="flex items-center space-x-1">
              <button
                onClick={handlePrevMonth}
                className="p-1 rounded-lg hover:bg-slate-50 text-slate-600 border border-slate-200 cursor-pointer transition-colors"
                title="Prev Month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1 rounded-lg hover:bg-slate-50 text-slate-600 border border-slate-200 cursor-pointer transition-colors"
                title="Next Month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Month Indicator Banner */}
          <div className="text-xs font-extrabold text-slate-800 bg-slate-50 py-1.5 px-3 rounded-lg text-center font-sans tracking-wide">
            {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>

          {/* Monthly grid */}
          <div className="space-y-1">
            <div className="grid grid-cols-7 text-center text-[10px] font-black text-slate-400 uppercase tracking-wider py-1">
              <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((dayObj, idx) => {
                const isSelected = isSameDay(dayObj.date, selectedDate);
                const isTodayDate = isSameDay(dayObj.date, new Date());
                const hasOrders = hasOrdersOnDate(dayObj.date);

                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedDate(dayObj.date)}
                    className={`relative flex h-8 flex-col items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      !dayObj.isCurrentMonth
                        ? 'text-slate-300 hover:bg-slate-50/50'
                        : isSelected
                        ? 'bg-slate-900 text-white shadow-xs font-black scale-105'
                        : isTodayDate
                        ? 'border border-emerald-500 bg-emerald-50/30 text-emerald-800'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{dayObj.day}</span>
                    {hasOrders && (
                      <span className={`absolute bottom-1 h-1 w-1 rounded-full ${isSelected ? 'bg-emerald-400' : 'bg-emerald-500'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Day specific sales auditing section */}
          <div className="border-t border-slate-100 pt-4 space-y-3" id="day-audit-section">
            <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-150">
              <div className="text-left">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Selected Day</span>
                <span className="text-xs font-black text-slate-800">
                  {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Day's Sales</span>
                <span className="font-mono text-sm font-black text-emerald-600 block">₹{selectedDayRevenue}</span>
              </div>
            </div>

            {/* Historical transaction list */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-wider px-0.5">
                <span>Day's History ({selectedDayOrders.length} orders)</span>
                {selectedDayOrders.length > 0 && <History className="h-3.5 w-3.5" />}
              </div>

              {selectedDayOrders.length > 0 ? (
                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1" id="history-scroll-box">
                  {selectedDayOrders.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-slate-150 bg-slate-50/30 p-2.5 hover:bg-slate-50 transition-colors space-y-1"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-[10px] font-black text-slate-800">{o.id}</span>
                        <span className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded border ${
                          o.orderStatus === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : o.orderStatus === 'preparing'
                            ? 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
                            : 'bg-red-50 text-red-700 border-red-100'
                        }`}>
                          {o.orderStatus}
                        </span>
                      </div>
                      <div className="flex justify-between items-end text-[10px] pt-0.5">
                        <div className="text-slate-600 font-semibold truncate max-w-[60%]">
                          {o.customerName}
                          <span className="text-slate-400 font-medium text-[9px]"> ({new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})</span>
                        </div>
                        <span className="font-mono font-black text-slate-900 shrink-0">₹{o.totalAmount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold italic block">No history logged for this day</span>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
