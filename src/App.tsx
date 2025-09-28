import { useState, useEffect } from "react";
import { EnhancedHeader } from "./components/EnhancedHeader";
import { EnhancedMenu } from "./components/EnhancedMenu";
import { Cart } from "./components/Cart";
import { CheckoutModal } from "./components/CheckoutModal";
import { LoginModal } from "./components/LoginModal";
import { AdminDashboard } from "./components/AdminDashboard";
import { OrderStatus } from "./components/OrderStatus";
import { GroupCart } from "./components/GroupCart";
import { PreorderModal, PreorderData } from "./components/PreorderModal";
import { PaymentDemo } from "./components/PaymentDemo";
import { Dashboard } from "./components/Dashboard";
import { NotificationCenter } from "./components/NotificationCenter";
import { QuickStats } from "./components/QuickStats";
import { OnboardingTour } from "./components/OnboardingTour";
import { UserProfile } from "./components/UserProfile";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "./components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { Button } from "./components/ui/button";
import { Clock, Star, Loader2, Home, UtensilsCrossed, BarChart3, Heart } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { api, authStorage, User, MenuItem } from "./utils/supabase/client";
import { FavoritesProvider } from "./components/FavoritesContext";
import { FavoritesMenu } from "./components/FavoritesMenu";

export default function App() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isOrderStatusOpen, setIsOrderStatusOpen] = useState(false);
  const [isGroupCartOpen, setIsGroupCartOpen] = useState(false);
  const [isPreorderOpen, setIsPreorderOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [activeOrders, setActiveOrders] = useState(0);
  const [currentView, setCurrentView] = useState<'dashboard' | 'menu' | 'favorites' | 'stats'>('menu');

  // Initialize app on mount
  useEffect(() => {
    initializeApp();
  }, []);

  // Load active orders count when user is logged in
  useEffect(() => {
    if (user && accessToken) {
      loadActiveOrdersCount();
      
      // Poll for active orders every minute
      const interval = setInterval(loadActiveOrdersCount, 60000);
      return () => clearInterval(interval);
    }
  }, [user, accessToken]);

  const initializeApp = async () => {
    try {
      // Check for existing authentication
      const savedUser = authStorage.getUser();
      const savedToken = authStorage.getToken();
      
      if (savedUser && savedToken) {
        setUser(savedUser);
        setAccessToken(savedToken);
      }

      // Load menu items
      await loadMenuItems();
      
    } catch (error) {
      console.error('Failed to initialize app:', error);
      toast.error('Failed to initialize app');
    }
  };

  const loadActiveOrdersCount = async () => {
    if (!accessToken) return;
    
    try {
      const { orders } = await api.getOrders(accessToken);
      const activeCount = orders.filter(order => 
        ['confirmed', 'preparing', 'ready'].includes(order.status)
      ).length;
      setActiveOrders(activeCount);
    } catch (error) {
      console.error('Failed to load active orders count:', error);
    }
  };

  const loadMenuItems = async () => {
    try {
      // Load menu items directly for immediate display
      const menuItems = [
        // Breakfast
        {
          id: "1",
          name: "Aloo Paratha",
          description: "Fresh aloo paratha with curd and pickle",
          price: 45,
          category: "breakfast" as const,
          available: true
        },
        {
          id: "2",
          name: "Poha",
          description: "Traditional poha with onions and spices",
          price: 25,
          category: "breakfast" as const,
          available: true
        },
        {
          id: "3",
          name: "Upma",
          description: "South Indian style upma with vegetables",
          price: 30,
          category: "breakfast" as const,
          available: true
        },
        
        // Lunch
        {
          id: "4",
          name: "Dal Rice",
          description: "Yellow dal with steamed rice and pickle",
          price: 60,
          category: "lunch" as const,
          available: true
        },
        {
          id: "5",
          name: "Chicken Curry",
          description: "Spicy chicken curry with rice or roti",
          price: 120,
          category: "lunch" as const,
          available: true
        },
        {
          id: "6",
          name: "Veg Thali",
          description: "Complete vegetarian thali with variety",
          price: 80,
          category: "lunch" as const,
          available: true
        },
        {
          id: "7",
          name: "Rajma Rice",
          description: "Kidney bean curry with basmati rice",
          price: 65,
          category: "lunch" as const,
          available: true
        },
        
        // Snacks
        {
          id: "8",
          name: "Samosa",
          description: "Crispy samosa with mint chutney",
          price: 15,
          category: "snacks" as const,
          available: true
        },
        {
          id: "9",
          name: "Pav Bhaji",
          description: "Mumbai style pav bhaji with butter",
          price: 55,
          category: "snacks" as const,
          available: true
        },
        {
          id: "10",
          name: "Maggi",
          description: "Hot maggi noodles with vegetables",
          price: 35,
          category: "snacks" as const,
          available: true
        },
        {
          id: "11",
          name: "Sandwich",
          description: "Grilled vegetable sandwich",
          price: 40,
          category: "snacks" as const,
          available: true
        },
        
        // Beverages
        {
          id: "12",
          name: "Chai",
          description: "Fresh masala chai",
          price: 10,
          category: "beverages" as const,
          available: true
        },
        {
          id: "13",
          name: "Coffee",
          description: "Hot black coffee",
          price: 15,
          category: "beverages" as const,
          available: true
        },
        {
          id: "14",
          name: "Cold Coffee",
          description: "Iced coffee with milk and sugar",
          price: 35,
          category: "beverages" as const,
          available: true
        },
        {
          id: "15",
          name: "Fresh Lime",
          description: "Fresh lime water with mint",
          price: 20,
          category: "beverages" as const,
          available: true
        }
      ];
      
      setMenuItems(menuItems);
      console.log(`Loaded ${menuItems.length} menu items successfully`);
      
      // Try to sync with backend in the background (optional)
      try {
        await api.initializeMenu();
        const { items: backendItems } = await api.getMenu();
        
        if (backendItems && backendItems.length > 0) {
          const validItems = backendItems.filter(item => 
            item && 
            typeof item === 'object' && 
            item.id && 
            item.name && 
            item.price !== undefined && 
            item.category
          );
          
          if (validItems.length > 0) {
            setMenuItems(validItems);
            console.log(`Updated with ${validItems.length} items from backend`);
          }
        }
      } catch (backendError) {
        console.log('Backend sync failed, using local menu items:', backendError.message);
      }
      
    } catch (error) {
      console.error('Failed to load menu items:', error);
      toast.error('Failed to load menu items');
      setMenuItems([]);
    }
  };

  const addToCart = (itemId: string) => {
    // Safety check: ensure the item exists in menuItems
    const item = menuItems.find(item => item && item.id === itemId);
    if (!item) {
      toast.error("Item not found");
      return;
    }

    setCart(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1
    }));
    toast.success("Item added to cart");
  };

  const removeFromCart = (itemId: string) => {
    // Safety check: ensure the item exists in cart
    if (!cart[itemId]) {
      return;
    }

    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId] > 1) {
        newCart[itemId] -= 1;
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItemFromCart(itemId);
    } else {
      setCart(prev => ({
        ...prev,
        [itemId]: quantity
      }));
    }
  };

  const removeItemFromCart = (itemId: string) => {
    setCart(prev => {
      const newCart = { ...prev };
      delete newCart[itemId];
      return newCart;
    });
    toast.success("Item removed from cart");
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const confirmOrder = async (orderDetails: any) => {
    if (!user || !accessToken) {
      toast.error('Please login to place an order');
      setIsLoginOpen(true);
      return;
    }

    try {
      const orderData = {
        items: orderDetails.items,
        totalAmount: orderDetails.totalAmount,
        gstAmount: orderDetails.gstAmount,
        finalAmount: orderDetails.finalAmount,
        paymentMethod: orderDetails.paymentMethod,
        deliveryMethod: orderDetails.deliveryMethod,
        specialInstructions: orderDetails.specialInstructions || ''
      };

      const result = await api.createOrder(orderData, accessToken);
      
      setCart({});
      setIsCheckoutOpen(false);
      toast.success(`Order ${result.orderId} placed successfully!`);
    } catch (error) {
      console.error('Failed to place order:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to place order');
    }
  };

  const handleLogin = (userData: { user: User; access_token: string }) => {
    setUser(userData.user);
    setAccessToken(userData.access_token);
    authStorage.setUser(userData.user);
    authStorage.setToken(userData.access_token);
    setIsLoginOpen(false);
    toast.success(`Welcome back, ${userData.user.name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    setAccessToken(null);
    setCart({});
    authStorage.clear();
    toast.success("Logged out successfully");
  };

  const handleAdminDashboard = () => {
    setIsAdminDashboardOpen(true);
  };

  const handlePreorder = async (preorderData: PreorderData) => {
    try {
      // Here you would typically send the preorder to your backend
      console.log('Preorder data:', preorderData);
      
      toast.success(
        `Preorder scheduled for ${preorderData.pickupTime} on ${preorderData.pickupDate}!`
      );
      
      setIsPreorderOpen(false);
    } catch (error) {
      toast.error('Failed to schedule preorder');
    }
  };

  const cartItemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);



  return (
    <FavoritesProvider userId={user?.id}>
      <div className="min-h-screen bg-background">
      <EnhancedHeader 
        cartItemCount={cartItemCount}
        onCartClick={() => setIsCartOpen(true)}
        user={user}
        onLoginClick={() => setIsLoginOpen(true)}
        onLogout={handleLogout}
        onAdminDashboard={user?.userType === 'admin' ? handleAdminDashboard : undefined}
        onGroupCartClick={() => setIsGroupCartOpen(true)}
        onPreorderClick={() => setIsPreorderOpen(true)}
        onOrderStatusClick={() => setIsOrderStatusOpen(true)}
        onProfileClick={() => setIsProfileOpen(true)}
        activeOrders={activeOrders}
      />
      
      {/* Notification Center in Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            {/* View Toggle for logged in users */}
            {user && (
              <div className="flex gap-2">
                <Button
                  variant={currentView === 'dashboard' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('dashboard')}
                  className="flex items-center gap-2"
                >
                  <Home className="h-4 w-4" />
                  Dashboard
                </Button>
                <Button
                  variant={currentView === 'menu' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('menu')}
                  className="flex items-center gap-2"
                >
                  <UtensilsCrossed className="h-4 w-4" />
                  Menu
                </Button>
                <Button
                  variant={currentView === 'favorites' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('favorites')}
                  className="flex items-center gap-2"
                >
                  <Heart className="h-4 w-4" />
                  <span className="hidden sm:inline">Favorites</span>
                  <span className="sm:hidden">❤️</span>
                </Button>
                <Button
                  variant={currentView === 'stats' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView('stats')}
                  className="flex items-center gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden sm:inline">Live Stats</span>
                  <span className="sm:hidden">Stats</span>
                </Button>
              </div>
            )}
            
            {/* Notification Center */}
            {user && (
              <div className="flex items-center gap-2">
                <NotificationCenter user={user} accessToken={accessToken} />
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-400 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12 lg:py-16 relative z-10">
          <div className="text-center text-white max-w-4xl mx-auto">
            <h1 className="text-xl xs:text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-3 sm:mb-4 drop-shadow-lg leading-tight">
              {user ? `Welcome back to UniBites, ${user.name.split(' ')[0]}!` : 'Welcome to UniBites'}
            </h1>
            <p className="text-sm xs:text-base sm:text-lg md:text-xl lg:text-2xl mb-6 sm:mb-8 drop-shadow leading-relaxed px-4">
              Smart campus dining with AI-powered ordering and real-time kitchen insights
            </p>
            <div className="flex flex-col xs:flex-row gap-2 xs:gap-3 sm:gap-4 justify-center items-center">
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 xs:px-4 sm:px-6 py-2 sm:py-3 flex items-center gap-2 min-w-fit">
                <Clock className="h-3 w-3 xs:h-4 xs:w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                <span className="text-xs xs:text-sm sm:text-base whitespace-nowrap">Open 8:00 AM - 8:00 PM</span>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 xs:px-4 sm:px-6 py-2 sm:py-3 flex items-center gap-2 min-w-fit">
                <Star className="h-3 w-3 xs:h-4 xs:w-4 sm:h-5 sm:w-5 fill-white flex-shrink-0" />
                <span className="text-xs xs:text-sm sm:text-base whitespace-nowrap">4.8 Rating</span>
                <span className="hidden sm:inline">• 500+ Reviews</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative Elements - Responsive */}
        <div className="absolute top-3 left-3 xs:top-5 xs:left-5 sm:top-10 sm:left-10 w-6 h-6 xs:w-10 xs:h-10 sm:w-20 sm:h-20 bg-white/10 rounded-full animate-pulse"></div>
        <div className="absolute bottom-3 right-3 xs:bottom-5 xs:right-5 sm:bottom-10 sm:right-10 w-8 h-8 xs:w-16 xs:h-16 sm:w-32 sm:h-32 bg-white/10 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 w-4 h-4 xs:w-8 xs:h-8 sm:w-16 sm:h-16 bg-white/10 rounded-full animate-pulse delay-500"></div>
      </div>

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 md:py-12">        
        {user && currentView === 'dashboard' ? (
          <Dashboard
            user={user}
            accessToken={accessToken!}
          />
        ) : user && currentView === 'favorites' ? (
          <FavoritesMenu
            items={menuItems || []}
            cart={cart}
            onAddToCart={addToCart}
            onRemoveFromCart={removeFromCart}
          />
        ) : user && currentView === 'stats' ? (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold mb-2">Live UniBites Analytics</h1>
              <p className="text-muted-foreground">
                Real-time insights into kitchen operations and dining performance
              </p>
            </div>
            <QuickStats />
          </div>
        ) : (
          <EnhancedMenu
            items={menuItems || []}
            cart={cart}
            onAddToCart={addToCart}
            onRemoveFromCart={removeFromCart}
          />
        )}
      </main>

      {/* Cart Sidebar - Fully responsive */}
      <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
        <SheetContent className="w-full sm:w-[380px] md:w-[420px] lg:w-[480px] xl:w-[520px] p-0 max-w-[90vw]">
          <SheetHeader className="sr-only">
            <SheetTitle>Shopping Cart</SheetTitle>
            <SheetDescription>
              Review and modify your order items before checkout
            </SheetDescription>
          </SheetHeader>
          <div className="h-full">
            <Cart
              items={menuItems || []}
              cart={cart}
              onUpdateQuantity={updateCartQuantity}
              onRemoveItem={removeItemFromCart}
              onCheckout={handleCheckout}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLogin={handleLogin}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={menuItems || []}
        cart={cart}
        onConfirmOrder={confirmOrder}
      />

      {/* Order Status Modal */}
      <Dialog open={isOrderStatusOpen} onOpenChange={setIsOrderStatusOpen}>
        <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Status & Tracking</DialogTitle>
            <DialogDescription>
              Track your current and past orders with real-time updates
            </DialogDescription>
          </DialogHeader>
          <OrderStatus
            accessToken={accessToken}
            userId={user?.id || null}
          />
        </DialogContent>
      </Dialog>

      {/* Group Cart Modal */}
      <GroupCart
        isOpen={isGroupCartOpen}
        onClose={() => setIsGroupCartOpen(false)}
        items={menuItems || []}
        user={user}
      />

      {/* Preorder Modal */}
      <Dialog open={isPreorderOpen} onOpenChange={setIsPreorderOpen}>
        <DialogContent className="max-w-md w-[90vw]">
          <DialogHeader>
            <DialogTitle>Schedule Order</DialogTitle>
            <DialogDescription>
              Schedule your order for a future pickup time
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-center text-muted-foreground">
              Select an item from the menu to schedule a preorder
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Admin Dashboard */}
      {user?.userType === 'admin' && (
        <AdminDashboard
          isOpen={isAdminDashboardOpen}
          onClose={() => setIsAdminDashboardOpen(false)}
          accessToken={accessToken!}
          onMenuUpdate={loadMenuItems}
        />
      )}

      {/* User Profile Modal */}
      {user && accessToken && (
        <UserProfile
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={user}
          accessToken={accessToken}
        />
      )}

      {/* Onboarding Tour */}
      <OnboardingTour
        user={user}
        onComplete={() => {
          toast.success("Welcome to the future of campus dining! 🚀");
        }}
      />
      </div>
    </FavoritesProvider>
  );
}