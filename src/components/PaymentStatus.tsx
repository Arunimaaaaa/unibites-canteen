import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { CheckCircle, Clock, XCircle, CreditCard, Smartphone, Wallet, Building, RefreshCw } from "lucide-react";
import { PhonePeService, PhonePeUPIUtils } from "../utils/phonepe-payment";

interface PaymentStatusProps {
  paymentId?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  amount: number;
  method?: string;
  onRetry?: () => void;
  onCancel?: () => void;
}

export function PaymentStatus({ 
  paymentId, 
  status, 
  amount, 
  method = 'upi',
  onRetry,
  onCancel 
}: PaymentStatusProps) {
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    if (status === 'processing' || status === 'pending') {
      const interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [status]);

  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-8 w-8 text-green-500" />;
      case 'failed':
      case 'cancelled':
        return <XCircle className="h-8 w-8 text-red-500" />;
      case 'processing':
      case 'pending':
        return <Clock className="h-8 w-8 text-yellow-500 animate-pulse" />;
      default:
        return <Clock className="h-8 w-8 text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'failed':
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'processing':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'completed':
        return 'Payment successful! Your order has been confirmed.';
      case 'failed':
        return 'Payment failed. Please try again or contact support.';
      case 'cancelled':
        return 'Payment was cancelled. You can retry if needed.';
      case 'processing':
        return 'Processing your payment... Please wait.';
      case 'pending':
        return 'Waiting for payment confirmation...';
      default:
        return 'Unknown payment status';
    }
  };

  const getMethodIcon = () => {
    switch (method?.toLowerCase()) {
      case 'upi':
      case 'phonepe':
        return <Smartphone className="h-5 w-5 text-purple-600" />;
      case 'card':
        return <CreditCard className="h-5 w-5" />;
      case 'netbanking':
        return <Building className="h-5 w-5" />;
      case 'wallet':
        return <Wallet className="h-5 w-5" />;
      default:
        return <CreditCard className="h-5 w-5" />;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          {getStatusIcon()}
        </div>
        <CardTitle className="text-xl">Payment Status</CardTitle>
        <Badge className={getStatusColor()}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">
            {getStatusMessage()}
          </p>
          
          <div className="flex items-center justify-center gap-2 text-lg font-semibold">
            {getMethodIcon()}
            <span>{PhonePeService.formatAmount(amount)}</span>
          </div>
        </div>

        {paymentId && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Payment ID</p>
            <p className="text-sm font-mono bg-gray-100 p-2 rounded">
              {paymentId}
            </p>
          </div>
        )}

        {(status === 'processing' || status === 'pending') && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Time elapsed</p>
            <p className="text-sm font-mono">{formatTime(timeElapsed)}</p>
            <div className="mt-2">
              <div className="flex items-center justify-center text-xs text-muted-foreground">
                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                Checking status...
              </div>
            </div>
          </div>
        )}

        {(status === 'failed' || status === 'cancelled') && (
          <div className="flex flex-col gap-2">
            {onRetry && (
              <Button 
                onClick={onRetry}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry Payment
              </Button>
            )}
            {onCancel && (
              <Button 
                onClick={onCancel}
                variant="outline"
                className="w-full"
              >
                Cancel Order
              </Button>
            )}
          </div>
        )}

        {status === 'pending' && method === 'upi' && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-2">
              Having trouble? Try these UPI apps:
            </p>
            <div className="flex justify-center gap-2 text-xs">
              <Badge variant="outline">Google Pay</Badge>
              <Badge variant="outline">PhonePe</Badge>
              <Badge variant="outline">Paytm</Badge>
              <Badge variant="outline">BHIM</Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Mini payment status indicator for orders list
interface PaymentIndicatorProps {
  status: string;
  method: string;
  amount: number;
  className?: string;
}

export function PaymentIndicator({ status, method, amount, className = "" }: PaymentIndicatorProps) {
  const getStatusColor = () => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'captured':
      case 'authorized':
        return 'text-green-600 bg-green-50';
      case 'pending':
      case 'created':
        return 'text-yellow-600 bg-yellow-50';
      case 'failed':
      case 'cancelled':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 px-2 py-1 rounded-full text-xs ${getStatusColor()} ${className}`}>
      {method === 'upi' ? (
        <Smartphone className="h-3 w-3" />
      ) : method === 'cash' ? (
        <Wallet className="h-3 w-3" />
      ) : (
        <CreditCard className="h-3 w-3" />
      )}
      <span>{PhonePeService.formatAmount(amount)}</span>
      <span>•</span>
      <span className="capitalize">{status}</span>
    </div>
  );
}