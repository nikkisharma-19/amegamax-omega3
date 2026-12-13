import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Returns which Supabase environment variables are missing, if any.
 */
export const getMissingSupabaseEnvVars = () => {
  const missing = [];
  if (!supabaseUrl) missing.push('VITE_SUPABASE_URL');
  if (!supabaseAnonKey) missing.push('VITE_SUPABASE_ANON_KEY');
  return missing;
};

/**
 * Persists an initiated order to Supabase if credentials are configured.
 * Fails silently so the customer flow is never interrupted.
 */
export const saveOrderToSupabase = async (orderRecord) => {
  if (!supabase) {
    return { saved: false, reason: 'Supabase credentials not configured' };
  }

  try {
    const orderPayload = {
      order_number: orderRecord.orderId,
      customer_name: orderRecord.customer?.name || null,
      customer_phone: orderRecord.customer?.phone || null,
      customer_email: orderRecord.customer?.email || null,
      shipping_address: orderRecord.customer?.address || null,
      city: orderRecord.customer?.city || null,
      state: orderRecord.customer?.state || null,
      pincode: orderRecord.customer?.pincode || null,
      items: (orderRecord.items || []).map((item) => ({
        productId: item.product?.id || 'amega-max-omega-3',
        productName: item.product?.name || 'Amega Max Omega-3 Super Strength',
        variantId: item.variant?.id || '',
        variantSize: item.variant?.size || '',
        quantity: item.quantity || 1,
        unitPrice: Number(item.variant?.price || 0),
        lineTotal: Number((item.variant?.price || 0) * (item.quantity || 1))
      })),
      subtotal: Number(orderRecord.subtotal || 0),
      discount_amount: Number(orderRecord.discount || 0),
      shipping_fee: Number(orderRecord.shippingFee || 0),
      grand_total: Number(orderRecord.grandTotal || 0),
      coupon_code: orderRecord.couponCode || null,
      order_channel: orderRecord.orderChannel || 'whatsapp',
      payment_status: orderRecord.paymentStatus || 'WHATSAPP_PENDING',
      order_status: orderRecord.orderStatus || 'Order Initiated via WhatsApp',
      whatsapp_message: orderRecord.whatsappMessage || null
    };

    const { error } = await supabase.from('orders').insert(orderPayload);
    if (error) {
      return { saved: false, reason: error.message };
    }

    return { saved: true };
  } catch (err) {
    return { saved: false, reason: err?.message || 'Unknown Supabase error' };
  }
};

/**
 * Looks up an order in Supabase via the public.track_order RPC function.
 */
export const trackOrderFromSupabase = async (query) => {
  if (!supabase || !query?.trim()) return null;

  try {
    const { data, error } = await supabase.rpc('track_order', {
      p_query: query.trim()
    });

    if (error || !data || data.length === 0) return null;

    const row = data[0];
    return {
      orderId: row.order_number,
      orderStatus: row.order_status,
      orderChannel: row.order_channel,
      paymentStatus: row.payment_status,
      grandTotal: Number(row.grand_total),
      items: row.items || [],
      createdAt: row.created_at,
      customer: {
        city: row.city,
        pincode: row.pincode
      }
    };
  } catch {
    return null;
  }
};
