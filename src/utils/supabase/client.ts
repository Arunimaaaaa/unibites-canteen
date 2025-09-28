import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// Create a singleton instance of the Supabase client
export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

export interface User {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  userType: 'student' | 'staff' | 'admin';
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'breakfast' | 'lunch' | 'snacks' | 'beverages';
  available: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Order {
  orderId: string;
  userId: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    category: string;
  }>;
  totalAmount: number;
  gstAmount: number;
  finalAmount: number;
  paymentMethod: string;
  deliveryMethod: string;
  specialInstructions?: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface Analytics {
  totalOrders: number;
  totalRevenue: number;
  popularItems: Record<string, {
    name: string;
    category: string;
    count: number;
    revenue: number;
  }>;
  dailyStats: Record<string, { orders: number; revenue: number }>;
  monthlyStats: Record<string, { orders: number; revenue: number }>;
}

export interface Preorder {
  preorderId: string;
  userId: string;
  itemId: string;
  quantity: number;
  pickupDate: string;
  pickupTime: string;
  specialInstructions?: string;
  status: 'scheduled' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface GroupCartMember {
  userId: string;
  name: string;
  email: string;
  items: Record<string, number>;
  totalAmount: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  upiId?: string;
}

export interface GroupCart {
  sessionId: string;
  adminId: string;
  adminName: string;
  members: GroupCartMember[];
  totalAmount: number;
  status: 'collecting' | 'payment' | 'completed';
  shareCode: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface FlashSale {
  flashSaleId: string;
  itemId: string;
  originalPrice: number;
  discountPercentage: number;
  discountedPrice: number;
  remainingQuantity: number;
  totalQuantity: number;
  reason: string;
  kitchenStatus: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-36704ef0`;

// API utility functions
export const api = {
  // Health check
  healthCheck: async () => {
    console.log('API: Calling health check with URL:', `${API_BASE_URL}/health`);
    
    const response = await fetch(`${API_BASE_URL}/health`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
      },
    });
    
    console.log('API: Health check response status:', response.status);
    console.log('API: Health check response ok:', response.ok);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API: Health check error response:', errorText);
      throw new Error(`Health check failed: HTTP ${response.status}`);
    }
    
    const result = await response.json();
    console.log('API: Health check success response:', result);
    return result;
  },
  // Authentication
  signup: async (userData: {
    email: string;
    password: string;
    name: string;
    rollNumber: string;
    userType: 'student' | 'staff' | 'admin';
  }) => {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
      },
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signup failed');
    }
    
    return response.json();
  },

  signin: async (credentials: { email: string; password: string }) => {
    const response = await fetch(`${API_BASE_URL}/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
      },
      body: JSON.stringify(credentials),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Sign in failed');
    }
    
    return response.json();
  },

  // Menu Management
  getMenu: async (): Promise<{ items: MenuItem[] }> => {
    console.log('API: Calling getMenu with URL:', `${API_BASE_URL}/menu`);
    
    const response = await fetch(`${API_BASE_URL}/menu`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
      },
    });
    
    console.log('API: getMenu response status:', response.status);
    console.log('API: getMenu response ok:', response.ok);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API: getMenu error response:', errorText);
      try {
        const error = JSON.parse(errorText);
        throw new Error(error.error || 'Failed to fetch menu');
      } catch (parseError) {
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
    }
    
    const result = await response.json();
    console.log('API: getMenu success response:', result);
    return result;
  },

  initializeMenu: async () => {
    console.log('API: Calling initializeMenu with URL:', `${API_BASE_URL}/init`);
    
    const response = await fetch(`${API_BASE_URL}/init`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
      },
    });
    
    console.log('API: initializeMenu response status:', response.status);
    console.log('API: initializeMenu response ok:', response.ok);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API: initializeMenu error response:', errorText);
      try {
        const error = JSON.parse(errorText);
        throw new Error(error.error || 'Failed to initialize menu');
      } catch (parseError) {
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
    }
    
    const result = await response.json();
    console.log('API: initializeMenu success response:', result);
    return result;
  },

  createMenuItem: async (item: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/menu`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(item),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create menu item');
    }
    
    return response.json();
  },

  updateMenuItem: async (id: string, updates: Partial<MenuItem>, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/menu/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(updates),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update menu item');
    }
    
    return response.json();
  },

  deleteMenuItem: async (id: string, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/menu/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete menu item');
    }
    
    return response.json();
  },

  // Order Management
  createOrder: async (orderData: {
    items: Array<{
      id: string;
      name: string;
      price: number;
      quantity: number;
      category: string;
    }>;
    totalAmount: number;
    gstAmount: number;
    finalAmount: number;
    paymentMethod: string;
    deliveryMethod: string;
    specialInstructions?: string;
  }, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(orderData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create order');
    }
    
    return response.json();
  },

  getOrders: async (accessToken: string): Promise<{ orders: Order[] }> => {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch orders');
    }
    
    return response.json();
  },

  getOrder: async (orderId: string, accessToken: string): Promise<{ order: Order }> => {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch order');
    }
    
    return response.json();
  },

  updateOrderStatus: async (orderId: string, status: string, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ status }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update order status');
    }
    
    return response.json();
  },

  // Analytics
  getAnalytics: async (accessToken: string): Promise<{ analytics: Analytics }> => {
    const response = await fetch(`${API_BASE_URL}/analytics/overview`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch analytics');
    }
    
    return response.json();
  },

  getPopularItems: async (accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/analytics/popular-items`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch popular items');
    }
    
    return response.json();
  },

  // Preorder Management
  createPreorder: async (preorderData: {
    itemId: string;
    quantity: number;
    pickupDate: string;
    pickupTime: string;
    specialInstructions?: string;
  }, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/preorders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(preorderData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create preorder');
    }
    
    return response.json();
  },

  getPreorders: async (accessToken: string): Promise<{ preorders: Preorder[] }> => {
    const response = await fetch(`${API_BASE_URL}/preorders`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch preorders');
    }
    
    return response.json();
  },

  // Group Cart Management
  createGroupCart: async (expirationMinutes: number = 30, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/group-carts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ expirationMinutes }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create group cart');
    }
    
    return response.json();
  },

  joinGroupCart: async (sessionId: string, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/group-carts/${sessionId}/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to join group cart');
    }
    
    return response.json();
  },

  updateGroupCartItems: async (sessionId: string, itemId: string, quantity: number, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/group-carts/${sessionId}/items`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ itemId, quantity }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update group cart');
    }
    
    return response.json();
  },

  // Payment Management - PhonePe Integration
  createPaymentOrder: async (orderData: {
    amount: number;
    currency?: string;
    mobileNumber: string;
    merchantTransactionId?: string;
    redirectUrl?: string;
    callbackUrl?: string;
  }, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/payments/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(orderData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create payment order');
    }
    
    return response.json();
  },

  verifyPayment: async (paymentData: {
    merchantTransactionId: string;
    transactionId?: string;
    order_data?: any;
  }, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/payments/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(paymentData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Payment verification failed');
    }
    
    return response.json();
  },

  // Flash Sale Management
  getFlashSales: async (): Promise<{ flashSales: FlashSale[] }> => {
    const response = await fetch(`${API_BASE_URL}/flash-sales`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch flash sales');
    }
    
    return response.json();
  },

  createFlashSale: async (flashSaleData: {
    itemId: string;
    originalPrice: number;
    discountPercentage: number;
    totalQuantity: number;
    durationMinutes: number;
    reason: string;
    kitchenStatus: string;
  }, accessToken: string) => {
    const response = await fetch(`${API_BASE_URL}/flash-sales`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(flashSaleData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create flash sale');
    }
    
    return response.json();
  },
};

// Storage for authentication state
export const authStorage = {
  getToken: () => localStorage.getItem('canteen_access_token'),
  setToken: (token: string) => localStorage.setItem('canteen_access_token', token),
  removeToken: () => localStorage.removeItem('canteen_access_token'),
  
  getUser: (): User | null => {
    const userData = localStorage.getItem('canteen_user');
    return userData ? JSON.parse(userData) : null;
  },
  setUser: (user: User) => localStorage.setItem('canteen_user', JSON.stringify(user)),
  removeUser: () => localStorage.removeItem('canteen_user'),
  
  clear: () => {
    authStorage.removeToken();
    authStorage.removeUser();
  }
};