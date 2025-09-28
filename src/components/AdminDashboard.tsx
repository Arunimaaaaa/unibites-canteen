import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";
import { 
  BarChart, 
  Line, 
  Plus, 
  Edit2, 
  Trash2, 
  Package, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { api, MenuItem, Order, Analytics } from "../utils/supabase/client";

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  accessToken: string;
  onMenuUpdate: () => void;
}

interface MenuFormData {
  name: string;
  description: string;
  price: number;
  category: 'breakfast' | 'lunch' | 'snacks' | 'beverages';
  available: boolean;
}

export function AdminDashboard({ isOpen, onClose, accessToken, onMenuUpdate }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'menu' | 'orders' | 'analytics'>('overview');
  const [isLoading, setIsLoading] = useState(false);
  
  // Menu Management State
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isAddingMenuItem, setIsAddingMenuItem] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [menuFormData, setMenuFormData] = useState<MenuFormData>({
    name: '',
    description: '',
    price: 0,
    category: 'breakfast',
    available: true
  });

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Analytics State
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [popularItems, setPopularItems] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      loadDashboardData();
    }
  }, [isOpen, accessToken]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadMenuItems(),
        loadOrders(),
        loadAnalytics()
      ]);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMenuItems = async () => {
    try {
      const { items } = await api.getMenu();
      setMenuItems(items);
    } catch (error) {
      console.error('Failed to load menu items:', error);
    }
  };

  const loadOrders = async () => {
    try {
      const { orders } = await api.getOrders(accessToken);
      setOrders(orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const loadAnalytics = async () => {
    try {
      const [analyticsResult, popularItemsResult] = await Promise.all([
        api.getAnalytics(accessToken),
        api.getPopularItems(accessToken)
      ]);
      setAnalytics(analyticsResult.analytics);
      setPopularItems(popularItemsResult.popularItems);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  };

  const handleAddMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await api.createMenuItem(menuFormData, accessToken);
      toast.success('Menu item added successfully');
      setIsAddingMenuItem(false);
      resetMenuForm();
      await loadMenuItems();
      onMenuUpdate();
    } catch (error) {
      console.error('Failed to add menu item:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to add menu item');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMenuItem) return;

    setIsLoading(true);

    try {
      await api.updateMenuItem(editingMenuItem.id, menuFormData, accessToken);
      toast.success('Menu item updated successfully');
      setEditingMenuItem(null);
      resetMenuForm();
      await loadMenuItems();
      onMenuUpdate();
    } catch (error) {
      console.error('Failed to update menu item:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update menu item');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      await api.deleteMenuItem(id, accessToken);
      toast.success('Menu item deleted successfully');
      await loadMenuItems();
      onMenuUpdate();
    } catch (error) {
      console.error('Failed to delete menu item:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete menu item');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await api.updateOrderStatus(orderId, status, accessToken);
      toast.success('Order status updated successfully');
      await loadOrders();
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update order status');
    }
  };

  const resetMenuForm = () => {
    setMenuFormData({
      name: '',
      description: '',
      price: 0,
      category: 'breakfast',
      available: true
    });
  };

  const startEditingMenuItem = (item: MenuItem) => {
    setEditingMenuItem(item);
    setMenuFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      available: item.available
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'preparing': return 'bg-orange-100 text-orange-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'delivered': return 'bg-emerald-100 text-emerald-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'confirmed': return <CheckCircle className="h-4 w-4" />;
      case 'preparing': return <AlertCircle className="h-4 w-4" />;
      case 'ready': return <CheckCircle className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <BarChart className="h-6 w-6" />
            Admin Dashboard
          </DialogTitle>
          <DialogDescription>
            Manage menu items, track orders, and view analytics
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.totalOrders || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{analytics?.totalRevenue || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Menu Items</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{menuItems.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Today's Orders</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {orders.filter(order => 
                      new Date(order.createdAt).toDateString() === new Date().toDateString()
                    ).length}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.orderId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div>
                          <p className="font-medium">{order.orderId}</p>
                          <p className="text-sm text-muted-foreground">₹{order.finalAmount}</p>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Popular Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {popularItems.slice(0, 5).map((item) => (
                      <div key={item.itemId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">{item.category}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{item.orderCount} orders</p>
                          <p className="text-sm text-muted-foreground">₹{item.revenue}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Menu Management Tab */}
          <TabsContent value="menu" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Menu Items</h3>
              <Button onClick={() => setIsAddingMenuItem(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{item.name}</CardTitle>
                        <Badge variant={item.available ? "default" : "secondary"}>
                          {item.available ? "Available" : "Unavailable"}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditingMenuItem(item)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteMenuItem(item.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold">₹{item.price}</span>
                      <Badge variant="outline">{item.category}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Add/Edit Menu Item Dialog */}
            <Dialog open={isAddingMenuItem || editingMenuItem !== null} onOpenChange={(open) => {
              if (!open) {
                setIsAddingMenuItem(false);
                setEditingMenuItem(null);
                resetMenuForm();
              }
            }}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingMenuItem ? 'Edit Menu Item' : 'Add New Menu Item'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={editingMenuItem ? handleEditMenuItem : handleAddMenuItem} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={menuFormData.name}
                      onChange={(e) => setMenuFormData(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={menuFormData.description}
                      onChange={(e) => setMenuFormData(prev => ({ ...prev, description: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price">Price (₹)</Label>
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={menuFormData.price}
                        onChange={(e) => setMenuFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={menuFormData.category} onValueChange={(value) => setMenuFormData(prev => ({ ...prev, category: value as any }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="breakfast">Breakfast</SelectItem>
                          <SelectItem value="lunch">Lunch</SelectItem>
                          <SelectItem value="snacks">Snacks</SelectItem>
                          <SelectItem value="beverages">Beverages</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="available"
                      checked={menuFormData.available}
                      onCheckedChange={(checked) => setMenuFormData(prev => ({ ...prev, available: checked }))}
                    />
                    <Label htmlFor="available">Available</Label>
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      {editingMenuItem ? 'Update' : 'Add'} Item
                    </Button>
                    <Button type="button" variant="outline" onClick={() => {
                      setIsAddingMenuItem(false);
                      setEditingMenuItem(null);
                      resetMenuForm();
                    }}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Orders</h3>
              <Button onClick={loadOrders} variant="outline">
                Refresh
              </Button>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.orderId}>
                    <TableCell className="font-medium">{order.orderId}</TableCell>
                    <TableCell>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                    </TableCell>
                    <TableCell>₹{order.finalAmount}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(order.status)}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(order.status)}
                          {order.status}
                        </span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select 
                        value={order.status} 
                        onValueChange={(value) => handleUpdateOrderStatus(order.orderId, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="preparing">Preparing</SelectItem>
                          <SelectItem value="ready">Ready</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-2xl font-bold">₹{analytics?.totalRevenue || 0}</p>
                      <p className="text-sm text-muted-foreground">Total Revenue</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-2xl font-bold">{analytics?.totalOrders || 0}</p>
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-purple-600" />
                    <div>
                      <p className="text-2xl font-bold">
                        ₹{analytics?.totalOrders ? (analytics.totalRevenue / analytics.totalOrders).toFixed(0) : 0}
                      </p>
                      <p className="text-sm text-muted-foreground">Avg Order Value</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <div>
                      <p className="text-2xl font-bold">
                        {orders.filter(order => 
                          new Date(order.createdAt).toDateString() === new Date().toDateString()
                        ).length}
                      </p>
                      <p className="text-sm text-muted-foreground">Today's Orders</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Selling Items with Enhanced Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Item Performance Analysis
                  </CardTitle>
                  <CardDescription>
                    Detailed insights into menu item popularity and trends
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {popularItems.slice(0, 8).map((item, index) => {
                      const isTopPerformer = index < 3;
                      const totalOrders = popularItems.reduce((sum, p) => sum + p.orderCount, 0);
                      const marketShare = totalOrders > 0 ? ((item.orderCount / totalOrders) * 100).toFixed(1) : '0';
                      
                      return (
                        <div key={item.itemId} className="flex items-center justify-between p-3 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <Badge 
                              variant={isTopPerformer ? "default" : "outline"}
                              className={isTopPerformer ? "bg-yellow-500" : ""}
                            >
                              #{index + 1}
                            </Badge>
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span className="capitalize">{item.category}</span>
                                <span>•</span>
                                <span>{marketShare}% of total orders</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-green-600">₹{item.revenue}</p>
                            <p className="text-sm text-muted-foreground">{item.orderCount} orders</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Category Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Category Performance</CardTitle>
                  <CardDescription>
                    Sales breakdown by food category
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {['breakfast', 'lunch', 'snacks', 'beverages'].map(category => {
                      const categoryItems = popularItems.filter(item => item.category === category);
                      const categoryRevenue = categoryItems.reduce((sum, item) => sum + item.revenue, 0);
                      const categoryOrders = categoryItems.reduce((sum, item) => sum + item.orderCount, 0);
                      const totalRevenue = popularItems.reduce((sum, item) => sum + item.revenue, 0);
                      const revenueShare = totalRevenue > 0 ? ((categoryRevenue / totalRevenue) * 100).toFixed(1) : '0';
                      
                      return (
                        <div key={category} className="p-3 rounded-lg border">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium capitalize">{category}</h4>
                            <Badge variant="outline">{revenueShare}% revenue share</Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Revenue</p>
                              <p className="font-semibold text-green-600">₹{categoryRevenue}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Orders</p>
                              <p className="font-semibold">{categoryOrders}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Performance Insights */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart className="h-5 w-5" />
                    Smart Business Insights
                  </CardTitle>
                  <CardDescription>
                    AI-powered recommendations based on sales data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-green-600">🚀 Growth Opportunities</h4>
                      <div className="space-y-3">
                        {popularItems.slice(-3).map(item => (
                          <div key={item.itemId} className="p-3 bg-green-50 rounded-lg border border-green-200">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-green-700">
                              Low sales ({item.orderCount} orders) - Consider promotion or recipe improvement
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-semibold text-blue-600">💡 Strategic Recommendations</h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="font-medium">Peak Hours Analysis</p>
                          <p className="text-sm text-blue-700">
                            {orders.filter(order => {
                              const hour = new Date(order.createdAt).getHours();
                              return hour >= 12 && hour <= 14;
                            }).length} orders during lunch (12-2 PM) - Consider lunch combos
                          </p>
                        </div>
                        
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="font-medium">Inventory Optimization</p>
                          <p className="text-sm text-blue-700">
                            Top 3 items generate {((popularItems.slice(0, 3).reduce((sum, item) => sum + item.revenue, 0) / 
                            popularItems.reduce((sum, item) => sum + item.revenue, 0)) * 100).toFixed(0)}% of revenue - Focus inventory here
                          </p>
                        </div>

                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="font-medium">Cross-selling Potential</p>
                          <p className="text-sm text-blue-700">
                            Beverages have high margin - Create combo offers with main dishes
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {isLoading && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}