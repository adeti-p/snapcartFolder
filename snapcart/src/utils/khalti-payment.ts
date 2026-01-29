// Khalti Payment Integration for Snapcart
// src/utils/khalti-payment.ts

interface KhaltiPaymentParams {
    amount: number; // Amount in paisa (1 NPR = 100 paisa)
    orderId: string;
    productName: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
  }
  
  interface KhaltiConfig {
    publicKey: string;
    productIdentity: string;
    productName: string;
    productUrl: string;
    eventHandler: {
      onSuccess: (payload: any) => void;
      onError: (error: any) => void;
      onClose: () => void;
    };
  }
  
  export class KhaltiPayment {
    private publicKey: string;
    private secretKey: string;
    private verifyUrl: string;
  
    constructor() {
      this.publicKey = process.env.NEXT_PUBLIC_KHALTI_PUBLIC_KEY!;
      this.secretKey = process.env.KHALTI_SECRET_KEY!;
      
      // Test URL vs Production URL
      this.verifyUrl = this.publicKey.startsWith('test_')
        ? 'https://khalti.com/api/v2/payment/verify/'
        : 'https://khalti.com/api/v2/payment/verify/';
    }
  
    /**
     * Get Khalti configuration for checkout
     */
    getConfig(
      params: KhaltiPaymentParams,
      callbacks: {
        onSuccess: (payload: any) => void;
        onError: (error: any) => void;
        onClose: () => void;
      }
    ): KhaltiConfig {
      const { amount, orderId, productName } = params;
  
      return {
        publicKey: this.publicKey,
        productIdentity: orderId,
        productName: productName,
        productUrl: `${process.env.NEXT_PUBLIC_APP_URL}/user/track-order/${orderId}`,
        eventHandler: {
          onSuccess: callbacks.onSuccess,
          onError: callbacks.onError,
          onClose: callbacks.onClose
        }
      };
    }
  
    /**
     * Verify payment with Khalti
     */
    async verifyPayment(
      token: string,
      amount: number
    ): Promise<{ success: boolean; data?: any; error?: string }> {
      try {
        const response = await fetch(this.verifyUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Key ${this.secretKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            token,
            amount
          })
        });
  
        const data = await response.json();
  
        if (response.ok && data.idx) {
          return { success: true, data };
        } else {
          return { success: false, error: data.detail || 'Verification failed' };
        }
      } catch (error) {
        console.error('Khalti verification error:', error);
        return { success: false, error: 'Network error' };
      }
    }
  }
  
  // Export singleton instance
  export const khaltiPayment = new KhaltiPayment();