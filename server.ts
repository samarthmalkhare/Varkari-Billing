import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory order store
interface Order {
  id: string;
  items: any[];
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  dineOption: 'dine-in' | 'takeaway';
  tableNumber?: string;
  paymentStatus: 'pending' | 'paid';
  paymentMethod: 'upi' | 'card' | 'netbanking';
  paymentId?: string;
  orderStatus: 'pending' | 'preparing' | 'completed';
  createdAt: string;
}

// Initial demo orders for visual representation on startup
let orders: Order[] = [
  {
    id: 'IDL-3024',
    customerName: 'Samarth Malkhare',
    customerPhone: '9876543210',
    dineOption: 'dine-in',
    tableNumber: '4',
    totalAmount: 215,
    paymentStatus: 'paid',
    paymentMethod: 'upi',
    paymentId: 'TXN-91823019',
    orderStatus: 'completed',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45m ago
    items: [
      {
        id: '1',
        menuItemId: 'ghee_podi_idli',
        name: 'Ghee Podi Idli (2 Pcs)',
        price: 90,
        quantity: 2,
        customizations: [
          { name: 'Ghee Level', selectedChoice: 'Extra Ghee (+₹15)' },
          { name: 'Gunpowder/Podi Spice', selectedChoice: 'Extra Spicy' }
        ]
      },
      {
        id: '2',
        menuItemId: 'masala_chai',
        name: 'Ginger Cardamom Masala Chai',
        price: 35,
        quantity: 1,
        customizations: [
          { name: 'Sugar Level', selectedChoice: 'Regular Sugar' },
          { name: 'Temperature', selectedChoice: 'Steaming Hot' }
        ]
      }
    ]
  },
  {
    id: 'IDL-3025',
    customerName: 'Aishwarya Patil',
    customerPhone: '9422019283',
    dineOption: 'takeaway',
    totalAmount: 140,
    paymentStatus: 'paid',
    paymentMethod: 'card',
    paymentId: 'TXN-49120934',
    orderStatus: 'preparing',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15m ago
    items: [
      {
        id: '3',
        menuItemId: 'classic_idli',
        name: 'Classic Steamed Idli (2 Pcs)',
        price: 60,
        quantity: 1,
        customizations: [
          { name: 'Ghee Level', selectedChoice: 'Regular Ghee' },
          { name: 'Chutney & Sambar', selectedChoice: 'Extra Sambar (+₹15)' }
        ]
      },
      {
        id: '4',
        menuItemId: 'pineapple_sheera',
        name: 'Pure Ghee Pineapple Sheera',
        price: 70,
        quantity: 1,
        customizations: [
          { name: 'Ghee Richness', selectedChoice: 'Standard Ghee' }
        ]
      }
    ]
  },
  {
    id: 'IDL-3026',
    customerName: 'Karthik Rao',
    customerPhone: '9112233445',
    dineOption: 'dine-in',
    tableNumber: '12',
    totalAmount: 115,
    paymentStatus: 'paid',
    paymentMethod: 'upi',
    paymentId: 'TXN-77391023',
    orderStatus: 'pending',
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(), // 3m ago
    items: [
      {
        id: '5',
        menuItemId: 'button_sambar_idli',
        name: 'Button Sambar Idli (10 Pcs)',
        price: 95,
        quantity: 1,
        customizations: [
          { name: 'Ghee Level', selectedChoice: 'Regular Ghee' }
        ]
      },
      {
        id: '6',
        menuItemId: 'masala_chai',
        name: 'Ginger Cardamom Masala Chai',
        price: 35,
        quantity: 1,
        customizations: [
          { name: 'Sugar Level', selectedChoice: 'Half Sugar' }
        ]
      }
    ]
  }
];

// --- API Endpoints ---

// Get all orders
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

// Create new order (received from customer after checkout)
app.post('/api/orders', (req, res) => {
  try {
    const {
      items,
      totalAmount,
      customerName,
      customerPhone,
      dineOption,
      tableNumber,
      paymentMethod,
      paymentId
    } = req.body;

    if (!items || !items.length || !customerName || !customerPhone || !dineOption) {
      return res.status(400).json({ error: 'Missing required order details.' });
    }

    // Generate neat order ID
    const nextId = 'IDL-' + Math.floor(1000 + Math.random() * 9000);

    const newOrder: Order = {
      id: nextId,
      items,
      totalAmount,
      customerName,
      customerPhone,
      dineOption,
      tableNumber: dineOption === 'dine-in' ? tableNumber : undefined,
      paymentStatus: 'paid', // Mark as paid since it went through the payment gateway
      paymentMethod,
      paymentId: paymentId || 'TXN-' + Math.floor(10000000 + Math.random() * 90000000),
      orderStatus: 'pending', // Starts as pending in the owner queue
      createdAt: new Date().toISOString()
    };

    orders.unshift(newOrder); // New orders at the top of the queue
    res.status(201).json(newOrder);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to place order' });
  }
});

// Update order status (owner action)
app.put('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !['pending', 'preparing', 'completed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid order status' });
  }

  const orderIndex = orders.findIndex(o => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  orders[orderIndex].orderStatus = status;
  res.json(orders[orderIndex]);
});

// Reset or populate mock demo orders
app.post('/api/orders/reset', (req, res) => {
  orders = [
    {
      id: 'IDL-1011',
      customerName: 'Rahul Kumar',
      customerPhone: '9880098800',
      dineOption: 'dine-in',
      tableNumber: '3',
      totalAmount: 135,
      paymentStatus: 'paid',
      paymentMethod: 'upi',
      paymentId: 'TXN-10101011',
      orderStatus: 'completed',
      createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      items: [
        {
          id: '101',
          menuItemId: 'classic_idli',
          name: 'Classic Steamed Idli (2 Pcs)',
          price: 60,
          quantity: 1,
          customizations: []
        },
        {
          id: '102',
          menuItemId: 'thatte_idli',
          name: 'Karnataka Thatte Idli (1 Pc)',
          price: 75,
          quantity: 1,
          customizations: []
        }
      ]
    }
  ];
  res.json({ message: 'Orders reset successfully', orders });
});

// --- Vite & Client integration ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
