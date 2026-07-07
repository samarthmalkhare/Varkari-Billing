export interface CustomizationOption {
  id: string;
  name: string;
  choices: string[];
  selectedChoice: string;
  priceModifiers?: Record<string, number>; // Extra cost for specific choices
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'Classic Idli' | 'Specialty Idli' | 'Healthy Idli' | 'Sides & Sweets' | 'Beverages';
  image?: string; // Icon or symbol representation
  isPopular?: boolean;
  isVegetarian: boolean;
  customizations: CustomizationOption[];
}

export interface CartItem {
  id: string; // unique cart item instance id (since same menu item can have different customizations)
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  customizations: CustomizationOption[];
  notes?: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'completed';

export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  dineOption: 'dine-in' | 'takeaway';
  tableNumber?: string; // Optional for dine-in
  paymentStatus: 'pending' | 'paid';
  paymentMethod: 'upi' | 'card' | 'netbanking';
  paymentId?: string;
  orderStatus: OrderStatus;
  createdAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  ordersCount: {
    pending: number;
    preparing: number;
    completed: number;
  };
  popularItems: { name: string; count: number }[];
}
