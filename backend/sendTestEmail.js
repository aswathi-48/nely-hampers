// Sends a sample order email using the real SMTP settings from the root .env.
// Usage (from backend/):  npm run mail:test
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { mailConfigured, notifyOrderByEmail } from './utils/mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

if (!mailConfigured()) {
  const missing = ['SMTP_USER', 'SMTP_PASS', 'ORDER_NOTIFY_EMAIL'].filter((k) => !process.env[k]);
  console.error(`Missing in .env: ${missing.join(', ')}`);
  process.exit(1);
}

const sample = {
  orderNumber: 'NH-TEST-EMAIL',
  orderType: 'Custom',
  createdAt: new Date(),
  customerPhone: '9876543210',
  contactPreference: 'WhatsApp',
  recipientName: 'Sample Recipient',
  deliveryAddress: '12 Sample Street\nKochi 682001',
  deliveryDate: new Date(Date.now() + 5 * 864e5),
  occasion: 'Birthday',
  budget: 1500,
  otherItemsNote: 'This is a test email — please ignore.',
  totalAmount: 1150,
  giftMessage: 'Happy Birthday!',
  customItems: [
    { itemType: 'Box', name: 'Premium Silk Box', price: 450, quantity: 1 },
    { itemType: 'Flower', name: 'Orchid Stem', price: 700, quantity: 1 },
  ],
  products: [],
};

const result = await notifyOrderByEmail(sample, { name: 'Test Customer', email: 'customer@example.com' });
console.log(result.sent ? `Sent to ${process.env.ORDER_NOTIFY_EMAIL}. Check the inbox (and spam).` : `Failed: ${result.reason}`);
process.exit(result.sent ? 0 : 1);
