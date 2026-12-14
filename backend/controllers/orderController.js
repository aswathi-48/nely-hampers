import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { buildOrderMessage, buildWhatsAppUrl } from '../utils/orderMessage.js';
import { notifyOrderByEmail } from '../utils/mailer.js';
import { notifyOrderByWhatsApp } from '../utils/whatsapp.js';

// @desc    Create new order (customers only; prices are always taken from the database)
// @route   POST /api/orders
// @access  Private/Customer
export const createOrder = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Please log in as a customer to place an order' });
    }

    const {
      orderType, items, budget, occasion, otherItemsNote, contactPreference,
      deliveryDate, recipientName, customerPhone, deliveryAddress,
      giftMessage, specialInstructions,
    } = req.body;

    if (!['Ready-Made', 'Custom'].includes(orderType)) {
      return res.status(400).json({ message: 'Invalid order type' });
    }
    if (!deliveryDate || !recipientName || !customerPhone || !deliveryAddress) {
      return res.status(400).json({ message: 'Please fill in all delivery details' });
    }
    if (new Date(deliveryDate) < new Date(new Date().toDateString())) {
      return res.status(400).json({ message: 'Delivery date cannot be in the past' });
    }

    const requested = Array.isArray(items) ? items : [];
    if (orderType === 'Ready-Made' && requested.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }
    if (orderType === 'Custom' && requested.length === 0 && !(otherItemsNote || '').trim()) {
      return res.status(400).json({ message: 'Select at least one item or describe what you want in the notes' });
    }

    const ids = requested.map((i) => i.product);
    const found = await Product.find({ _id: { $in: ids }, isAvailable: true });
    const byId = new Map(found.map((p) => [String(p._id), p]));

    const lines = [];
    for (const it of requested) {
      const product = byId.get(String(it.product));
      if (!product) return res.status(400).json({ message: 'One of the selected products is unavailable' });
      const quantity = Math.min(Math.max(parseInt(it.quantity) || 1, 1), 50);
      lines.push({ product: product._id, name: product.name, price: product.price, quantity, itemType: product.productType });
    }

    const totalAmount = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const orderNumber = 'NH-' + Date.now();

    const order = new Order({
      orderNumber,
      customer: req.user._id,
      orderType,
      products: orderType === 'Ready-Made' ? lines.map(({ itemType, ...l }) => l) : [],
      customItems: orderType === 'Custom' ? lines : [],
      budget: budget ? Number(budget) : undefined,
      occasion,
      otherItemsNote,
      contactPreference,
      totalAmount,
      deliveryDate,
      recipientName,
      customerPhone,
      deliveryAddress,
      giftMessage,
      specialInstructions,
    });

    const createdOrder = await order.save();
    const message = buildOrderMessage(createdOrder, req.user);
    // Email the owner in the background; a mail failure never affects the customer's order
    notifyOrderByEmail(createdOrder, req.user);
    // Waited for, so the customer is only asked to send it themselves if this did not go through
    const whatsapp = await notifyOrderByWhatsApp(createdOrder, req.user);
    res.status(201).json({
      ...createdOrder.toObject(),
      whatsappSent: whatsapp.sent,
      whatsappMessage: message,
      whatsappUrl: buildWhatsAppUrl(message),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in customer's orders
// @route   GET /api/orders/my
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 }).populate('customer', 'id name email phone');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private (Admin or Owner)
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('products.product')
      .populate('customItems.product');

    if (!order) return res.status(404).json({ message: 'Order not found' });
    const isOwner = order.customer && String(order.customer._id) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      const allowed = Order.schema.path('status').enumValues;
      if (req.body.status && !allowed.includes(req.body.status)) {
        return res.status(400).json({ message: `Invalid status. Allowed: ${allowed.join(', ')}` });
      }
      order.status = req.body.status || order.status;
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


