// PhonePe payment integration utilities

export interface PhonePePaymentRequest {
  merchantId: string;
  merchantTransactionId: string;
  merchantUserId: string;
  amount: number;
  redirectUrl: string;
  redirectMode: "POST" | "GET";
  callbackUrl: string;
  mobileNumber: string;
  paymentInstrument: {
    type: "PAY_PAGE";
  };
}

export interface PhonePePaymentOptions {
  amount: number;
  merchantTransactionId: string;
  merchantUserId: string;
  mobileNumber: string;
  redirectUrl: string;
  callbackUrl: string;
}

export interface PhonePePaymentResponse {
  success: boolean;
  code: string;
  message: string;
  data?: {
    merchantId: string;
    merchantTransactionId: string;
    transactionId: string;
    amount: number;
    state: string;
    responseCode: string;
    paymentInstrument: {
      type: string;
      utr?: string;
    };
  };
}

declare global {
  interface Window {
    PhonePe?: any;
  }
}

export class PhonePeService {
  private static isScriptLoaded = false;
  private static readonly SANDBOX_URL = "https://api-preprod.phonepe.com/apis/pg-sandbox";
  private static readonly PRODUCTION_URL = "https://api.phonepe.com/apis/hermes";

  static async loadPhonePeScript(): Promise<boolean> {
    if (this.isScriptLoaded) {
      return true;
    }

    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://mercury.phonepe.com/web/checkout/sdk/v1/checkout.js';
      script.onload = () => {
        this.isScriptLoaded = true;
        resolve(true);
      };
      script.onerror = () => {
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }

  static generateTransactionId(): string {
    return `TX${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
  }

  static async generateChecksum(payload: string, saltKey: string, saltIndex: string): Promise<string> {
    const stringToHash = payload + "/pg/v1/pay" + saltKey;
    const hash = await this.sha256(stringToHash);
    return hash + "###" + saltIndex;
  }

  private static async sha256(message: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  }

  static async createPaymentOrder(
    options: PhonePePaymentOptions,
    environment: 'sandbox' | 'production' = 'sandbox'
  ): Promise<{ success: boolean; data?: any; error?: string; paymentUrl?: string }> {
    try {
      const paymentRequest: PhonePePaymentRequest = {
        merchantId: "", // Will be set by backend
        merchantTransactionId: options.merchantTransactionId,
        merchantUserId: options.merchantUserId,
        amount: options.amount * 100, // Convert to paise
        redirectUrl: options.redirectUrl,
        redirectMode: "POST",
        callbackUrl: options.callbackUrl,
        mobileNumber: options.mobileNumber,
        paymentInstrument: {
          type: "PAY_PAGE"
        }
      };

      // This will be handled by the backend
      return {
        success: true,
        data: paymentRequest
      };
    } catch (error) {
      console.error('PhonePe payment order creation error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Payment order creation failed'
      };
    }
  }

  static async initializePayment(
    paymentUrl: string,
    onSuccess: (response: any) => void,
    onFailure: (error: any) => void
  ): Promise<void> {
    try {
      // For web, we redirect to PhonePe payment page
      const popup = window.open(
        paymentUrl,
        'phonepe_payment',
        'width=400,height=600,scrollbars=yes,resizable=yes'
      );

      if (!popup) {
        onFailure(new Error('Popup blocked. Please allow popups for payment.'));
        return;
      }

      // Monitor popup for completion
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          // We'll handle the response via the callback URL
          onSuccess({ message: 'Payment initiated successfully' });
        }
      }, 1000);

      // Timeout after 10 minutes
      setTimeout(() => {
        clearInterval(checkClosed);
        if (!popup.closed) {
          popup.close();
          onFailure(new Error('Payment timeout'));
        }
      }, 600000);

    } catch (error) {
      onFailure(error);
    }
  }

  static formatAmount(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  static getPaymentMethodIcon(method: string): string {
    switch (method.toLowerCase()) {
      case 'upi':
        return '📱';
      case 'card':
        return '💳';
      case 'netbanking':
        return '🏦';
      case 'wallet':
        return '👛';
      case 'phonepe':
        return '📞';
      default:
        return '💰';
    }
  }

  static getPaymentStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'payment_success':
      case 'transaction_success':
      case 'completed':
        return 'text-green-600';
      case 'payment_pending':
      case 'transaction_pending':
      case 'pending':
        return 'text-yellow-600';
      case 'payment_error':
      case 'payment_declined':
      case 'transaction_failed':
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  }

  static parsePhonePeResponse(responseData: any): PhonePePaymentResponse {
    return {
      success: responseData.success || false,
      code: responseData.code || 'UNKNOWN',
      message: responseData.message || 'Unknown response',
      data: responseData.data
    };
  }
}

// UPI specific utilities for PhonePe
export class PhonePeUPIUtils {
  static generateUPILink(
    upiId: string,
    amount: number,
    name: string,
    note: string = 'UniBites Order Payment'
  ): string {
    const params = new URLSearchParams({
      pa: upiId,
      pn: name,
      am: amount.toString(),
      tn: note,
      cu: 'INR',
    });
    
    return `upi://pay?${params.toString()}`;
  }

  static validateUPIId(upiId: string): boolean {
    const upiRegex = /^[\w\.\-_]{2,256}@[a-zA-Z]{2,64}$/;
    return upiRegex.test(upiId);
  }

  static getUPIProviderName(upiId: string): string {
    const provider = upiId.split('@')[1]?.toLowerCase();
    
    switch (provider) {
      case 'ybl':
      case 'phonepe':
        return 'PhonePe';
      case 'paytm':
        return 'Paytm';
      case 'googlepay':
      case 'gpay':
        return 'Google Pay';
      case 'amazonpay':
        return 'Amazon Pay';
      case 'bhim':
        return 'BHIM';
      case 'okaxis':
        return 'Axis Bank';
      case 'okhdfcbank':
        return 'HDFC Bank';
      case 'okicici':
        return 'ICICI Bank';
      case 'oksbi':
        return 'SBI';
      default:
        return 'UPI';
    }
  }

  static splitPaymentAmount(totalAmount: number, memberCount: number): number[] {
    const baseAmount = Math.floor(totalAmount / memberCount);
    const remainder = totalAmount % memberCount;
    
    const amounts: number[] = new Array(memberCount).fill(baseAmount);
    
    // Distribute the remainder among the first few members
    for (let i = 0; i < remainder; i++) {
      amounts[i] += 1;
    }
    
    return amounts;
  }
}

// PhonePe payment constants
export const PHONEPE_CONSTANTS = {
  CURRENCY: 'INR',
  THEME_COLOR: '#5f259f',
  COMPANY_NAME: 'UniBites',
  PAYMENT_DESCRIPTION: 'Canteen Order Payment',
  MIN_AMOUNT: 1,
  MAX_AMOUNT: 100000,
  SUPPORTED_METHODS: ['upi', 'card', 'netbanking', 'wallet'],
  PAYMENT_TIMEOUT: 600000, // 10 minutes in milliseconds
  REDIRECT_URL: `${window.location.origin}/payment/success`,
  CALLBACK_URL: `${window.location.origin}/payment/callback`,
} as const;

// Transaction status mapping
export const PHONEPE_STATUS = {
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  PAYMENT_ERROR: 'PAYMENT_ERROR',
  PAYMENT_PENDING: 'PAYMENT_PENDING',
  PAYMENT_DECLINED: 'PAYMENT_DECLINED',
  TRANSACTION_NOT_FOUND: 'TRANSACTION_NOT_FOUND',
} as const;