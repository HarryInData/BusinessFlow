/**
 * WhatsApp sharing utility using wa.me deep links.
 * No API required — opens WhatsApp with a pre-filled message.
 */

/**
 * Normalize an Indian mobile number to the international digits-only format
 * required by wa.me. Accepts ten-digit national numbers or +91-prefixed input.
 */
export function formatPhoneForWhatsApp(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');

  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return `91${cleaned}`;
  }

  if (/^91[6-9]\d{9}$/.test(cleaned)) {
    return cleaned;
  }

  throw new Error('Enter a valid 10-digit Indian mobile number, optionally prefixed with +91.');
}

export function shareOnWhatsApp(phone: string, message: string): void {
  if (!message.trim()) {
    throw new Error('WhatsApp message cannot be empty.');
  }

  const formattedPhone = formatPhoneForWhatsApp(phone);
  const encodedMessage = encodeURIComponent(message);
  const url = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function generateQuotationMessage(
  customerName: string,
  quotationNumber: string,
  total: number,
  currency: string = '₹'
): string {
  return `Dear ${customerName},\n\nPlease find your quotation ${quotationNumber} for a total of ${currency}${total.toLocaleString('en-IN')}.\n\nLooking forward to your confirmation.\n\nBest regards`;
}

export function generateInvoiceMessage(
  customerName: string,
  invoiceNumber: string,
  total: number,
  dueDate: string,
  currency: string = '₹'
): string {
  return `Dear ${customerName},\n\nYour invoice ${invoiceNumber} for ${currency}${total.toLocaleString('en-IN')} has been generated.\n\nDue date: ${dueDate}\n\nPlease process the payment at your earliest convenience.\n\nThank you`;
}

export function generatePaymentReminderMessage(
  customerName: string,
  invoiceNumber: string,
  amountDue: number,
  dueDate: string,
  currency: string = '₹'
): string {
  return `Dear ${customerName},\n\nThis is a friendly reminder regarding the pending payment of ${currency}${amountDue.toLocaleString('en-IN')} for invoice ${invoiceNumber}.\n\nDue date: ${dueDate}\n\nKindly process the payment at your earliest convenience.\n\nThank you`;
}
