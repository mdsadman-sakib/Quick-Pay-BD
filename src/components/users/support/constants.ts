import {
  CreditCard, Send, Smartphone, Receipt, TrendingUp, Lock,
} from 'lucide-react';

export const BKASH_PINK = '#E2136E';
export const BKASH_RED = '#C80230';

export type FAQItem = {
  q: string;
  a: string;
};

export const FAQS: FAQItem[] = [
  {
    q: 'How do I add money to my wallet?',
    a: 'Go to Home → Add Money → Select your method (bKash/Nagad/Rocket) → Send money to the admin number → Fill in the form with your TrxID → Submit. Money will be credited within 5-15 minutes after verification.',
  },
  {
    q: 'Why is my transaction pending?',
    a: 'All transactions require verification for security. This usually takes 5-15 minutes during business hours. If it takes longer, please contact support.',
  },
  {
    q: 'What is the minimum add money amount?',
    a: 'The minimum add money amount is ৳5,000. Any amount below this will be rejected by the system.',
  },
  {
    q: 'Can I send money to my own number?',
    a: 'No, you cannot send money to your own registered number. This is a security measure to prevent fraud.',
  },
  {
    q: 'How do I change my PIN?',
    a: 'Go to Home → Settings → Change PIN → Enter your current PIN → Set new PIN. You can change it anytime.',
  },
  {
    q: 'My transaction failed. Will I get a refund?',
    a: 'Yes, if your transaction fails or is rejected, the amount is automatically refunded to your wallet within 24 hours.',
  },
  {
    q: 'What are your support hours?',
    a: 'Our support team is available 24/7. Response time is typically within 5 minutes for WhatsApp and Telegram, and within 1 hour for email.',
  },
  {
    q: 'Is my money safe?',
    a: 'Yes, we use 256-bit SSL encryption and PCI DSS compliance. We never ask for your PIN, OTP, or password. Never share these with anyone.',
  },
];

export const QUICK_TOPICS = [
  { icon: CreditCard,  label: 'Add Money',   color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { icon: Send,        label: 'Send Money',  color: 'text-rose-600',    bg: 'bg-rose-50'    },
  { icon: Smartphone,  label: 'Recharge',    color: 'text-blue-600',    bg: 'bg-blue-50'    },
  { icon: Receipt,     label: 'Pay Bill',    color: 'text-teal-600',    bg: 'bg-teal-50'    },
  { icon: TrendingUp,  label: 'Cashback',    color: 'text-amber-600',   bg: 'bg-amber-50'   },
  { icon: Lock,        label: 'Security',    color: 'text-indigo-600',  bg: 'bg-indigo-50'  },
] as const;