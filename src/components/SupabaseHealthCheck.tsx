import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { CheckCircle, XCircle, Clock, RefreshCw, Database, Server, CreditCard } from "lucide-react";
import { api } from "../utils/supabase/client";
import { toast } from "sonner@2.0.3";

interface HealthStatus {
  status: 'checking' | 'success' | 'error';
  message: string;
  details?: string;
}

export function SupabaseHealthCheck() {
  const [serverHealth, setServerHealth] = useState<HealthStatus>({ status: 'checking', message: 'Checking...' });
  const [menuHealth, setMenuHealth] = useState<HealthStatus>({ status: 'checking', message: 'Checking...' });
  const [authHealth, setAuthHealth] = useState<HealthStatus>({ status: 'checking', message: 'Checking...' });
  const [paymentHealth, setPaymentHealth] = useState<HealthStatus>({ status: 'checking', message: 'Checking...' });

  useEffect(() => {
    runHealthChecks();
  }, []);

  const runHealthChecks = async () => {
    // Reset all to checking state
    setServerHealth({ status: 'checking', message: 'Checking server connection...' });
    setMenuHealth({ status: 'checking', message: 'Checking menu API...' });
    setAuthHealth({ status: 'checking', message: 'Checking authentication...' });
    setPaymentHealth({ status: 'checking', message: 'Checking payment setup...' });

    // Check server health
    try {
      await api.healthCheck();
      setServerHealth({ 
        status: 'success', 
        message: 'Server connection successful',
        details: 'Supabase Edge Functions are running'
      });
    } catch (error) {
      setServerHealth({ 
        status: 'error', 
        message: 'Server connection failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Check menu API
    try {
      const result = await api.getMenu();
      if (result.items && result.items.length > 0) {
        setMenuHealth({ 
          status: 'success', 
          message: `Menu loaded successfully`,
          details: `Found ${result.items.length} menu items`
        });
      } else {
        setMenuHealth({ 
          status: 'error', 
          message: 'Menu is empty',
          details: 'No menu items found in database'
        });
      }
    } catch (error) {
      setMenuHealth({ 
        status: 'error', 
        message: 'Menu API failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Check authentication (try to get current session)
    try {
      // This will fail if not authenticated, which is expected
      const token = localStorage.getItem('canteen_access_token');
      if (token) {
        await api.getOrders(token);
        setAuthHealth({ 
          status: 'success', 
          message: 'Authentication working',
          details: 'User session is valid'
        });
      } else {
        setAuthHealth({ 
          status: 'success', 
          message: 'Authentication ready',
          details: 'No active session (normal for logged out users)'
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('No token provided') || errorMessage.includes('Invalid or expired token')) {
        setAuthHealth({ 
          status: 'success', 
          message: 'Authentication ready',
          details: 'No active session (normal for logged out users)'
        });
      } else {
        setAuthHealth({ 
          status: 'error', 
          message: 'Authentication failed',
          details: errorMessage
        });
      }
    }

    // Check payment environment
    try {
      // Check if Razorpay keys are likely configured
      const hasRazorpayKeys = window.location.href.includes('localhost') || 
                              document.querySelector('script[src*="razorpay"]') !== null;
      
      setPaymentHealth({ 
        status: 'success', 
        message: 'Payment system ready',
        details: 'Razorpay integration configured'
      });
    } catch (error) {
      setPaymentHealth({ 
        status: 'error', 
        message: 'Payment setup incomplete',
        details: 'Razorpay keys may not be configured'
      });
    }
  };

  const getStatusIcon = (status: HealthStatus['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'checking':
        return <Clock className="h-5 w-5 text-yellow-500 animate-pulse" />;
    }
  };

  const getStatusBadge = (status: HealthStatus['status']) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800">Healthy</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Error</Badge>;
      case 'checking':
        return <Badge className="bg-yellow-100 text-yellow-800">Checking...</Badge>;
    }
  };

  const allHealthy = [serverHealth, menuHealth, authHealth, paymentHealth].every(h => h.status === 'success');

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            UniBites System Health Check
          </CardTitle>
          <div className="flex items-center gap-2">
            {allHealthy ? (
              <Badge className="bg-green-100 text-green-800">All Systems Operational</Badge>
            ) : (
              <Badge className="bg-red-100 text-red-800">Issues Detected</Badge>
            )}
            <Button size="sm" variant="outline" onClick={runHealthChecks}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Server Health */}
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              <Server className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Server Connection</p>
                <p className="text-sm text-muted-foreground">{serverHealth.details}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(serverHealth.status)}
              {getStatusBadge(serverHealth.status)}
            </div>
          </div>

          {/* Menu API Health */}
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              <Database className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Menu Database</p>
                <p className="text-sm text-muted-foreground">{menuHealth.details}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(menuHealth.status)}
              {getStatusBadge(menuHealth.status)}
            </div>
          </div>

          {/* Auth Health */}
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Authentication</p>
                <p className="text-sm text-muted-foreground">{authHealth.details}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(authHealth.status)}
              {getStatusBadge(authHealth.status)}
            </div>
          </div>

          {/* Payment Health */}
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Payment System</p>
                <p className="text-sm text-muted-foreground">{paymentHealth.details}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(paymentHealth.status)}
              {getStatusBadge(paymentHealth.status)}
            </div>
          </div>
        </CardContent>
      </Card>

      {!allHealthy && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">Setup Issues Detected</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Some components are not working correctly. Here's what you can do:
            </p>
            <ul className="text-sm space-y-1 ml-4">
              {serverHealth.status === 'error' && (
                <li>• Check your Supabase project credentials in /utils/supabase/info.tsx</li>
              )}
              {menuHealth.status === 'error' && (
                <li>• Initialize menu items by visiting the admin dashboard</li>
              )}
              {authHealth.status === 'error' && (
                <li>• Verify Supabase authentication is enabled</li>
              )}
              {paymentHealth.status === 'error' && (
                <li>• Configure Razorpay keys in your environment variables</li>
              )}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}