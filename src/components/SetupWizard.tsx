import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { CheckCircle, ArrowRight, Database, CreditCard, Users, Settings, ExternalLink } from "lucide-react";
import { SupabaseHealthCheck } from "./SupabaseHealthCheck";
import { PaymentDemo } from "./PaymentDemo";

interface SetupStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  required: boolean;
}

export function SetupWizard() {
  const [activeTab, setActiveTab] = useState("health");
  
  const setupSteps: SetupStep[] = [
    {
      id: "supabase",
      title: "Supabase Project",
      description: "Create and configure your Supabase project",
      completed: false, // You'll update this based on health check
      required: true
    },
    {
      id: "credentials",
      title: "Update Credentials",
      description: "Update project ID and API keys in the codebase",
      completed: false,
      required: true
    },
    {
      id: "payment",
      title: "Payment Integration",
      description: "Configure Razorpay for UPI and card payments",
      completed: false,
      required: false
    },
    {
      id: "admin",
      title: "Admin Account",
      description: "Create your first admin user account",
      completed: false,
      required: true
    },
    {
      id: "testing",
      title: "System Testing",
      description: "Test all features and functionality",
      completed: false,
      required: true
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">🚀 UniBites Setup Wizard</h1>
        <p className="text-muted-foreground">
          Get your canteen management system up and running in minutes
        </p>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {setupSteps.map((step, index) => (
              <div key={step.id} className="flex flex-col items-center p-4 border rounded-lg">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${
                  step.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  {step.completed ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <h3 className="font-medium text-sm text-center">{step.title}</h3>
                <p className="text-xs text-muted-foreground text-center mt-1">{step.description}</p>
                {step.required && (
                  <Badge variant="outline" className="mt-2 text-xs">Required</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Setup Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="health" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Health Check
          </TabsTrigger>
          <TabsTrigger value="setup" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Setup Guide
          </TabsTrigger>
          <TabsTrigger value="payment" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Payment Test
          </TabsTrigger>
          <TabsTrigger value="admin" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Admin Setup
          </TabsTrigger>
        </TabsList>

        {/* Health Check Tab */}
        <TabsContent value="health">
          <SupabaseHealthCheck />
        </TabsContent>

        {/* Setup Guide Tab */}
        <TabsContent value="setup">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Step-by-Step Setup Guide</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Step 1: Supabase Project */}
                <div className="border-l-4 border-blue-500 pl-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    1. Create Supabase Project
                    <Badge variant="outline">Required</Badge>
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    Set up your database and backend infrastructure
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm">• Visit <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">supabase.com <ExternalLink className="h-3 w-3" /></a></p>
                    <p className="text-sm">• Create a new project named "UniBites Canteen System"</p>
                    <p className="text-sm">• Choose the closest region to your users</p>
                    <p className="text-sm">• Wait for project initialization (2-3 minutes)</p>
                  </div>
                </div>

                {/* Step 2: Update Credentials */}
                <div className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    2. Update Project Credentials
                    <Badge variant="outline">Required</Badge>
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    Replace the demo credentials with your project's credentials
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm">• Go to Settings → API in your Supabase project</p>
                    <p className="text-sm">• Copy the Project URL and anon public key</p>
                    <p className="text-sm">• Update <code>/utils/supabase/info.tsx</code></p>
                    <p className="text-sm">• Run the health check to verify connection</p>
                  </div>
                  <div className="mt-3 p-3 bg-gray-50 rounded text-xs">
                    <strong>File to update:</strong> /utils/supabase/info.tsx<br/>
                    <strong>Or run:</strong> node setup/update-credentials.js
                  </div>
                </div>

                {/* Step 3: Payment Integration */}
                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    3. Payment Integration
                    <Badge variant="secondary">Optional</Badge>
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    Enable UPI and card payments with Razorpay
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm">• Sign up at <a href="https://razorpay.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">razorpay.com <ExternalLink className="h-3 w-3" /></a></p>
                    <p className="text-sm">• Get your test API keys from the dashboard</p>
                    <p className="text-sm">• Add them as Supabase secrets (environment variables)</p>
                    <p className="text-sm">• Test with the payment demo tab</p>
                  </div>
                </div>

                {/* Step 4: Admin Account */}
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    4. Create Admin Account
                    <Badge variant="outline">Required</Badge>
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    Set up your administrator account
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm">• Click "Sign In" in the top right</p>
                    <p className="text-sm">• Choose "Sign Up" and select "Admin" as user type</p>
                    <p className="text-sm">• Complete the registration process</p>
                    <p className="text-sm">• Access the Admin Dashboard to manage menu items</p>
                  </div>
                </div>

                {/* Step 5: System Testing */}
                <div className="border-l-4 border-red-500 pl-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    5. Test Everything
                    <Badge variant="outline">Required</Badge>
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    Verify all features are working correctly
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm">• Add items to cart and place an order</p>
                    <p className="text-sm">• Test payment flow (if configured)</p>
                    <p className="text-sm">• Check order status and tracking</p>
                    <p className="text-sm">• Try group cart and preorder features</p>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Payment Test Tab */}
        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle>Payment Integration Testing</CardTitle>
              <p className="text-muted-foreground">
                Test your Razorpay integration with a sample payment
              </p>
            </CardHeader>
            <CardContent>
              <PaymentDemo />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Admin Setup Tab */}
        <TabsContent value="admin">
          <Card>
            <CardHeader>
              <CardTitle>Admin Account Setup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-8">
                <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Create Your Admin Account</h3>
                <p className="text-muted-foreground mb-4">
                  You'll need an admin account to manage menu items, view analytics, and handle orders.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 justify-center">
                    <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm">1</span>
                    <span className="text-sm">Click "Sign In" in the header</span>
                  </div>
                  <div className="flex items-center gap-2 justify-center">
                    <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm">2</span>
                    <span className="text-sm">Choose "Sign Up" tab</span>
                  </div>
                  <div className="flex items-center gap-2 justify-center">
                    <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm">3</span>
                    <span className="text-sm">Select "Admin" as your user type</span>
                  </div>
                  <div className="flex items-center gap-2 justify-center">
                    <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm">4</span>
                    <span className="text-sm">Complete registration</span>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium mb-2">Admin Features You'll Get:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Menu management
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Order tracking
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Analytics dashboard
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Flash sale creation
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2">
              <Database className="h-6 w-6" />
              <span>Check System Health</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2">
              <CreditCard className="h-6 w-6" />
              <span>Test Payments</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2">
              <Users className="h-6 w-6" />
              <span>Create Admin</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}