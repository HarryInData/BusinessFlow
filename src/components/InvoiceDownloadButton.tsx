'use client';

import React from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { InvoicePDF } from './InvoicePDF';
import { Download } from 'lucide-react';
import type { Invoice, BusinessProfile, Customer } from '@/types';

interface Props {
  invoice: Invoice;
  profile: BusinessProfile;
  customer?: Customer;
}

export default function InvoiceDownloadButton({ invoice, profile, customer }: Props) {
  return (
    <PDFDownloadLink
      document={<InvoicePDF invoice={invoice} profile={profile} customer={customer} />}
      fileName={`${invoice.invoiceNumber}.pdf`}
    >
      {({ loading }) => (
        <button className="btn btn-secondary" disabled={loading} type="button">
          <Download size={16} />
          {loading ? 'Loading PDF...' : 'Download PDF'}
        </button>
      )}
    </PDFDownloadLink>
  );
}
