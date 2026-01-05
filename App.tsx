
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CustomerManagement from './components/CustomerManagement';
import ServiceManagement from './components/ServiceManagement';
import InvoiceCreation from './components/InvoiceCreation';
import InvoiceDashboard from './components/InvoiceDashboard';
import InvoicePreview from './components/InvoicePreview';
import SettingsManagement from './components/SettingsManagement';
import { Customer, Service, Invoice, AppState, Settings } from './types';

const INITIAL_STATE: AppState = {
  customers: [
    { id: 'c1', name: 'شركة السلام للتجارة', phone: '0123456789', openingBalance: 500, openingBalanceNotes: 'رصيد سابق 2023' },
    { id: 'c2', name: 'مركز الأمل الطبي', phone: '0101122334', openingBalance: 0, openingBalanceNotes: '' },
  ],
  services: [
    { id: 's1', name: 'طباعة ليزر A4 أسود', defaultPrice: 2 },
    { id: 's2', name: 'طباعة ليزر A4 ألوان', defaultPrice: 10 },
    { id: 's3', name: 'بانر متر مربع', defaultPrice: 120 },
    { id: 's4', name: 'كارت شخصي 100 حبة', defaultPrice: 80 },
  ],
  invoices: [],
  settings: {
    orgName: 'مركز الطباعة الرقمي',
    taxId: '123-456-789',
    phone: '01000000000',
    taxPercent: 15,
    address: 'القاهرة، شارع التحرير، مدينة نصر',
    footerNote: 'شكراً لتعاملكم معنا. الفاتورة تعتبر سند قبض رسمي.',
    invoiceTitle: 'فاتورة مبيعات',
    primaryColor: '#004de6',
    uiColor: '#312e81', // Default Indigo 900
    showLogo: true,
    showTaxTable: false,
    showDiscountField: true,
    showCustomerPhone: true,
    logoWidth: 150
  }
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [appState, setAppState] = useState<AppState>(() => {
    const saved = localStorage.getItem('printing_accounting_db');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.settings || !parsed.settings.invoiceTitle) {
        parsed.settings = { ...INITIAL_STATE.settings, ...parsed.settings };
      }
      // Ensure new fields exist
      if (parsed.settings) {
        if (parsed.settings.logoWidth === undefined) parsed.settings.logoWidth = 150;
        if (parsed.settings.uiColor === undefined) parsed.settings.uiColor = INITIAL_STATE.settings.uiColor;
      }
      return parsed;
    }
    return INITIAL_STATE;
  });
  
  const [editingInvoice, setEditingInvoice] = useState<Invoice | undefined>(undefined);
  const [previewingInvoice, setPreviewingInvoice] = useState<Invoice | undefined>(undefined);

  useEffect(() => {
    localStorage.setItem('printing_accounting_db', JSON.stringify(appState));
  }, [appState]);

  const generateNextInvoiceId = () => {
    const currentYear = new Date().getFullYear().toString();
    const yearInvoices = appState.invoices.filter(inv => inv.id.startsWith(currentYear));
    
    let nextNum = 1;
    if (yearInvoices.length > 0) {
      const nums = yearInvoices.map(inv => {
        const parts = inv.id.split('/');
        return parts.length > 1 ? parseInt(parts[1], 10) : 0;
      });
      nextNum = Math.max(...nums) + 1;
    }
    
    return `${currentYear}/${nextNum.toString().padStart(4, '0')}`;
  };

  const handleUpdateSettings = (settings: Settings) => {
    setAppState(prev => ({ ...prev, settings }));
  };

  const handleAddCustomer = (customer: Customer) => {
    setAppState(prev => ({ ...prev, customers: [...prev.customers, customer] }));
  };

  const handleDeleteCustomer = (id: string) => {
    if (confirm('هل أنت متأكد من حذف العميل؟ سيتم فقدان بياناته المرتبطة.')) {
      setAppState(prev => ({ ...prev, customers: prev.customers.filter(c => c.id !== id) }));
    }
  };

  const handleAddService = (service: Service) => {
    setAppState(prev => ({ ...prev, services: [...prev.services, service] }));
  };

  const handleDeleteService = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه الخدمة؟')) {
      setAppState(prev => ({ ...prev, services: prev.services.filter(s => s.id !== id) }));
    }
  };

  const handleSaveInvoice = (invoice: Invoice) => {
    setAppState(prev => {
      const exists = prev.invoices.find(inv => inv.id === invoice.id);
      let newInvoices;
      if (exists) {
        newInvoices = prev.invoices.map(inv => inv.id === invoice.id ? invoice : inv);
      } else {
        newInvoices = [...prev.invoices, invoice];
      }
      return { ...prev, invoices: newInvoices };
    });
    setEditingInvoice(undefined);
    setActiveTab('invoices');
  };

  const handleEditInvoice = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setActiveTab('new-invoice');
  };

  const handlePrintInvoice = (invoice: Invoice) => {
    setPreviewingInvoice(invoice);
    setTimeout(() => window.print(), 300);
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} settings={appState.settings}>
      {activeTab === 'dashboard' && (
        <Dashboard 
          customers={appState.customers} 
          invoices={appState.invoices} 
          onNavigate={setActiveTab}
        />
      )}
      
      {activeTab === 'customers' && (
        <CustomerManagement 
          customers={appState.customers} 
          invoices={appState.invoices} 
          onAddCustomer={handleAddCustomer}
          onDeleteCustomer={handleDeleteCustomer}
        />
      )}

      {activeTab === 'services' && (
        <ServiceManagement 
          services={appState.services} 
          onAddService={handleAddService}
          onDeleteService={handleDeleteService}
        />
      )}

      {activeTab === 'new-invoice' && (
        <InvoiceCreation 
          key={editingInvoice?.id || 'new-invoice-key'}
          customers={appState.customers} 
          services={appState.services} 
          settings={appState.settings}
          onSaveInvoice={handleSaveInvoice}
          onAddCustomer={handleAddCustomer}
          editingInvoice={editingInvoice}
          nextId={generateNextInvoiceId()}
        />
      )}

      {activeTab === 'invoices' && (
        <InvoiceDashboard 
          invoices={appState.invoices} 
          customers={appState.customers}
          onEdit={handleEditInvoice}
          onPreview={setPreviewingInvoice}
          onPrint={handlePrintInvoice}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsManagement 
          settings={appState.settings} 
          onUpdateSettings={handleUpdateSettings} 
        />
      )}

      {previewingInvoice && (
        <InvoicePreview 
          invoice={previewingInvoice} 
          settings={appState.settings}
          onClose={() => setPreviewingInvoice(undefined)} 
        />
      )}
    </Layout>
  );
};

export default App;
