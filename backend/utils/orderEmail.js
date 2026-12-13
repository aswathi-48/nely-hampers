// Builds the HTML + plain-text email the shop owner receives for every new order.
// Layout is table-based with inline styles so it renders the same in Gmail, Outlook and phones.

const OLIVE = '#46523d';
const GOLD = '#c7a96b';
const CREAM = '#faf7f0';
const INK = '#2b2b27';
const MUTED = '#77776f';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const day = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const stamp = (d) =>
  new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

const toWaNumber = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

const row = (label, value) =>
  value
    ? `<tr>
        <td style="padding:6px 0;color:${MUTED};font-size:14px;width:130px;vertical-align:top;">${esc(label)}</td>
        <td style="padding:6px 0;color:${INK};font-size:14px;vertical-align:top;">${value}</td>
      </tr>`
    : '';

const section = (title, inner) => `
  <tr><td style="padding:22px 32px 0 32px;">
    <div style="font-family:Georgia,'Times New Roman',serif;font-size:16px;font-weight:bold;color:${OLIVE};border-bottom:2px solid ${GOLD};padding-bottom:6px;margin-bottom:8px;">${esc(title)}</div>
    ${inner}
  </td></tr>`;

export const buildOrderEmail = (order, customer) => {
  const isCustom = order.orderType === 'Custom';
  const items = isCustom ? order.customItems || [] : order.products || [];
  const waNumber = toWaNumber(order.customerPhone);

  const itemRows = items.length
    ? items
        .map(
          (i) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #eee7d6;font-size:14px;color:${INK};">
          ${isCustom && i.itemType ? `<span style="color:${MUTED};">${esc(i.itemType)}:</span> ` : ''}${esc(i.name)}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #eee7d6;font-size:14px;color:${INK};text-align:center;">${esc(i.quantity)}</td>
        <td style="padding:10px 0;border-bottom:1px solid #eee7d6;font-size:14px;color:${INK};text-align:right;">${money(i.price * i.quantity)}</td>
      </tr>`
        )
        .join('')
    : `<tr><td colspan="3" style="padding:10px 0;font-size:14px;color:${MUTED};">No items selected — see the notes below.</td></tr>`;

  const itemsTable = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tr>
        <th align="left" style="padding:6px 0;font-size:12px;color:${MUTED};text-transform:uppercase;letter-spacing:.06em;">Item</th>
        <th align="center" style="padding:6px 8px;font-size:12px;color:${MUTED};text-transform:uppercase;letter-spacing:.06em;">Qty</th>
        <th align="right" style="padding:6px 0;font-size:12px;color:${MUTED};text-transform:uppercase;letter-spacing:.06em;">Amount</th>
      </tr>
      ${itemRows}
      <tr>
        <td colspan="2" style="padding:14px 0 0 0;font-size:16px;font-weight:bold;color:${OLIVE};">Total</td>
        <td style="padding:14px 0 0 0;font-size:18px;font-weight:bold;color:${OLIVE};text-align:right;">${money(order.totalAmount)}</td>
      </tr>
    </table>`;

  const noteBlock = (label, text) =>
    text
      ? `<div style="margin-top:12px;padding:12px 14px;background:${CREAM};border-left:3px solid ${GOLD};border-radius:4px;font-size:14px;color:${INK};line-height:1.5;">
           <strong style="color:${OLIVE};">${esc(label)}</strong><br>${esc(text).replace(/\n/g, '<br>')}
         </div>`
      : '';

  const customBrief = isCustom
    ? section(
        'Custom hamper brief',
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
           ${row('Occasion', esc(order.occasion))}
           ${row('Budget', order.budget ? money(order.budget) : '')}
         </table>
         ${noteBlock('Other items requested', order.otherItemsNote)}`
      )
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New order ${esc(order.orderNumber)}</title></head>
<body style="margin:0;padding:0;background:#efe9db;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">New ${esc(order.orderType)} order ${esc(order.orderNumber)} from ${esc(customer?.name || 'a customer')} — ${money(order.totalAmount)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efe9db;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;">
        <tr><td style="background:${OLIVE};padding:26px 32px;text-align:center;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;color:${GOLD};font-weight:bold;letter-spacing:.02em;">Nely Hampers</div>
          <div style="font-size:13px;color:#e6e2d3;margin-top:4px;">New order received</div>
        </td></tr>

        <tr><td style="padding:28px 32px 0 32px;text-align:center;">
          <div style="font-size:13px;color:${MUTED};text-transform:uppercase;letter-spacing:.08em;">Order number</div>
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;color:${OLIVE};font-weight:bold;margin:4px 0 10px 0;">${esc(order.orderNumber)}</div>
          <span style="display:inline-block;background:${GOLD};color:#ffffff;font-size:12px;font-weight:bold;padding:5px 14px;border-radius:999px;letter-spacing:.04em;">${isCustom ? 'CUSTOM HAMPER' : 'READY-MADE HAMPER'}</span>
          <div style="font-size:13px;color:${MUTED};margin-top:10px;">Placed ${esc(stamp(order.createdAt || Date.now()))}</div>
        </td></tr>

        ${section(
          'Customer',
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
             ${row('Name', esc(customer?.name || 'N/A'))}
             ${row('Email', customer?.email ? `<a href="mailto:${esc(customer.email)}" style="color:${OLIVE};">${esc(customer.email)}</a>` : '')}
             ${row('Phone', esc(order.customerPhone))}
             ${row('Prefers', esc(order.contactPreference || 'WhatsApp'))}
           </table>`
        )}

        ${section(
          'Delivery',
          `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
             ${row('Recipient', esc(order.recipientName))}
             ${row('Address', esc(order.deliveryAddress).replace(/\n/g, '<br>'))}
             ${row('Deliver on', `<strong>${esc(day(order.deliveryDate))}</strong>`)}
           </table>`
        )}

        ${customBrief}

        ${section('Order items', itemsTable)}

        ${
          order.giftMessage || order.specialInstructions
            ? section(
                'Messages',
                noteBlock('Gift message', order.giftMessage) + noteBlock('Special instructions', order.specialInstructions)
              )
            : ''
        }

        <tr><td style="padding:28px 32px;text-align:center;">
          ${
            waNumber
              ? `<a href="https://wa.me/${esc(waNumber)}?text=${encodeURIComponent(`Hi, regarding your Nely Hampers order ${order.orderNumber}`)}" style="display:inline-block;background:${OLIVE};color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;padding:13px 28px;border-radius:999px;">Message customer on WhatsApp</a>`
              : ''
          }
          <div style="font-size:12px;color:${MUTED};margin-top:16px;">Update this order's status from the admin panel under Orders.</div>
        </td></tr>

        <tr><td style="background:${CREAM};padding:16px 32px;text-align:center;font-size:12px;color:${MUTED};">
          Nely Hampers · automatic order notification
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `New ${order.orderType} order ${order.orderNumber} — ${money(order.totalAmount)}`,
    '',
    'CUSTOMER',
    `Name: ${customer?.name || 'N/A'}`,
    customer?.email ? `Email: ${customer.email}` : null,
    `Phone: ${order.customerPhone}`,
    `Prefers: ${order.contactPreference || 'WhatsApp'}`,
    '',
    'DELIVERY',
    `Recipient: ${order.recipientName}`,
    `Address: ${order.deliveryAddress}`,
    `Deliver on: ${day(order.deliveryDate)}`,
    '',
    isCustom ? 'CUSTOM BRIEF' : null,
    isCustom && order.occasion ? `Occasion: ${order.occasion}` : null,
    isCustom && order.budget ? `Budget: ${money(order.budget)}` : null,
    isCustom && order.otherItemsNote ? `Other items requested: ${order.otherItemsNote}` : null,
    isCustom ? '' : null,
    'ITEMS',
    ...(items.length
      ? items.map((i) => `- ${isCustom && i.itemType ? i.itemType + ': ' : ''}${i.name} x${i.quantity} — ${money(i.price * i.quantity)}`)
      : ['- (none selected)']),
    '',
    `TOTAL: ${money(order.totalAmount)}`,
    order.giftMessage ? `Gift message: ${order.giftMessage}` : null,
    order.specialInstructions ? `Notes: ${order.specialInstructions}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n');

  return {
    subject: `New ${isCustom ? 'custom' : 'ready-made'} order ${order.orderNumber} — ${money(order.totalAmount)}`,
    html,
    text,
  };
};
