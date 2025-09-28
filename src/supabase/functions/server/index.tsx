import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Middleware to verify authentication for protected routes
const requireAuth = async (c: any, next: any) => {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return c.json({ error: 'No token provided' }, 401);
  }

  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }

  c.set('user', user);
  await next();
};

// Middleware to check admin privileges
const requireAdmin = async (c: any, next: any) => {
  const user = c.get('user');
  const userData = await kv.get(`user:${user.id}`);
  
  if (!userData || userData.userType !== 'admin') {
    return c.json({ error: 'Admin privileges required' }, 403);
  }
  
  await next();
};

// Health check endpoint
app.get("/make-server-36704ef0/health", (c) => {
  return c.json({ status: "ok" });
});

// User Authentication Routes
app.post("/make-server-36704ef0/auth/signup", async (c) => {
  try {
    const { email, password, name, rollNumber, userType } = await c.req.json();
    
    // Validate required fields
    if (!email || !password || !name || !rollNumber || !userType) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Check if email already exists in our KV store
    const existingUserId = await kv.get(`user:email:${email}`);
    if (existingUserId) {
      return c.json({ 
        error: 'An account with this email already exists. Please sign in instead.',
        code: 'USER_EXISTS'
      }, 409);
    }

    // Check if roll number already exists
    const existingRollUserId = await kv.get(`user:roll:${rollNumber}`);
    if (existingRollUserId) {
      return c.json({ 
        error: 'An account with this roll number already exists. Please use a different roll number.',
        code: 'ROLL_EXISTS'
      }, 409);
    }

    // Create user in Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, rollNumber, userType },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      
      // Handle specific Supabase errors
      if (error.message.includes('already been registered') || error.message.includes('already exists')) {
        return c.json({ 
          error: 'An account with this email already exists. Please sign in instead.',
          code: 'USER_EXISTS'
        }, 409);
      }
      
      if (error.message.includes('weak password')) {
        return c.json({ 
          error: 'Password is too weak. Please use a stronger password.',
          code: 'WEAK_PASSWORD'
        }, 400);
      }
      
      return c.json({ error: error.message }, 400);
    }

    // Store additional user data in KV store
    const userData = {
      id: data.user.id,
      email,
      name,
      rollNumber,
      userType,
      createdAt: new Date().toISOString(),
      isActive: true
    };

    await kv.set(`user:${data.user.id}`, userData);
    await kv.set(`user:email:${email}`, data.user.id);
    await kv.set(`user:roll:${rollNumber}`, data.user.id);

    return c.json({ 
      message: 'User created successfully', 
      user: {
        id: data.user.id,
        email,
        name,
        rollNumber,
        userType
      }
    });
  } catch (error) {
    console.log(`Signup error: ${error}`);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

// Check if user exists by email
app.post("/make-server-36704ef0/auth/check-user", async (c) => {
  try {
    const { email } = await c.req.json();
    
    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }

    const existingUserId = await kv.get(`user:email:${email}`);
    
    return c.json({ 
      exists: !!existingUserId,
      message: existingUserId ? 'User exists' : 'User not found'
    });
  } catch (error) {
    console.log(`Check user error: ${error}`);
    return c.json({ error: 'Failed to check user' }, 500);
  }
});

app.post("/make-server-36704ef0/auth/signin", async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log(`Signin error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    // Get user data from KV store
    const userData = await kv.get(`user:${data.user.id}`);
    
    if (!userData || !userData.isActive) {
      return c.json({ error: 'User account is inactive or not found' }, 400);
    }

    return c.json({
      access_token: data.session.access_token,
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        rollNumber: userData.rollNumber,
        userType: userData.userType
      }
    });
  } catch (error) {
    console.log(`Signin error: ${error}`);
    return c.json({ error: 'Internal server error during signin' }, 500);
  }
});

// Menu Management Routes
app.get("/make-server-36704ef0/menu", async (c) => {
  try {
    const menuItems = await kv.getByPrefix('menu:');
    const formattedItems = menuItems.map(item => item.value);
    return c.json({ items: formattedItems });
  } catch (error) {
    console.log(`Get menu error: ${error}`);
    return c.json({ error: 'Failed to fetch menu items' }, 500);
  }
});

app.get("/make-server-36704ef0/menu/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const item = await kv.get(`menu:${id}`);
    
    if (!item) {
      return c.json({ error: 'Menu item not found' }, 404);
    }
    
    return c.json({ item });
  } catch (error) {
    console.log(`Get menu item error: ${error}`);
    return c.json({ error: 'Failed to fetch menu item' }, 500);
  }
});

app.post("/make-server-36704ef0/menu", requireAuth, requireAdmin, async (c) => {
  try {
    const itemData = await c.req.json();
    const id = crypto.randomUUID();
    
    const menuItem = {
      id,
      ...itemData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`menu:${id}`, menuItem);
    
    return c.json({ message: 'Menu item created successfully', item: menuItem });
  } catch (error) {
    console.log(`Create menu item error: ${error}`);
    return c.json({ error: 'Failed to create menu item' }, 500);
  }
});

app.put("/make-server-36704ef0/menu/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param('id');
    const updateData = await c.req.json();
    
    const existingItem = await kv.get(`menu:${id}`);
    if (!existingItem) {
      return c.json({ error: 'Menu item not found' }, 404);
    }
    
    const updatedItem = {
      ...existingItem,
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`menu:${id}`, updatedItem);
    
    return c.json({ message: 'Menu item updated successfully', item: updatedItem });
  } catch (error) {
    console.log(`Update menu item error: ${error}`);
    return c.json({ error: 'Failed to update menu item' }, 500);
  }
});

app.delete("/make-server-36704ef0/menu/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param('id');
    
    const existingItem = await kv.get(`menu:${id}`);
    if (!existingItem) {
      return c.json({ error: 'Menu item not found' }, 404);
    }
    
    await kv.del(`menu:${id}`);
    
    return c.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    console.log(`Delete menu item error: ${error}`);
    return c.json({ error: 'Failed to delete menu item' }, 500);
  }
});

// Order Management Routes
app.post("/make-server-36704ef0/orders", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const orderData = await c.req.json();
    
    const orderId = `ORD${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    const order = {
      orderId,
      userId: user.id,
      items: orderData.items,
      totalAmount: orderData.totalAmount,
      gstAmount: orderData.gstAmount,
      finalAmount: orderData.finalAmount,
      paymentMethod: orderData.paymentMethod,
      deliveryMethod: orderData.deliveryMethod,
      specialInstructions: orderData.specialInstructions || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`order:${orderId}`, order);
    await kv.set(`user:${user.id}:order:${orderId}`, orderId);
    
    // Update analytics
    await updateOrderAnalytics(order);
    
    return c.json({ 
      message: 'Order placed successfully', 
      orderId,
      order 
    });
  } catch (error) {
    console.log(`Create order error: ${error}`);
    return c.json({ error: 'Failed to place order' }, 500);
  }
});

app.get("/make-server-36704ef0/orders", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userData = await kv.get(`user:${user.id}`);
    
    let orders = [];
    
    if (userData.userType === 'admin') {
      // Admin can see all orders
      const allOrders = await kv.getByPrefix('order:ORD');
      orders = allOrders.map(order => order.value);
    } else {
      // Users can only see their own orders
      const userOrders = await kv.getByPrefix(`user:${user.id}:order:`);
      const orderIds = userOrders.map(item => item.value);
      
      orders = await Promise.all(
        orderIds.map(async (orderId) => {
          const order = await kv.get(`order:${orderId}`);
          return order;
        })
      );
    }
    
    return c.json({ orders: orders.filter(Boolean) });
  } catch (error) {
    console.log(`Get orders error: ${error}`);
    return c.json({ error: 'Failed to fetch orders' }, 500);
  }
});

app.get("/make-server-36704ef0/orders/:orderId", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const orderId = c.req.param('orderId');
    
    const order = await kv.get(`order:${orderId}`);
    if (!order) {
      return c.json({ error: 'Order not found' }, 404);
    }
    
    const userData = await kv.get(`user:${user.id}`);
    
    // Check if user can access this order
    if (userData.userType !== 'admin' && order.userId !== user.id) {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    return c.json({ order });
  } catch (error) {
    console.log(`Get order error: ${error}`);
    return c.json({ error: 'Failed to fetch order' }, 500);
  }
});

app.put("/make-server-36704ef0/orders/:orderId/status", requireAuth, requireAdmin, async (c) => {
  try {
    const orderId = c.req.param('orderId');
    const { status } = await c.req.json();
    
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return c.json({ error: 'Invalid status' }, 400);
    }
    
    const order = await kv.get(`order:${orderId}`);
    if (!order) {
      return c.json({ error: 'Order not found' }, 404);
    }
    
    const updatedOrder = {
      ...order,
      status,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`order:${orderId}`, updatedOrder);
    
    return c.json({ 
      message: 'Order status updated successfully', 
      order: updatedOrder 
    });
  } catch (error) {
    console.log(`Update order status error: ${error}`);
    return c.json({ error: 'Failed to update order status' }, 500);
  }
});

// Analytics Routes
app.get("/make-server-36704ef0/analytics/overview", requireAuth, requireAdmin, async (c) => {
  try {
    const analytics = await kv.get('analytics:overview') || {
      totalOrders: 0,
      totalRevenue: 0,
      popularItems: {},
      dailyStats: {},
      monthlyStats: {}
    };
    
    return c.json({ analytics });
  } catch (error) {
    console.log(`Get analytics error: ${error}`);
    return c.json({ error: 'Failed to fetch analytics' }, 500);
  }
});

app.get("/make-server-36704ef0/analytics/popular-items", requireAuth, requireAdmin, async (c) => {
  try {
    const analytics = await kv.get('analytics:overview') || { popularItems: {} };
    
    const popularItems = Object.entries(analytics.popularItems || {})
      .map(([itemId, data]: [string, any]) => ({
        itemId,
        name: data.name,
        category: data.category,
        orderCount: data.count,
        revenue: data.revenue
      }))
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, 10);
    
    return c.json({ popularItems });
  } catch (error) {
    console.log(`Get popular items error: ${error}`);
    return c.json({ error: 'Failed to fetch popular items' }, 500);
  }
});

// Preorder Management Routes
app.post("/make-server-36704ef0/preorders", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const preorderData = await c.req.json();
    
    const preorderId = `PRE${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    const preorder = {
      preorderId,
      userId: user.id,
      itemId: preorderData.itemId,
      quantity: preorderData.quantity,
      pickupDate: preorderData.pickupDate,
      pickupTime: preorderData.pickupTime,
      specialInstructions: preorderData.specialInstructions || '',
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`preorder:${preorderId}`, preorder);
    await kv.set(`user:${user.id}:preorder:${preorderId}`, preorderId);
    
    return c.json({ 
      message: 'Preorder scheduled successfully', 
      preorderId,
      preorder 
    });
  } catch (error) {
    console.log(`Create preorder error: ${error}`);
    return c.json({ error: 'Failed to schedule preorder' }, 500);
  }
});

app.get("/make-server-36704ef0/preorders", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userData = await kv.get(`user:${user.id}`);
    
    let preorders = [];
    
    if (userData.userType === 'admin') {
      // Admin can see all preorders
      const allPreorders = await kv.getByPrefix('preorder:PRE');
      preorders = allPreorders.map(preorder => preorder.value);
    } else {
      // Users can only see their own preorders
      const userPreorders = await kv.getByPrefix(`user:${user.id}:preorder:`);
      const preorderIds = userPreorders.map(item => item.value);
      
      preorders = await Promise.all(
        preorderIds.map(async (preorderId) => {
          const preorder = await kv.get(`preorder:${preorderId}`);
          return preorder;
        })
      );
    }
    
    return c.json({ preorders: preorders.filter(Boolean) });
  } catch (error) {
    console.log(`Get preorders error: ${error}`);
    return c.json({ error: 'Failed to fetch preorders' }, 500);
  }
});

// Group Cart Management Routes
app.post("/make-server-36704ef0/group-carts", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { expirationMinutes = 30 } = await c.req.json();
    
    const sessionId = `GC${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const shareCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const groupCart = {
      sessionId,
      adminId: user.id,
      adminName: user.name || 'Unknown',
      members: [{
        userId: user.id,
        name: user.name || 'Unknown',
        email: user.email || '',
        items: {},
        totalAmount: 0,
        paymentStatus: 'pending',
        upiId: `${user.name?.toLowerCase().replace(' ', '') || 'user'}@upi`
      }],
      totalAmount: 0,
      status: 'collecting',
      shareCode,
      expiresAt: new Date(Date.now() + expirationMinutes * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`group_cart:${sessionId}`, groupCart);
    await kv.set(`group_cart:code:${shareCode}`, sessionId);
    
    return c.json({ 
      message: 'Group cart created successfully', 
      sessionId,
      shareCode,
      groupCart 
    });
  } catch (error) {
    console.log(`Create group cart error: ${error}`);
    return c.json({ error: 'Failed to create group cart' }, 500);
  }
});

app.post("/make-server-36704ef0/group-carts/:sessionId/join", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const sessionId = c.req.param('sessionId');
    
    const groupCart = await kv.get(`group_cart:${sessionId}`);
    if (!groupCart) {
      return c.json({ error: 'Group cart not found' }, 404);
    }
    
    // Check if session is expired
    if (new Date() > new Date(groupCart.expiresAt)) {
      return c.json({ error: 'Group cart session has expired' }, 400);
    }
    
    // Check if user is already a member
    const existingMember = groupCart.members.find((m: any) => m.userId === user.id);
    if (existingMember) {
      return c.json({ error: 'You are already a member of this group cart' }, 400);
    }
    
    // Add user to group cart
    const newMember = {
      userId: user.id,
      name: user.name || 'Unknown',
      email: user.email || '',
      items: {},
      totalAmount: 0,
      paymentStatus: 'pending',
      upiId: `${user.name?.toLowerCase().replace(' ', '') || 'user'}@upi`
    };
    
    groupCart.members.push(newMember);
    groupCart.updatedAt = new Date().toISOString();
    
    await kv.set(`group_cart:${sessionId}`, groupCart);
    
    return c.json({ 
      message: 'Joined group cart successfully', 
      groupCart 
    });
  } catch (error) {
    console.log(`Join group cart error: ${error}`);
    return c.json({ error: 'Failed to join group cart' }, 500);
  }
});

app.put("/make-server-36704ef0/group-carts/:sessionId/items", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const sessionId = c.req.param('sessionId');
    const { itemId, quantity } = await c.req.json();
    
    const groupCart = await kv.get(`group_cart:${sessionId}`);
    if (!groupCart) {
      return c.json({ error: 'Group cart not found' }, 404);
    }
    
    if (groupCart.status !== 'collecting') {
      return c.json({ error: 'Cannot modify cart in current status' }, 400);
    }
    
    // Find user's member data
    const memberIndex = groupCart.members.findIndex((m: any) => m.userId === user.id);
    if (memberIndex === -1) {
      return c.json({ error: 'You are not a member of this group cart' }, 403);
    }
    
    // Get item details for price calculation
    const menuItem = await kv.get(`menu:${itemId}`);
    if (!menuItem) {
      return c.json({ error: 'Menu item not found' }, 404);
    }
    
    // Update member's items
    const member = groupCart.members[memberIndex];
    if (quantity > 0) {
      member.items[itemId] = quantity;
    } else {
      delete member.items[itemId];
    }
    
    // Recalculate member's total
    member.totalAmount = Object.entries(member.items).reduce((total, [id, qty]) => {
      return total + (menuItem.price * (qty as number));
    }, 0);
    
    // Recalculate group total
    groupCart.totalAmount = groupCart.members.reduce((total: number, m: any) => total + m.totalAmount, 0);
    groupCart.updatedAt = new Date().toISOString();
    
    await kv.set(`group_cart:${sessionId}`, groupCart);
    
    return c.json({ 
      message: 'Cart updated successfully', 
      groupCart 
    });
  } catch (error) {
    console.log(`Update group cart error: ${error}`);
    return c.json({ error: 'Failed to update group cart' }, 500);
  }
});

// Payment Management Routes - PhonePe Integration
app.post("/make-server-36704ef0/payments/create-order", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { 
      amount, 
      currency = 'INR', 
      mobileNumber,
      merchantTransactionId,
      redirectUrl,
      callbackUrl 
    } = await c.req.json();
    
    if (!amount || amount <= 0) {
      return c.json({ error: 'Valid amount is required' }, 400);
    }

    if (!mobileNumber) {
      return c.json({ error: 'Mobile number is required' }, 400);
    }

    const merchantId = Deno.env.get('PHONEPE_MERCHANT_ID');
    const saltKey = Deno.env.get('PHONEPE_SALT_KEY');
    const saltIndex = Deno.env.get('PHONEPE_SALT_INDEX');

    if (!merchantId || !saltKey || !saltIndex) {
      console.log('PhonePe environment variables not configured');
      return c.json({ error: 'Payment gateway not configured' }, 500);
    }

    const transactionId = merchantTransactionId || `TX${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    // Create PhonePe payment request
    const paymentRequest = {
      merchantId: merchantId,
      merchantTransactionId: transactionId,
      merchantUserId: user.id,
      amount: Math.round(amount * 100), // Convert to paise
      redirectUrl: redirectUrl || `${c.req.header('origin') || 'http://localhost:3000'}/payment/success`,
      redirectMode: "POST",
      callbackUrl: callbackUrl || `${c.req.header('origin') || 'http://localhost:3000'}/api/payment/callback`,
      mobileNumber: mobileNumber,
      paymentInstrument: {
        type: "PAY_PAGE"
      }
    };

    // Encode payload
    const payload = btoa(JSON.stringify(paymentRequest));
    
    // Generate checksum
    const crypto = await import('node:crypto');
    const stringToHash = payload + "/pg/v1/pay" + saltKey;
    const hash = crypto.createHash('sha256').update(stringToHash).digest('hex');
    const checksum = hash + "###" + saltIndex;

    // Make request to PhonePe
    const phonePeResponse = await fetch('https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/pay', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-VERIFY': checksum,
      },
      body: JSON.stringify({
        request: payload
      }),
    });

    if (!phonePeResponse.ok) {
      const error = await phonePeResponse.text();
      console.log(`PhonePe create order error: ${error}`);
      return c.json({ error: 'Failed to create payment order' }, 500);
    }

    const phonePeOrder = await phonePeResponse.json();
    
    // Store payment order in KV store
    const paymentOrder = {
      phonePeTransactionId: transactionId,
      phonePeMerchantId: merchantId,
      userId: user.id,
      amount: amount,
      currency: currency,
      mobileNumber: mobileNumber,
      status: 'created',
      paymentRequest: paymentRequest,
      createdAt: new Date().toISOString(),
    };
    
    await kv.set(`payment_order:${transactionId}`, paymentOrder);
    
    return c.json({
      success: phonePeOrder.success,
      transactionId: transactionId,
      merchantId: merchantId,
      paymentUrl: phonePeOrder.data?.instrumentResponse?.redirectInfo?.url,
      message: phonePeOrder.message
    });
  } catch (error) {
    console.log(`Create payment order error: ${error}`);
    return c.json({ error: 'Failed to create payment order' }, 500);
  }
});

app.post("/make-server-36704ef0/payments/verify", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { 
      merchantTransactionId,
      transactionId,
      order_data 
    } = await c.req.json();
    
    if (!merchantTransactionId) {
      return c.json({ error: 'Missing payment verification data' }, 400);
    }

    const saltKey = Deno.env.get('PHONEPE_SALT_KEY');
    const saltIndex = Deno.env.get('PHONEPE_SALT_INDEX');
    const merchantId = Deno.env.get('PHONEPE_MERCHANT_ID');

    if (!saltKey || !saltIndex || !merchantId) {
      console.log('PhonePe environment variables not configured');
      return c.json({ error: 'Payment verification configuration missing' }, 500);
    }

    // Generate checksum for status check
    const crypto = await import('node:crypto');
    const stringToHash = `/pg/v1/status/${merchantId}/${merchantTransactionId}` + saltKey;
    const hash = crypto.createHash('sha256').update(stringToHash).digest('hex');
    const checksum = hash + "###" + saltIndex;

    // Check payment status with PhonePe
    const statusResponse = await fetch(
      `https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/status/${merchantId}/${merchantTransactionId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum,
          'X-MERCHANT-ID': merchantId,
        },
      }
    );

    if (!statusResponse.ok) {
      const error = await statusResponse.text();
      console.log(`PhonePe status check error: ${error}`);
      return c.json({ error: 'Payment verification failed' }, 500);
    }

    const statusData = await statusResponse.json();
    
    if (!statusData.success) {
      console.log(`Payment verification failed: ${statusData.message}`);
      return c.json({ error: 'Payment verification failed' }, 400);
    }

    const paymentData = statusData.data;
    
    if (paymentData.state !== 'COMPLETED') {
      return c.json({ error: 'Payment not completed' }, 400);
    }

    // Get payment order from KV store
    const paymentOrder = await kv.get(`payment_order:${merchantTransactionId}`);
    if (!paymentOrder) {
      return c.json({ error: 'Payment order not found' }, 404);
    }

    // Update payment order status
    const updatedPaymentOrder = {
      ...paymentOrder,
      phonePeTransactionId: paymentData.transactionId,
      status: 'completed',
      completedAt: new Date().toISOString(),
      paymentData: {
        state: paymentData.state,
        responseCode: paymentData.responseCode,
        amount: paymentData.amount,
        paymentInstrument: paymentData.paymentInstrument,
      }
    };
    
    await kv.set(`payment_order:${merchantTransactionId}`, updatedPaymentOrder);

    // If order_data is provided, create the canteen order
    if (order_data) {
      const orderId = `ORD${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      
      const order = {
        orderId,
        userId: user.id,
        items: order_data.items,
        totalAmount: order_data.totalAmount,
        gstAmount: order_data.gstAmount,
        finalAmount: order_data.finalAmount,
        paymentMethod: 'phonepe',
        paymentId: paymentData.transactionId,
        paymentOrderId: merchantTransactionId,
        deliveryMethod: order_data.deliveryMethod,
        specialInstructions: order_data.specialInstructions || '',
        status: 'confirmed', // Since payment is successful
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      await kv.set(`order:${orderId}`, order);
      await kv.set(`user:${user.id}:order:${orderId}`, orderId);
      
      // Update analytics
      await updateOrderAnalytics(order);
      
      return c.json({ 
        message: 'Payment verified and order created successfully',
        paymentVerified: true,
        orderId,
        order
      });
    }

    return c.json({ 
      message: 'Payment verified successfully',
      paymentVerified: true,
      transactionId: paymentData.transactionId
    });
  } catch (error) {
    console.log(`Payment verification error: ${error}`);
    return c.json({ error: 'Payment verification failed' }, 500);
  }
});

// PhonePe Payment Callback Route
app.post("/make-server-36704ef0/payments/callback", async (c) => {
  try {
    const response = await c.req.json();
    
    // Extract the base64 encoded response
    const base64Response = response.response;
    const checksum = c.req.header('X-VERIFY');
    
    if (!base64Response || !checksum) {
      console.log('Invalid callback data received');
      return c.json({ error: 'Invalid callback data' }, 400);
    }

    // Decode the response
    const decodedResponse = JSON.parse(atob(base64Response));
    
    const saltKey = Deno.env.get('PHONEPE_SALT_KEY');
    const saltIndex = Deno.env.get('PHONEPE_SALT_INDEX');

    if (!saltKey || !saltIndex) {
      console.log('PhonePe environment variables not configured');
      return c.json({ error: 'Configuration missing' }, 500);
    }

    // Verify checksum
    const crypto = await import('node:crypto');
    const stringToHash = base64Response + "/pg/v1/status" + saltKey;
    const hash = crypto.createHash('sha256').update(stringToHash).digest('hex');
    const expectedChecksum = hash + "###" + saltIndex;

    if (expectedChecksum !== checksum) {
      console.log('Callback checksum verification failed');
      return c.json({ error: 'Invalid checksum' }, 400);
    }

    const merchantTransactionId = decodedResponse.merchantTransactionId;
    
    // Update payment order status
    const paymentOrder = await kv.get(`payment_order:${merchantTransactionId}`);
    if (paymentOrder) {
      const updatedPaymentOrder = {
        ...paymentOrder,
        callbackReceived: true,
        callbackData: decodedResponse,
        callbackReceivedAt: new Date().toISOString(),
      };
      
      await kv.set(`payment_order:${merchantTransactionId}`, updatedPaymentOrder);
    }

    console.log(`Payment callback received for transaction: ${merchantTransactionId}`);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Payment callback error: ${error}`);
    return c.json({ error: 'Callback processing failed' }, 500);
  }
});

// Flash Sale Management Routes
app.get("/make-server-36704ef0/flash-sales", async (c) => {
  try {
    const flashSales = await kv.getByPrefix('flash_sale:');
    const activeFlashSales = flashSales
      .map(sale => sale.value)
      .filter((sale: any) => new Date() < new Date(sale.expiresAt));
    
    return c.json({ flashSales: activeFlashSales });
  } catch (error) {
    console.log(`Get flash sales error: ${error}`);
    return c.json({ error: 'Failed to fetch flash sales' }, 500);
  }
});

app.post("/make-server-36704ef0/flash-sales", requireAuth, requireAdmin, async (c) => {
  try {
    const flashSaleData = await c.req.json();
    
    const flashSaleId = `FS${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    const flashSale = {
      flashSaleId,
      itemId: flashSaleData.itemId,
      originalPrice: flashSaleData.originalPrice,
      discountPercentage: flashSaleData.discountPercentage,
      discountedPrice: Math.round(flashSaleData.originalPrice * (1 - flashSaleData.discountPercentage / 100)),
      remainingQuantity: flashSaleData.totalQuantity,
      totalQuantity: flashSaleData.totalQuantity,
      reason: flashSaleData.reason,
      kitchenStatus: flashSaleData.kitchenStatus,
      expiresAt: new Date(Date.now() + flashSaleData.durationMinutes * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`flash_sale:${flashSaleId}`, flashSale);
    
    return c.json({ 
      message: 'Flash sale created successfully', 
      flashSaleId,
      flashSale 
    });
  } catch (error) {
    console.log(`Create flash sale error: ${error}`);
    return c.json({ error: 'Failed to create flash sale' }, 500);
  }
});

// Helper function to update analytics
async function updateOrderAnalytics(order: any) {
  try {
    const analytics = await kv.get('analytics:overview') || {
      totalOrders: 0,
      totalRevenue: 0,
      popularItems: {},
      dailyStats: {},
      monthlyStats: {}
    };
    
    // Update totals
    analytics.totalOrders += 1;
    analytics.totalRevenue += order.finalAmount;
    
    // Update popular items
    order.items.forEach((item: any) => {
      const itemId = item.id;
      if (!analytics.popularItems[itemId]) {
        analytics.popularItems[itemId] = {
          name: item.name,
          category: item.category,
          count: 0,
          revenue: 0
        };
      }
      analytics.popularItems[itemId].count += item.quantity;
      analytics.popularItems[itemId].revenue += item.price * item.quantity;
    });
    
    // Update daily stats
    const today = new Date().toISOString().split('T')[0];
    if (!analytics.dailyStats[today]) {
      analytics.dailyStats[today] = { orders: 0, revenue: 0 };
    }
    analytics.dailyStats[today].orders += 1;
    analytics.dailyStats[today].revenue += order.finalAmount;
    
    // Update monthly stats
    const month = new Date().toISOString().substr(0, 7);
    if (!analytics.monthlyStats[month]) {
      analytics.monthlyStats[month] = { orders: 0, revenue: 0 };
    }
    analytics.monthlyStats[month].orders += 1;
    analytics.monthlyStats[month].revenue += order.finalAmount;
    
    await kv.set('analytics:overview', analytics);
  } catch (error) {
    console.log(`Update analytics error: ${error}`);
  }
}

// Initialize default menu items if not exists
app.get("/make-server-36704ef0/init", async (c) => {
  try {
    // Check if menu items already exist
    const existingItems = await kv.getByPrefix('menu:');
    
    if (existingItems.length === 0) {
      // Default menu items
      const defaultMenuItems = [
        // Breakfast
        {
          id: "1",
          name: "Aloo Paratha",
          description: "Fresh aloo paratha with curd and pickle",
          price: 45,
          category: "breakfast",
          available: true
        },
        {
          id: "2",
          name: "Poha",
          description: "Traditional poha with onions and spices",
          price: 25,
          category: "breakfast",
          available: true
        },
        {
          id: "3",
          name: "Upma",
          description: "South Indian style upma with vegetables",
          price: 30,
          category: "breakfast",
          available: false
        },
        
        // Lunch
        {
          id: "4",
          name: "Dal Rice",
          description: "Yellow dal with steamed rice and pickle",
          price: 60,
          category: "lunch",
          available: true
        },
        {
          id: "5",
          name: "Chicken Curry",
          description: "Spicy chicken curry with rice or roti",
          price: 120,
          category: "lunch",
          available: true
        },
        {
          id: "6",
          name: "Veg Thali",
          description: "Complete vegetarian thali with variety",
          price: 80,
          category: "lunch",
          available: true
        },
        {
          id: "7",
          name: "Rajma Rice",
          description: "Kidney bean curry with basmati rice",
          price: 65,
          category: "lunch",
          available: true
        },
        
        // Snacks
        {
          id: "8",
          name: "Samosa",
          description: "Crispy samosa with mint chutney",
          price: 15,
          category: "snacks",
          available: true
        },
        {
          id: "9",
          name: "Pav Bhaji",
          description: "Mumbai style pav bhaji with butter",
          price: 55,
          category: "snacks",
          available: true
        },
        {
          id: "10",
          name: "Maggi",
          description: "Hot maggi noodles with vegetables",
          price: 35,
          category: "snacks",
          available: true
        },
        {
          id: "11",
          name: "Sandwich",
          description: "Grilled vegetable sandwich",
          price: 40,
          category: "snacks",
          available: false
        },
        
        // Beverages
        {
          id: "12",
          name: "Chai",
          description: "Fresh masala chai",
          price: 10,
          category: "beverages",
          available: true
        },
        {
          id: "13",
          name: "Coffee",
          description: "Hot black coffee",
          price: 15,
          category: "beverages",
          available: true
        },
        {
          id: "14",
          name: "Cold Coffee",
          description: "Iced coffee with milk and sugar",
          price: 35,
          category: "beverages",
          available: true
        },
        {
          id: "15",
          name: "Fresh Lime",
          description: "Fresh lime water with mint",
          price: 20,
          category: "beverages",
          available: true
        }
      ];

      // Store default menu items
      for (const item of defaultMenuItems) {
        await kv.set(`menu:${item.id}`, {
          ...item,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }

      return c.json({ 
        message: 'Default menu items initialized successfully',
        itemCount: defaultMenuItems.length
      });
    }

    return c.json({ 
      message: 'Menu items already exist',
      itemCount: existingItems.length
    });
  } catch (error) {
    console.log(`Init error: ${error}`);
    return c.json({ error: 'Failed to initialize menu items' }, 500);
  }
});

Deno.serve(app.fetch);