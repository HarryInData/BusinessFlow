/**
 * WhatsApp sharing utility using wa.me deep links.
 * No API required — opens WhatsApp with a pre-filled message.
 */

export function formatPhoneForWhatsApp(phone: string): string {
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, '');
  // Add India country code if not present and starts with typical Indian numbers
  if (cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  return cleaned;
}

export function shareOnWhatsApp(phone: string, message: string): void {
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
