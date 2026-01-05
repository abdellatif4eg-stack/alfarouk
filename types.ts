
export type PaymentStatus = 'CASH' | 'CREDIT' | 'PARTIAL';

export interface Settings {
  orgName: string;
  taxId: string;
  phone: string;
  taxPercent: number;
  address: string;
  footerNote: string;
  logoUrl?: string;
  logoWidth: number;
  // UI and Print Customization
  uiColor: string; // New field for UI Theme Color
  invoiceTitle: string;
  primaryColor: string;
  showLogo: boolean;
  showTaxTable: boolean;
  showDiscountField: boolean;
  showCustomerPhone: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  openingBalance: number; // Positive = Debit (Client owes us), Negative = Credit (We owe client)
  openingBalanceNotes: string;
}

export interface Service {
  id: string;
  name: string;
  defaultPrice: number;
}

export interface InvoiceItem {
  id: string;
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  notes: string;
}

export interface Invoice {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: PaymentStatus;
  notes?: string;
}

export interface AppState {
  customers: Customer[];
  services: Service[];
  invoices: Invoice[];
  settings: Settings;
}
