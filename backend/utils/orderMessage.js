// Builds the WhatsApp text (and click-to-chat link) the shop owner receives for an order.
export const buildOrderMessage = (order, customer) => {
  const lines = [];
  lines.push(`*New Order ${order.orderNumber}* (${order.orderType} Hamper)`);
  lines.push('');
  lines.push('*Customer*');
  lines.push(`Name: ${customer?.name || 'N/A'}`);
  if (customer?.email) lines.push(`Email: ${customer.email}`);
  lines.push(`Phone: ${order.customerPhone}`);
  lines.push(`Preferred contact: ${order.contactPreference || 'WhatsApp'}`);
  lines.push('');
  lines.push('*Delivery*');
  lines.push(`Recipient: ${order.recipientName}`);
  lines.push(`Address: ${order.deliveryAddress}`);
  lines.push(`Date: ${new Date(order.deliveryDate).toLocaleDateString('en-IN')}`);
  lines.push('');

  if (order.orderType === 'Custom') {
    lines.push('*Custom Hamper*');
    if (order.occasion) lines.push(`Occasion: ${order.occasion}`);
    if (order.budget) lines.push(`Budget: ₹${order.budget}`);
    lines.push('Items:');
    if (order.customItems.length === 0) lines.push('- (none selected)');
    order.customItems.forEach((i) =>
      lines.push(`- ${i.itemType ? i.itemType + ': ' : ''}${i.name} x${i.quantity} (₹${i.price})`)
    );
    if (order.otherItemsNote) lines.push(`Other items requested: ${order.otherItemsNote}`);
  } else {
    lines.push('*Products*');
    order.products.forEach((i) => lines.push(`- ${i.name} x${i.quantity} (₹${i.price} each)`));
  }

  lines.push('');
  lines.push(`*Total: ₹${order.totalAmount}*`);
  if (order.giftMessage) lines.push(`Gift message: ${order.giftMessage}`);
  if (order.specialInstructions) lines.push(`Notes: ${order.specialInstructions}`);
  return lines.join('\n');
};

export const buildWhatsAppUrl = (message) => {
  const number = (process.env.WHATSAPP_NUMBER || '').replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};
