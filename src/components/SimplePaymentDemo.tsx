import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { CreditCard, Smartphone, Wallet, Building, CheckCircle } from "lucide-react";
import { toast } from "sonner@2.0.3";

export function SimplePaymentDemo() {
  const [amount, setAmount] = useState(100);
  const [mobileNumber, setMobileNumber] = useState('9999999999');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState<any>(null);

  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const generateUPILink = (
    upiId: string,
    amount: number,
    name: string,
    note: string = 'UniBites Order Payment'
  ): string => {
    const params = new URLSearchParams({
      pa: upiId,
      pn: name,
      am: amount.toString(),
      tn: note,
      cu: 'INR',
    });
    
    return `upi://pay?${params.toString()}`;
  };

  const splitPaymentAmount = (totalAmount: number, memberCount: number): number[] => {
    const baseAmount = Math.floor(totalAmount / memberCount);
    const remainder = totalAmount % memberCount;
    
    const amounts: number[] = new Array(memberCount).fill(baseAmount);
    
    // Distribute the remainder among the first few members
    for (let i = 0; i < remainder; i++) {
      amounts[i] += 1;
    }
    
    return amounts;
  };

  const handleTestPayment = async () => {
    try {
      setIsProcessing(true);

      if (!mobileNumber || mobileNumber.length !== 10) {
        toast.error('Please enter a valid 10-digit mobile number');
        setIsProcessing(false);
        return;
      }

      // Simulate payment processing
      toast.info('Initializing PhonePe payment...');
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful payment
      const mockTransactionId = `TX${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      
      setPaymentResult({
        success: true,
        transactionId: mockTransactionId,
        amount: amount,
        method: 'phonepe'
      });
      
      toast.success('Payment simulation completed!');
    } catch (error) {
      console.error('Payment simulation error:', error);
      toast.error('Payment simulation failed');
    } finally {
      setIsProcessing(false);
    }
  };

  if (paymentResult) {
    return (
      <div className="max-w-md mx-auto p-4">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-12 w-12 text-green-500" />
            </div>
            <CardTitle className="text-xl">Payment Simulation Complete</CardTitle>
            <Badge className="bg-green-100 text-green-800 border-green-200">
              Successful
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                This was a simulation of PhonePe payment integration
              </p>
              
              <div className="flex items-center justify-center gap-2 text-lg font-semibold">
                <span className="text-purple-600">📞</span>
                <span>{formatAmount(paymentResult.amount)}</span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Transaction ID:</span>
                <span className="font-mono text-xs">{paymentResult.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span>Method:</span>
                <span className="capitalize">PhonePe</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-green-600">Completed</span>
              </div>
            </div>

            <Button 
              onClick={() => setPaymentResult(null)}
              className="w-full"
              variant="outline"
            >
              Test Another Payment
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-purple-600">📞</span>
            PhonePe Payment Demo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Test Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min="1"
              max="100000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobile">Mobile Number</Label>
            <Input
              id="mobile"
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
            />
          </div>

          <div className="space-y-3">
            <Label>PhonePe Payment Methods:</Label>
            <div className="grid grid-cols-2 gap-2">
              <Badge variant="outline" className="flex items-center gap-2 p-2 bg-purple-50">
                <Smartphone className="h-4 w-4 text-purple-600" />
                <span className="text-purple-600">UPI</span>
              </Badge>
              <Badge variant="outline" className="flex items-center gap-2 p-2 bg-purple-50">
                <CreditCard className="h-4 w-4 text-purple-600" />
                <span className="text-purple-600">Cards</span>
              </Badge>
              <Badge variant="outline" className="flex items-center gap-2 p-2 bg-purple-50">
                <Building className="h-4 w-4 text-purple-600" />
                <span className="text-purple-600">Net Banking</span>
              </Badge>
              <Badge variant="outline" className="flex items-center gap-2 p-2 bg-purple-50">
                <Wallet className="h-4 w-4 text-purple-600" />
                <span className="text-purple-600">Wallets</span>
              </Badge>
            </div>
          </div>

          <Button 
            onClick={handleTestPayment}
            disabled={isProcessing || amount < 1 || mobileNumber.length !== 10}
            className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
          >
            {isProcessing ? (
              'Processing...'
            ) : (
              `Pay ${formatAmount(amount)} via PhonePe`
            )}
          </Button>

          <div className="text-xs text-muted-foreground text-center">
            <p>This is a simulation of PhonePe payment integration.</p>
            <p>Use test mobile: 9999999999</p>
            <p>No real money will be charged</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <span className="text-purple-600">📞</span>
            PhonePe UPI Utils Demo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          <div>
            <Label>UPI Link Generation:</Label>
            <code className="block bg-purple-50 p-2 rounded text-xs break-all border border-purple-200">
              {generateUPILink('test@ybl', amount, 'UniBites', 'Test Payment')}
            </code>
          </div>
          
          <div>
            <Label>Split Payment (4 people):</Label>
            <p className="text-purple-600">{splitPaymentAmount(amount, 4).join(' + ')} = ₹{amount}</p>
          </div>

          <div>
            <Label>Transaction ID Format:</Label>
            <code className="block bg-purple-50 p-2 rounded text-xs border border-purple-200">
              TX{Date.now().toString().slice(-6)}{Math.random().toString(36).substr(2, 5).toUpperCase()}
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}