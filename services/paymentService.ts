import { PaymentState, PaymentSummary } from '@/types';
import { simulateNetwork } from './delay';

export const MEMBERSHIP_PRICE_USD = 1;
export const LISTING_PRICE_USD = 1;

/**
 * Payment adapter placeholder. UI never encodes payment logic itself — it
 * calls this interface, which a real provider (Stripe / in-app purchases,
 * subject to store rules) will implement later.
 */
export interface PaymentService {
  getSummary(purpose: PaymentSummary['purpose']): PaymentSummary;
  pay(purpose: PaymentSummary['purpose']): Promise<PaymentState>;
  restorePurchases(): Promise<{ restored: boolean }>;
}

export const paymentService: PaymentService = {
  getSummary(purpose) {
    return {
      purpose,
      amountUsd: purpose === 'membership' ? MEMBERSHIP_PRICE_USD : LISTING_PRICE_USD,
      state: 'idle',
    };
  },
  async pay(_purpose) {
    await simulateNetwork(1200);
    return 'success';
  },
  async restorePurchases() {
    await simulateNetwork(700);
    return { restored: false };
  },
};
