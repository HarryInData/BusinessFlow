// ============================================================
// BusinessFlow — Type Definitions
// ============================================================

// ---------- Enums ----------

export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  INTERESTED = 'interested',
  FOLLOW_UP = 'follow_up',
  QUOTATION_REQUIRED = 'quotation_required',
  CONVERTED = 'converted',
  LOST = 'lost',
}

export enum LeadSource {
  WEBSITE = 'website',
  REFERRAL = 'referral',
  SOCIAL_MEDIA = 'social_media',
  COLD_CALL = 'cold_call',
  WALK_IN = 'walk_in',
  ADVERTISEMENT = 'advertisement',
  OTHER = 'other',
}

export enum QuotationStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export enum PaymentType {
  CASH = 'cash',
  BANK_TRANSFER = 'bank_transfer',
  UPI = 'upi',
  CHEQUE = 'cheque',
  CREDIT_CARD = 'credit_card',
  OTHER = 'other',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum TaskCategory {
  CALL_CUSTOMER = 'call_customer',
  SEND_QUOTE = 'send_quote',
  PAYMENT_REMINDER = 'payment_reminder',
  SITE_VISIT = 'site_visit',
  FOLLOW_UP = 'follow_up',
  OTHER = 'other',
}

// ---------- Data Models ----------

export interface Lead {
  id: string;
  name: string;
  email?: string;
  phone: string;
  businessName?: string;
  serviceRequired: string;
  source: LeadSource;
  expectedValue: number;
  notes: string;
  status: LeadStatus;
  followUpDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone: string;
  businessName?: string;
  address?: string;
  gstin?: string;
  notes?: string;
  convertedFromLead?: string;
  totalRevenue: number;
  outstandingBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // percentage
  amount: number;  // computed: quantity * unitPrice
  taxAmount: number; // computed: amount * taxRate / 100
  total: number;   // computed: amount + taxAmount
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  customerId: string;
  customerName: string;
  items: LineItem[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  status: QuotationStatus;
  validUntil?: string;
  termsAndConditions?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  quotationId?: string;
  items: LineItem[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  amountPaid: number;
  amountDue: number;
  status: InvoiceStatus;
  dueDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentType: PaymentType;
  reference?: string;
  notes?: string;
  paymentDate: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
  completedAt?: string;
  linkedEntityType?: 'lead' | 'customer' | 'quotation' | 'invoice';
  linkedEntityId?: string;
  linkedEntityName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessProfile {
  businessName: string;
  logoUrl?: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  gstin?: string;
  pan?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankBranch?: string;
  upiId?: string;
  defaultTerms?: string;
  quotationPrefix: string;
  invoicePrefix: string;
  nextQuotationNumber: number;
  nextInvoiceNumber: number;
  currency: string;
  currencySymbol: string;
}

export interface DashboardMetrics {
  totalLeads: number;
  activeCustomers: number;
  quotationsSent: number;
  invoicesGenerated: number;
  revenueCollected: number;
  pendingPayments: number;
  overduePayments: number;
  revenueByMonth: { month: string; revenue: number }[];
  leadsByStatus: { status: string; count: number }[];
  paymentsByStatus: { status: string; value: number }[];
  collectionByMonth: { month: string; collected: number; pending: number }[];
  recentActivities: Activity[];
}

export interface Activity {
  id: string;
  type: 'lead' | 'customer' | 'quotation' | 'invoice' | 'payment' | 'task';
  action: string;
  entityName: string;
  timestamp: string;
}

// ---------- Form Types ----------

export type LeadFormData = Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>;
export type CustomerFormData = Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalRevenue' | 'outstandingBalance'>;
export type QuotationFormData = Omit<Quotation, 'id' | 'createdAt' | 'updatedAt'>;
export type InvoiceFormData = Omit<Invoice, 'id' | 'createdAt' | 'updatedAt' | 'amountPaid' | 'amountDue'>;
export type PaymentFormData = Omit<Payment, 'id' | 'createdAt'>;
export type TaskFormData = Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>;

