// Sends a sample order to WHATSAPP_NUMBER using the real Cloud API settings from the root .env.
// Usage (from backend/):  npm run whatsapp:test
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { whatsAppConfigured, notifyOrderByWhatsApp } from './utils/whatsapp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

if (!whatsAppConfigured()) {
  const missing = ['WHATSAPP_NUMBER', 'WHATSAPP_CLOUD_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID'].filter((k) => !process.env[k]);
  console.error(`Missing in .env: ${missing.join(', ')}`);
  process.exit(1);
}

const sample = {
  orderNumber: 'NH-TEST-WHATSAPP',
  orderType: 'Custom',
  customerPhone: '9876543210',
  recipientName: 'Sample Recipient',
  deliveryAddress: '12 Sample Street\nKochi 682001',
  deliveryDate: new Date(Date.now() + 5 * 864e5),
  otherItemsNote: 'This is a test message, please ignore.',
  totalAmount: 1150,
  customItems: [{ name: 'Premium Silk Box', quantity: 1 }, { name: 'Orchid Stem', quantity: 1 }],
};

const result = await notifyOrderByWhatsApp(sample, { name: 'Test Customer' });
console.log(result.sent ? 'Accepted by WhatsApp. Check the phone.' : `Failed: ${result.reason}`);
process.exitCode = result.sent ? 0 : 1;
