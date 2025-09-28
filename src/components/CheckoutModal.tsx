import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { CheckCircle, CreditCard, Wallet, Clock, User, Phone, Hash, MessageSquare, CheckCircle2, Loader2 } from "lucide-react";
import { MenuItem, api, authStorage } from "../utils/supabase/client";
// import { PhonePeService, PHONEPE_CONSTANTS } from "../utils/phonepe-payment";
import { toast } from "sonner@2.0.3";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: MenuItem[];
  cart: Record<string, number>;
  onConfirmOrder: (orderDetails: any) => void;
}

export function CheckoutModal({ isOpen, onClose, items, cart, onConfirmOrder }: CheckoutModalProps) {
  const [step, setStep] = useState<'details' | 'confirmation'>('details');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    rollNumber: '',
    notes: '',
    paymentMethod: 'cash'
  });

  const cartItems = items.filter(item => item && item.id && cart[item.id] > 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * cart[item.id]), 0);
  const gstAmount = totalAmount * 0.05;
  const finalAmount = totalAmount + gstAmount;

  const handleCashOrder = async () => {
    try {
      const token = authStorage.getToken();
      if (!token) {
        toast.error('Please sign in to place an order');
        return;
      }

      const orderData = {
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: cart[item.id],
          category: item.category
        })),
        totalAmount,
        gstAmount,
        finalAmount,
        paymentMethod: formData.paymentMethod,
        deliveryMethod: 'pickup',
        specialInstructions: formData.notes
      };

      const response = await api.createOrder(orderData, token);
      
      onConfirmOrder(orderData);
      setStep('confirmation');
      toast.success('Order placed successfully!');
    } catch (error) {
      console.error('Cash order error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to place order');
    }
  };

  const handleUPIPayment = async () => {
    try {
      setIsProcessingPayment(true);
      const token = authStorage.getToken();
      const user = authStorage.getUser();
      
      if (!token || !user) {
        toast.error('Please sign in to make payment');
        return;
      }

      if (!formData.phone || formData.phone.length !== 10) {
        toast.error('Please enter a valid 10-digit mobile number');
        setIsProcessingPayment(false);
        return;
      }

      // Simulate payment processing for now
      toast.info('Processing PhonePe payment...');
      
      const orderData = {
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: cart[item.id],
          category: item.category
        })),
        totalAmount,
        gstAmount,
        finalAmount,
        paymentMethod: 'phonepe',
        deliveryMethod: 'pickup',
        specialInstructions: formData.notes
      };

      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful payment
      onConfirmOrder(orderData);
      setStep('confirmation');
      toast.success('Payment simulation successful! Order confirmed.');
    } catch (error) {
      console.error('UPI payment error:', error);
      toast.error(error instanceof Error ? error.message : 'Payment processing failed');
      setIsProcessingPayment(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'details') {
      if (formData.paymentMethod === 'cash') {
        handleCashOrder();
      } else {
        handleUPIPayment();
      }
    }
  };

  const resetForm = () => {
    setStep('details');
    setIsProcessingPayment(false);
    setFormData({
      name: '',
      phone: '',
      rollNumber: '',
      notes: '',
      paymentMethod: 'cash'
    });
  };

  if (step === 'confirmation') {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="w-full max-w-md mx-3 sm:mx-auto">
          <DialogHeader className="text-center">
            <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-6 rounded-full mx-auto mb-4 w-fit">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            </div>
            <DialogTitle className="text-2xl">Order Confirmed! 🎉</DialogTitle>
            <DialogDescription>
              Your order has been placed successfully. Please proceed to the canteen counter for pickup.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm"><strong>Name:</strong> {formData.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Hash className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm"><strong>Roll Number:</strong> {formData.rollNumber}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm"><strong>Total Amount:</strong> ₹{finalAmount.toFixed(0)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm"><strong>Payment:</strong> {formData.paymentMethod === 'cash' ? 'Cash on Pickup' : 'UPI Payment'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm"><strong>Ready in:</strong> 15-20 minutes</span>
                </div>
              </CardContent>
            </Card>
            
            <Button onClick={() => { onClose(); resetForm(); }} className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 min-h-[44px] touch-manipulation">
              Got It!
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-2 xs:mx-3 sm:mx-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-orange-100 to-amber-100 p-2 rounded-lg">
              <CreditCard className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <DialogTitle className="text-xl">Complete Your Order</DialogTitle>
              <DialogDescription>
                Please fill in your details to complete the order
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Details */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <User className="h-4 w-4" />
              Personal Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rollNumber">Roll Number *</Label>
                <Input
                  id="rollNumber"
                  placeholder="e.g., 21CS101"
                  value={formData.rollNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, rollNumber: e.target.value }))}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                required
              />
            </div>
          </div>
          
          {/* Special Instructions */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Special Instructions (Optional)
            </Label>
            <Textarea
              id="notes"
              placeholder="Any special requests, allergies, or dietary requirements..."
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              className="min-h-[80px]"
            />
          </div>
          
          {/* Payment Method */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Payment Method
            </Label>
            <RadioGroup
              value={formData.paymentMethod}
              onValueChange={(value) => setFormData(prev => ({ ...prev, paymentMethod: value }))}
            >
              <Card className="p-3 hover:bg-muted/50 transition-colors">
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4" />
                      <span>Cash on Pickup</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Pay when you collect your order
                    </p>
                  </Label>
                </div>
              </Card>
              <Card className="p-3 hover:bg-muted/50 transition-colors">
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="upi" id="upi" />
                  <Label htmlFor="upi" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      <span>UPI Payment</span>
                      <Badge variant="secondary" className="text-xs">Safe & Secure</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Pay now with UPI (Google Pay, PhonePe, etc.)
                    </p>
                  </Label>
                </div>
              </Card>
            </RadioGroup>
          </div>
          
          <Separator />
          
          {/* Order Summary */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <h3 className="font-semibold">Order Summary</h3>
              <div className="space-y-2">
                {cartItems.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.name} × {cart[item.id]}</span>
                    <span>₹{(item.price * cart[item.id]).toFixed(0)}</span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>₹{totalAmount.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>GST (5%)</span>
                  <span>₹{(totalAmount * 0.05).toFixed(0)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-green-600">₹{finalAmount.toFixed(0)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Action Buttons */}
          <div className="flex flex-col xs:flex-row gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => { onClose(); resetForm(); }} 
              disabled={isProcessingPayment}
              className="flex-1 order-2 xs:order-1 min-h-[44px] touch-manipulation"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isProcessingPayment}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 order-1 xs:order-2 min-h-[44px] touch-manipulation"
            >
              {isProcessingPayment ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {formData.paymentMethod === 'cash' ? 'Place Order' : `Pay ₹${finalAmount.toFixed(0)}`}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}