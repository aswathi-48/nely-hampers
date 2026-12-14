// Sends new-order details to the shop owner through Meta's WhatsApp Cloud API.
// Settings come from the root .env:
//   WHATSAPP_NUMBER           (owner's number with country code; receives the order)
//   WHATSAPP_CLOUD_TOKEN      (required; permanent access token from Meta)
//   WHATSAPP_PHONE_NUMBER_ID  (required; ID of the sending number, not the number itself)
//   WHATSAPP_TEMPLATE         (default new_order), WHATSAPP_TEMPLATE_LANG (default en)
//
// Messages a business starts must use an approved template. Its body text is in README.md
// and its {{1}}..{{8}} placeholders match buildTemplateParams below.

const API_VERSION = 'v24.0';

export const whatsAppConfigured = () =>
  Boolean(
    process.env.WHATSAPP_NUMBER &&
      process.env.WHATSAPP_CLOUD_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID
  );

// Template parameters may not contain newlines, tabs or long runs of spaces, or be empty
const param = (value, max) => {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim() || '-';
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

export const buildTemplateParams = (order, customer) => {
  const isCustom = order.orderType === 'Custom';
  const items = (isCustom ? order.customItems : order.products) || [];
  const itemText = items.map((i) => `${i.name} x${i.quantity}`).join(', ');

  const notes = [
    order.occasion && `Occasion: ${order.occasion}`,
    order.budget && `Budget: ₹${order.budget}`,
    order.otherItemsNote && `Other items: ${order.otherItemsNote}`,
    order.giftMessage && `Gift message: ${order.giftMessage}`,
    order.specialInstructions && `Instructions: ${order.specialInstructions}`,
  ]
    .filter(Boolean)
    .join('; ');

  return [
    param(order.orderNumber, 40),
    param(order.orderType, 20),
    param(`${customer?.name || 'N/A'}, ${order.customerPhone}`, 80),
    param(`${order.recipientName}, ${order.deliveryAddress}`, 220),
    param(new Date(order.deliveryDate).toLocaleDateString('en-IN'), 20),
    param(itemText, 300),
    param(`₹${order.totalAmount}`, 20),
    param(notes, 150),
  ];
};

// Never throws: a WhatsApp problem must not fail the order.
export const notifyOrderByWhatsApp = async (order, customer) => {
  if (!whatsAppConfigured()) {
    console.warn('[whatsapp] Auto-send skipped: set WHATSAPP_NUMBER, WHATSAPP_CLOUD_TOKEN and WHATSAPP_PHONE_NUMBER_ID in .env');
    return { sent: false, reason: 'not-configured' };
  }
  try {
    const res = await fetch(
      `https://graph.facebook.com/${API_VERSION}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: process.env.WHATSAPP_NUMBER.replace(/\D/g, ''),
          type: 'template',
          template: {
            name: process.env.WHATSAPP_TEMPLATE || 'new_order',
            language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
            components: [
              {
                type: 'body',
                parameters: buildTemplateParams(order, customer).map((text) => ({ type: 'text', text })),
              },
            ],
          },
        }),
        signal: AbortSignal.timeout(8000),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
    console.log(`[whatsapp] Order ${order.orderNumber} accepted by WhatsApp (${data.messages?.[0]?.id || 'ok'})`);
    return { sent: true };
  } catch (error) {
    console.error(`[whatsapp] Could not send order ${order.orderNumber}: ${error.message}`);
    return { sent: false, reason: error.message };
  }
};
