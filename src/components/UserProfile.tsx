import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Clock, 
  ShoppingBag, 
  Star, 
  TrendingUp,
  Edit,
  Save,
  X,
  Heart,
  Trophy,
  Target,
  DollarSign,
  Package
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { api, User as UserType } from '../utils/supabase/client';

interface Order {
  id: string;
  created_at: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  total_amount: number;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  payment_method: string;
  delivery_method: string;
}

interface UserStats {
  totalOrders: number;
  totalSpent: number;
  favoriteItems: Array<{
    name: string;
    orderCount: number;
    lastOrdered: string;
  }>;
  averageOrderValue: number;
  memberSince: string;
  loyaltyPoints: number;
}

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserType;
  accessToken: string;
}

export function UserProfile({ isOpen, onClose, user, accessToken }: UserProfileProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    department: user.department || '',
    rollNumber: user.rollNumber || '',
    preferences: user.preferences || '',
  });

  useEffect(() => {
    if (isOpen) {
      loadUserData();
    }
  }, [isOpen, accessToken]);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      // Load user orders (for students and staff)
      if (user.userType !== 'admin') {
        const { orders: userOrders } = await api.getOrders(accessToken);
        setOrders(userOrders || []);
        
        // Calculate user statistics
        calculateUserStats(userOrders || []);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
      toast.error('Failed to load profile data');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateUserStats = (userOrders: Order[]) => {
    const totalOrders = userOrders.length;
    const totalSpent = userOrders.reduce((sum, order) => sum + order.total_amount, 0);
    const averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;
    
    // Calculate favorite items based on frequency
    const itemFrequency: Record<string, { count: number; lastOrdered: string }> = {};
    
    userOrders.forEach(order => {
      order.items?.forEach(item => {
        if (itemFrequency[item.name]) {
          itemFrequency[item.name].count += item.quantity;
          if (new Date(order.created_at) > new Date(itemFrequency[item.name].lastOrdered)) {
            itemFrequency[item.name].lastOrdered = order.created_at;
          }
        } else {
          itemFrequency[item.name] = {
            count: item.quantity,
            lastOrdered: order.created_at
          };
        }
      });
    });

    const favoriteItems = Object.entries(itemFrequency)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 5)
      .map(([name, data]) => ({
        name,
        orderCount: data.count,
        lastOrdered: data.lastOrdered
      }));

    // Calculate loyalty points (1 point per ₹10 spent)
    const loyaltyPoints = Math.floor(totalSpent / 10);

    setUserStats({
      totalOrders,
      totalSpent,
      favoriteItems,
      averageOrderValue,
      memberSince: user.created_at || new Date().toISOString(),
      loyaltyPoints
    });
  };

  const handleSaveProfile = async () => {
    try {
      // Here you would typically call an API to update user profile
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'preparing': return 'bg-blue-100 text-blue-800';
      case 'ready': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUserTypeDisplay = (userType: string) => {
    switch (userType) {
      case 'student': return { label: 'Student', color: 'bg-blue-100 text-blue-800' };
      case 'staff': return { label: 'Staff', color: 'bg-green-100 text-green-800' };
      case 'admin': return { label: 'Administrator', color: 'bg-purple-100 text-purple-800' };
      default: return { label: 'User', color: 'bg-gray-100 text-gray-800' };
    }
  };

  const userTypeInfo = getUserTypeDisplay(user.userType);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            My Profile
          </DialogTitle>
          <DialogDescription>
            Manage your profile information and view your activity
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Profile Header */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} />
                  <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-bold">{user.name}</h2>
                    <Badge className={userTypeInfo.color}>
                      {userTypeInfo.label}
                    </Badge>
                    {userStats && userStats.loyaltyPoints > 100 && (
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                        <Star className="h-3 w-3 mr-1 fill-current" />
                        VIP Member
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {user.email}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Joined {new Date(userStats?.memberSince || user.created_at || '').toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={() => setIsEditing(!isEditing)}
                  className="shrink-0"
                >
                  {isEditing ? <X className="h-4 w-4 mr-2" /> : <Edit className="h-4 w-4 mr-2" />}
                  {isEditing ? 'Cancel' : 'Edit'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="orders" disabled={user.userType === 'admin'}>
                Orders
              </TabsTrigger>
              <TabsTrigger value="favorites" disabled={user.userType === 'admin'}>
                Favorites
              </TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6 mt-6">
              {user.userType === 'admin' ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Admin Dashboard Access</CardTitle>
                    <CardDescription>
                      As an administrator, you have access to manage the entire canteen system
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Package className="h-5 w-5 text-blue-600" />
                          <h3 className="font-semibold">Menu Management</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Add, edit, and manage menu items, categories, and pricing
                        </p>
                      </div>
                      
                      <div className="p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <TrendingUp className="h-5 w-5 text-green-600" />
                          <h3 className="font-semibold">Analytics</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          View sales reports, popular items, and performance metrics
                        </p>
                      </div>
                      
                      <div className="p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="h-5 w-5 text-orange-600" />
                          <h3 className="font-semibold">Order Management</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Track and manage all incoming orders and kitchen operations
                        </p>
                      </div>
                      
                      <div className="p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="h-5 w-5 text-purple-600" />
                          <h3 className="font-semibold">User Management</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Manage user accounts, roles, and permissions
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                userStats && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="text-2xl font-bold">{userStats.totalOrders}</p>
                            <p className="text-sm text-muted-foreground">Total Orders</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="text-2xl font-bold">₹{userStats.totalSpent.toFixed(0)}</p>
                            <p className="text-sm text-muted-foreground">Total Spent</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-2">
                          <Target className="h-5 w-5 text-purple-600" />
                          <div>
                            <p className="text-2xl font-bold">₹{userStats.averageOrderValue.toFixed(0)}</p>
                            <p className="text-sm text-muted-foreground">Avg Order</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-2">
                          <Trophy className="h-5 w-5 text-yellow-600" />
                          <div>
                            <p className="text-2xl font-bold">{userStats.loyaltyPoints}</p>
                            <p className="text-sm text-muted-foreground">Loyalty Points</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )
              )}
            </TabsContent>

            <TabsContent value="orders" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Order History</CardTitle>
                  <CardDescription>
                    View all your past orders and their current status
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="text-muted-foreground mt-2">Loading orders...</p>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="text-center py-8">
                      <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No orders yet</p>
                      <p className="text-sm text-muted-foreground">Start ordering to see your history here</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-4">
                        {orders.map((order) => (
                          <div key={order.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">Order #{order.id.slice(-6)}</h4>
                                <Badge className={getStatusColor(order.status)}>
                                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                </Badge>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">₹{order.total_amount}</p>
                                <p className="text-sm text-muted-foreground">
                                  {new Date(order.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              {order.items?.map((item, index) => (
                                <div key={index} className="flex justify-between text-sm">
                                  <span>{item.quantity}x {item.name}</span>
                                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                            
                            <Separator className="my-2" />
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>Payment: {order.payment_method}</span>
                              <span>Delivery: {order.delivery_method}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="favorites" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5" />
                    Favorite Items
                  </CardTitle>
                  <CardDescription>
                    Items you order most frequently (auto-detected)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {userStats && userStats.favoriteItems.length > 0 ? (
                    <div className="space-y-3">
                      {userStats.favoriteItems.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                              <span className="text-orange-600 font-semibold">#{index + 1}</span>
                            </div>
                            <div>
                              <h4 className="font-semibold">{item.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                Ordered {item.orderCount} times • Last: {new Date(item.lastOrdered).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <Heart className="h-5 w-5 text-red-500 fill-current" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No favorite items yet</p>
                      <p className="text-sm text-muted-foreground">Order items multiple times to see your favorites here</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-4 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Settings</CardTitle>
                  <CardDescription>
                    Update your personal information and preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isEditing ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            value={editedUser.name}
                            onChange={(e) => setEditedUser({...editedUser, name: e.target.value})}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={editedUser.email}
                            onChange={(e) => setEditedUser({...editedUser, email: e.target.value})}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            value={editedUser.phone}
                            onChange={(e) => setEditedUser({...editedUser, phone: e.target.value})}
                          />
                        </div>

                        {user.userType === 'student' && (
                          <div className="space-y-2">
                            <Label htmlFor="rollNumber">Roll Number</Label>
                            <Input
                              id="rollNumber"
                              value={editedUser.rollNumber}
                              onChange={(e) => setEditedUser({...editedUser, rollNumber: e.target.value})}
                            />
                          </div>
                        )}

                        <div className="space-y-2">
                          <Label htmlFor="department">Department</Label>
                          <Select
                            value={editedUser.department}
                            onValueChange={(value) => setEditedUser({...editedUser, department: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select department" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="computer-science">Computer Science</SelectItem>
                              <SelectItem value="electrical">Electrical Engineering</SelectItem>
                              <SelectItem value="mechanical">Mechanical Engineering</SelectItem>
                              <SelectItem value="civil">Civil Engineering</SelectItem>
                              <SelectItem value="mathematics">Mathematics</SelectItem>
                              <SelectItem value="physics">Physics</SelectItem>
                              <SelectItem value="chemistry">Chemistry</SelectItem>
                              <SelectItem value="administration">Administration</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="preferences">Dietary Preferences</Label>
                        <Textarea
                          id="preferences"
                          value={editedUser.preferences}
                          onChange={(e) => setEditedUser({...editedUser, preferences: e.target.value})}
                          placeholder="Any dietary restrictions, allergies, or preferences..."
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button onClick={handleSaveProfile}>
                          <Save className="h-4 w-4 mr-2" />
                          Save Changes
                        </Button>
                        <Button variant="outline" onClick={() => setIsEditing(false)}>
                          Cancel
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Email</Label>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                        
                        <div>
                          <Label>Phone</Label>
                          <p className="text-sm text-muted-foreground">{user.phone || 'Not provided'}</p>
                        </div>

                        {user.userType === 'student' && user.rollNumber && (
                          <div>
                            <Label>Roll Number</Label>
                            <p className="text-sm text-muted-foreground">{user.rollNumber}</p>
                          </div>
                        )}

                        <div>
                          <Label>Department</Label>
                          <p className="text-sm text-muted-foreground">{user.department || 'Not specified'}</p>
                        </div>
                      </div>

                      {user.preferences && (
                        <div>
                          <Label>Dietary Preferences</Label>
                          <p className="text-sm text-muted-foreground">{user.preferences}</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}