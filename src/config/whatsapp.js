import { saveOrderToSupabase } from './supabase';

// Business WhatsApp number already configured across Amega Max
export const WHATSAPP_BUSINESS_NUMBER = '919413304333';

/**
 * Builds the official https://wa.me URL with URL-encoded prefilled message.
 * Works across desktop (WhatsApp Web/App) and mobile (iOS/Android WhatsApp).
 */
export const buildWhatsAppUrl = (message) => {
  return `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
};

/**
 * Formats a direct WhatsApp order message for a single product/variant purchase.
 */
export const buildSingleProductOrderMessage = ({
  productName,
  variantSize,
  quantity = 1,
  unitPrice,
  shippingFee = 0,
  totalAmount
}) => {
  const formattedUnitPrice = Number(unitPrice).toFixed(2);
  const formattedShipping = Number(shippingFee) === 0 ? 'FREE' : `₹${Number(shippingFee).toFixed(2)}`;
  const formattedTotal = Number(totalAmount).toFixed(2);

  return [
    'Hello Amega Max, I would like to place an order:',
    '',
    `Product: ${productName}`,
    `Quantity: ${quantity} x ${variantSize}`,
    `Price: ₹${formattedUnitPrice}`,
    `Shipping: ${formattedShipping}`,
    `Total Amount: ₹${formattedTotal}`
  ].join('\n');
};

/**
 * Formats a WhatsApp order message for all items currently in the cart.
 */
export const buildCartOrderMessage = ({
  items = [],
  subtotal = 0,
  couponCode = null,
  couponDiscount = 0,
  shippingFee = 0,
  grandTotal = 0,
  customer = null
}) => {
  const itemLines = items.map((item, index) => {
    const qty = item.quantity || 1;
    const price = Number(item.variant?.price || 0);
    const lineTotal = (price * qty).toFixed(2);
    return `${index + 1}. ${item.product?.name || 'Amega Max Omega-3'} (${item.variant?.size || ''}) | Qty: ${qty} | Price: ₹${price.toFixed(2)} | Subtotal: ₹${lineTotal}`;
  });

  const lines = [
    'Hello Amega Max, I would like to place an order:',
    '',
    ...itemLines,
    '',
    `Subtotal: ₹${Number(subtotal).toFixed(2)}`
  ];

  if (couponDiscount > 0 && couponCode) {
    lines.push(`Coupon (${couponCode}): -₹${Number(couponDiscount).toFixed(2)}`);
  }

  lines.push(`Shipping: ${Number(shippingFee) === 0 ? 'FREE' : `₹${Number(shippingFee).toFixed(2)}`}`);
  lines.push(`Total Amount: ₹${Number(grandTotal).toFixed(2)}`);

  if (customer && (customer.name || customer.phone || customer.address)) {
    lines.push('');
    if (customer.name) lines.push(`Name: ${customer.name}`);
    if (customer.phone) lines.push(`Phone: ${customer.phone}`);
    if (customer.address) {
      lines.push(`Address: ${customer.address}, ${customer.city || ''} - ${customer.pincode || ''}`);
    }
  }

  return lines.join('\n');
};

/**
 * Silently logs the WhatsApp order locally and in Supabase (non-blocking).
 */
export const recordWhatsAppOrder = (orderRecord) => {
  try {
    const storedOrders = JSON.parse(localStorage.getItem('amegamax_orders') || '[]');
    storedOrders.unshift(orderRecord);
    localStorage.setItem('amegamax_orders', JSON.stringify(storedOrders));
  } catch {
    // Ignore storage quota errors
  }

  // Fire-and-forget Supabase persistence so redirect is never delayed or blocked
  void saveOrderToSupabase(orderRecord);
};

/**
 * Immediately redirects to the business WhatsApp chat.
 * Must be called synchronously inside a user click handler so mobile & desktop
 * browsers do not block the navigation.
 */
export const redirectToWhatsAppOrder = ({
  product,
  variant,
  quantity = 1,
  user = null
}) => {
  const unitPrice = Number(variant.price);
  const shippingFee = Number(variant.shippingFee || 0);
  const totalAmount = Number(
    variant.finalTotal !== undefined
      ? variant.finalTotal * quantity - (quantity > 1 && shippingFee > 0 ? shippingFee * (quantity - 1) : 0)
      : unitPrice * quantity + shippingFee
  );

  const message = buildSingleProductOrderMessage({
    productName: product.name,
    variantSize: variant.size,
    quantity,
    unitPrice,
    shippingFee,
    totalAmount
  });

  const orderId = 'AMX-' + Math.floor(100000 + Math.random() * 900000);
  recordWhatsAppOrder({
    orderId,
    date: new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }),
    customer: {
      name: user?.name || '',
      phone: user?.contact || '',
      city: '',
      pincode: ''
    },
    items: [{ product, variant, quantity }],
    subtotal: unitPrice * quantity,
    discount: Math.max(0, (Number(variant.originalPrice || unitPrice) - unitPrice) * quantity),
    shippingFee,
    grandTotal: totalAmount,
    orderChannel: 'whatsapp',
    paymentMethod: 'WHATSAPP',
    paymentStatus: 'WHATSAPP_PENDING',
    orderStatus: 'Order Initiated via WhatsApp',
    whatsappMessage: message
  });

  const url = buildWhatsAppUrl(message);
  const opened = window.open(url, '_blank');
  if (opened) {
    opened.opener = null;
  } else {
    window.location.href = url;
  }
};

/**
 * Immediately opens WhatsApp for the entire cart.
 */
export const redirectCartToWhatsApp = ({
  items,
  subtotal,
  mrpSavings = 0,
  appliedCoupon = null,
  couponDiscount = 0,
  shippingFee = 0,
  grandTotal,
  customer = null
}) => {
  const message = buildCartOrderMessage({
    items,
    subtotal,
    couponCode: appliedCoupon?.code || null,
    couponDiscount,
    shippingFee,
    grandTotal,
    customer
  });

  const orderId = 'AMX-' + Math.floor(100000 + Math.random() * 900000);
  recordWhatsAppOrder({
    orderId,
    date: new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }),
    customer: customer || {},
    items: [...items],
    subtotal,
    discount: mrpSavings + couponDiscount,
    shippingFee,
    grandTotal,
    couponCode: appliedCoupon?.code || null,
    orderChannel: 'whatsapp',
    paymentMethod: 'WHATSAPP',
    paymentStatus: 'WHATSAPP_PENDING',
    orderStatus: 'Order Initiated via WhatsApp',
    whatsappMessage: message
  });

  const url = buildWhatsAppUrl(message);
  const opened = window.open(url, '_blank');
  if (opened) {
    opened.opener = null;
  } else {
    window.location.href = url;
  }
};
