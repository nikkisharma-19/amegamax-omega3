/**
 * Amega Max - Ordering & Support Configuration
 *
 * Online payment gateway integration is temporarily replaced by direct WhatsApp ordering
 * until merchant gateway credentials are provided.
 */
import { WHATSAPP_BUSINESS_NUMBER } from './whatsapp';

export const ORDER_CONFIG = {
  mode: 'whatsapp',
  merchantName: 'Amega Max',
  description: 'Amega Max Omega-3 Super Strength',
  currency: 'INR',
  themeColor: '#7A0000',
  logo: '/logo.png',
  whatsappNumber: WHATSAPP_BUSINESS_NUMBER,
  supportPhone: '+91 94133 04333',
  supportEmail: 'orders@amegamax.in'
};
