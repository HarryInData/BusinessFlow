'use client';

import React from 'react';
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
} from '@react-pdf/renderer';
import type { Invoice, BusinessProfile, Customer } from '@/types';

// Standard Indian State Codes dictionary
const STATE_CODES: Record<string, string> = {
  '01': 'Jammu & Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '26': 'Dadra & Nagar Haveli and Daman & Diu',
  '27': 'Maharashtra',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman & Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
  '38': 'Ladakh'
};

function formatGSTState(gstin?: string): string {
  if (!gstin || gstin.length < 2) return '-';
  const code = gstin.slice(0, 2);
  const name = STATE_CODES[code] || 'N/A';
  return `${name} ( ${code} )`;
}

// Standard Indian Currency Number to Words converter
function numberToWords(num: number): string {
  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function numToWordsPart(n: number): string {
    if (n < 20) return a[n];
    const digit = n % 10;
    return b[Math.floor(n / 10)] + (digit ? ' ' + a[digit] : '');
  }

  function convert(n: number): string {
    if (n === 0) return 'Zero';
    let str = '';
    if (Math.floor(n / 10000000) > 0) {
      str += convert(Math.floor(n / 10000000)) + ' Crore ';
      n %= 10000000;
    }
    if (Math.floor(n / 100000) > 0) {
      str += numToWordsPart(Math.floor(n / 100000)) + ' Lakh ';
      n %= 100000;
    }
    if (Math.floor(n / 1000) > 0) {
      str += numToWordsPart(Math.floor(n / 1000)) + ' Thousand ';
      n %= 1000;
    }
    if (Math.floor(n / 100) > 0) {
      str += numToWordsPart(Math.floor(n / 100)) + ' Hundred ';
      n %= 100;
    }
    if (n > 0) {
      if (str !== '') str += 'and ';
      str += numToWordsPart(n);
    }
    return str.trim();
  }

  const amt = Math.round(num * 100) / 100;
  const rupees = Math.floor(amt);
  const paisa = Math.round((amt - rupees) * 100);

  let result = convert(rupees) + ' Rupees';
  if (paisa > 0) {
    result += ' and ' + numToWordsPart(paisa) + ' Paisa';
  }
  return (result + ' ONLY').toUpperCase();
}

// StyleSheet matching the layout from the VSDM reference sheet
const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 8,
    padding: 15,
    backgroundColor: '#FFFFFF',
  },
  outerBorder: {
    border: '1px solid #000000',
    flexDirection: 'column',
    height: '100%',
  },
  headerSection: {
    padding: 8,
    borderBottom: '1px solid #000000',
  },
  logoPlaceholderBox: {
    width: 40,
    height: 40,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderRadius: 2,
  },
  logoPlaceholderText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  logoImage: {
    width: 40,
    height: 40,
    marginRight: 10,
    objectFit: 'contain',
  },
  companyLeft: {
    flexDirection: 'column',
  },
  companyName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 2,
  },
  companyText: {
    fontSize: 7.5,
    color: '#333333',
    lineHeight: 1.25,
  },
  taxTitleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #000000',
  },
  taxBarText: {
    fontSize: 7.5,
    fontWeight: 'bold',
  },
  taxTitleMain: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#005FA3', // Professional tax invoice blue
  },
  detailsGrid: {
    flexDirection: 'row',
    borderBottom: '1px solid #000000',
    minHeight: 110,
  },
  customerCol: {
    width: '35%',
    padding: 5,
    borderRight: '1px solid #000000',
  },
  consigneeCol: {
    width: '35%',
    padding: 5,
    borderRight: '1px solid #000000',
  },
  invoiceCol: {
    width: '30%',
    padding: 5,
  },
  colTitle: {
    fontSize: 7.5,
    fontWeight: 'bold',
    textDecoration: 'underline',
    marginBottom: 4,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  detailLabel: {
    width: '35%',
    fontSize: 7.5,
    fontWeight: 'bold',
    color: '#333333',
  },
  detailVal: {
    width: '65%',
    fontSize: 7.5,
    color: '#000000',
  },
  itemsTable: {
    flexDirection: 'column',
    flexGrow: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderBottom: '1px solid #000000',
    height: 24,
  },
  tableHeaderCell: {
    fontSize: 7,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerCellVerticalCenter: {
    justifyContent: 'center',
    height: '100%',
    borderRight: '1px solid #000000',
  },
  colCgstGroup: {
    flexDirection: 'column',
    width: '12%',
    height: '100%',
    borderRight: '1px solid #000000',
  },
  colSgstGroup: {
    flexDirection: 'column',
    width: '12%',
    height: '100%',
    borderRight: '1px solid #000000',
  },
  colIgstGroup: {
    flexDirection: 'column',
    width: '24%',
    height: '100%',
    borderRight: '1px solid #000000',
  },
  groupHeaderTitle: {
    height: '50%',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottom: '1px solid #000000',
  },
  groupHeaderRow: {
    flexDirection: 'row',
    height: '50%',
  },
  colCgstRate: {
    width: '33.33%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRight: '1px solid #000000',
  },
  colCgstAmt: {
    width: '66.67%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colSgstRate: {
    width: '33.33%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRight: '1px solid #000000',
  },
  colSgstAmt: {
    width: '66.67%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colIgstRate: {
    width: '33.33%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRight: '1px solid #000000',
  },
  colIgstAmt: {
    width: '66.67%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #000000',
    height: 18,
    alignItems: 'center',
  },
  tableRowCell: {
    fontSize: 7.5,
  },
  colSr: { width: '5%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'center' },
  colDesc: { width: '25%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', paddingLeft: 4 },
  colHsn: { width: '8%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'center' },
  colQty: { width: '8%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'center' },
  colUnit: { width: '6%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'center' },
  colRate: { width: '9%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'flex-end', paddingRight: 4 },
  colTotal: { width: '11%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'flex-end', paddingRight: 4 },
  
  colCgstRateItem: { width: '4%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'center' },
  colCgstAmtItem: { width: '8%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'flex-end', paddingRight: 4 },
  colSgstRateItem: { width: '4%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'center' },
  colSgstAmtItem: { width: '8%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'flex-end', paddingRight: 4 },
  colIgstRateItem: { width: '8%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'center' },
  colIgstAmtItem: { width: '16%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'flex-end', paddingRight: 4 },
  
  colGrandTotal: { width: '12%', height: '100%', justifyContent: 'center', alignItems: 'flex-end', paddingRight: 4 },

  tableTotalsRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #000000',
    height: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },
  totalLabelContainer: {
    width: '38%',
    borderRight: '1px solid #000000',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  tableTotalsLabel: {
    fontSize: 7.5,
    fontWeight: 'bold',
  },
  tableTotalsVal: {
    fontSize: 7.5,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  colQtyTotal: { width: '8%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', paddingRight: 4 },
  colUnitTotal: { width: '6%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', alignItems: 'center' },
  colRateTotal: { width: '9%', borderRight: '1px solid #000000', height: '100%' },
  colTaxableTotal: { width: '11%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', paddingRight: 4 },
  
  colCgstRateTotal: { width: '4%', borderRight: '1px solid #000000', height: '100%' },
  colCgstAmtTotal: { width: '8%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', paddingRight: 4 },
  colSgstRateTotal: { width: '4%', borderRight: '1px solid #000000', height: '100%' },
  colSgstAmtTotal: { width: '8%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', paddingRight: 4 },
  colIgstRateTotal: { width: '8%', borderRight: '1px solid #000000', height: '100%' },
  colIgstAmtTotal: { width: '16%', borderRight: '1px solid #000000', height: '100%', justifyContent: 'center', paddingRight: 4 },
  
  colGrandTotalTotal: { width: '12%', height: '100%', justifyContent: 'center', paddingRight: 4 },

  footerContainer: {
    flexDirection: 'row',
    minHeight: 160,
  },
  footerLeftCol: {
    width: '60%',
    borderRight: '1px solid #000000',
  },
  footerRightCol: {
    width: '40%',
  },
  footerSubBox: {
    borderBottom: '1px solid #000000',
    padding: 4,
  },
  subBoxHeader: {
    fontSize: 7.5,
    fontWeight: 'bold',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderBottom: '1px solid #E0E0E0',
    marginBottom: 3,
  },
  wordsText: {
    fontSize: 7.5,
    fontWeight: 'bold',
    paddingHorizontal: 4,
  },
  bankAndQrContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  bankDetailsContainer: {
    width: '70%',
  },
  bankRow: {
    flexDirection: 'row',
    marginBottom: 1,
  },
  bankLabel: {
    width: '30%',
    fontSize: 7.5,
    fontWeight: 'bold',
  },
  bankValue: {
    width: '70%',
    fontSize: 7.5,
  },
  qrCodeContainer: {
    width: '28%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrImage: {
    width: 42,
    height: 42,
    marginBottom: 2,
  },
  qrText: {
    fontSize: 6.5,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  termsContent: {
    paddingHorizontal: 4,
  },
  termLine: {
    fontSize: 6.8,
    color: '#333333',
    lineHeight: 1.2,
  },
  pricingGridContainer: {
    borderBottom: '1px solid #000000',
    padding: 4,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  pricingLabel: {
    fontSize: 7.5,
    fontWeight: 'bold',
  },
  pricingValue: {
    fontSize: 7.5,
    textAlign: 'right',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTop: '1px solid #000000',
    borderBottom: '1px solid #000000',
    paddingVertical: 3,
    marginTop: 2,
  },
  grandTotalLabel: {
    fontSize: 8.5,
    fontWeight: 'bold',
  },
  grandTotalValue: {
    fontSize: 8.5,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  eoeText: {
    fontSize: 6.5,
    textAlign: 'right',
    marginTop: 1,
  },
  signatoryBlock: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexGrow: 1,
  },
  signatoryCertify: {
    fontSize: 6.8,
    textAlign: 'center',
    color: '#333333',
  },
  signatoryCompany: {
    fontSize: 7.5,
    fontWeight: 'bold',
    marginTop: 2,
  },
  signatureSpace: {
    height: 30,
  },
  signatoryTitle: {
    fontSize: 7.5,
    fontWeight: 'bold',
    borderTop: '1px solid #CCCCCC',
    width: '80%',
    textAlign: 'center',
    paddingTop: 1,
  },
});

interface InvoicePDFProps {
  invoice: Invoice;
  profile: BusinessProfile;
  customer?: Customer;
}

export function InvoicePDF({ invoice, profile, customer }: InvoicePDFProps) {
  // Determine place of supply and taxation rules
  const sellerStateCode = profile.gstin ? profile.gstin.slice(0, 2) : '09'; // Default to Uttar Pradesh
  const buyerStateCode = customer?.gstin ? customer.gstin.slice(0, 2) : sellerStateCode;
  
  const isInterState = sellerStateCode !== buyerStateCode;
  
  // Calculate round-off
  const totalCalculated = invoice.subtotal + invoice.taxTotal;
  const roundOff = invoice.grandTotal - totalCalculated;

  // Generate UPI QR URI
  const upiPayUri = profile.upiId
    ? `upi://pay?pa=${profile.upiId}&pn=${encodeURIComponent(profile.businessName || 'Business')}&am=${invoice.grandTotal.toFixed(2)}&cu=INR`
    : '';
  
  const qrUrl = upiPayUri
    ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(upiPayUri)}`
    : null;

  // Group line items default values
  const defaultHsn = '73269099';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.outerBorder}>
          {/* Company Header */}
          <View style={styles.headerSection}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {profile.logoUrl ? (
                <Image style={styles.logoImage} src={profile.logoUrl} />
              ) : (
                <View style={styles.logoPlaceholderBox}>
                  <Text style={styles.logoPlaceholderText}>
                    {profile.businessName ? profile.businessName.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase() : 'BO'}
                  </Text>
                </View>
              )}
              <View style={styles.companyLeft}>
                <Text style={styles.companyName}>{profile.businessName || 'YOUR BUSINESS NAME'}</Text>
                <Text style={styles.companyText}>{profile.address || 'Business Address line 1, City, State - PIN'}</Text>
                <Text style={styles.companyText}>Tel: {profile.phone} | Email: {profile.email} {profile.website ? `| Web: ${profile.website}` : ''}</Text>
              </View>
            </View>
          </View>

          {/* Tax Invoice Info Header */}
          <View style={styles.taxTitleBar}>
            <Text style={styles.taxBarText}>GSTIN : {profile.gstin || 'XXXXXXXXXXXXXXX'}</Text>
            <Text style={styles.taxTitleMain}>TAX INVOICE</Text>
            <Text style={styles.taxBarText}>ORIGINAL FOR RECIPIENT</Text>
          </View>

          {/* Details Grid */}
          <View style={styles.detailsGrid}>
            {/* Buyer Column */}
            <View style={styles.customerCol}>
              <Text style={styles.colTitle}>Details of Buyer | Billed to :</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Name</Text>
                <Text style={styles.detailVal}>{customer?.businessName || customer?.name || invoice.customerName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>B.Person</Text>
                <Text style={styles.detailVal}>{customer?.name || invoice.customerName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Address</Text>
                <Text style={styles.detailVal}>{customer?.address || 'N/A'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Phone</Text>
                <Text style={styles.detailVal}>{customer?.phone || 'N/A'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>GSTIN</Text>
                <Text style={styles.detailVal}>{customer?.gstin || 'Unregistered'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>PAN</Text>
                <Text style={styles.detailVal}>{customer?.gstin ? customer.gstin.slice(2, 12) : 'N/A'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>State</Text>
                <Text style={styles.detailVal}>{formatGSTState(customer?.gstin)}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Place of Supply</Text>
                <Text style={styles.detailVal}>{formatGSTState(customer?.gstin)}</Text>
              </View>
            </View>

            {/* Consignee Column */}
            <View style={styles.consigneeCol}>
              <Text style={styles.colTitle}>Details of Consignee | Shipped to :</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Name</Text>
                <Text style={styles.detailVal}>{customer?.businessName || customer?.name || invoice.customerName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>S.Person</Text>
                <Text style={styles.detailVal}>{customer?.name || invoice.customerName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Address</Text>
                <Text style={styles.detailVal}>{customer?.address || 'N/A'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Country</Text>
                <Text style={styles.detailVal}>India</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Phone</Text>
                <Text style={styles.detailVal}>{customer?.phone || 'N/A'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>GSTIN</Text>
                <Text style={styles.detailVal}>{customer?.gstin || 'Unregistered'}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>State</Text>
                <Text style={styles.detailVal}>{formatGSTState(customer?.gstin)}</Text>
              </View>
            </View>

            {/* Invoice Details Column */}
            <View style={styles.invoiceCol}>
              <Text style={styles.colTitle}>Invoice details</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Invoice No.</Text>
                <Text style={[styles.detailVal, { fontWeight: 'bold' }]}>{invoice.invoiceNumber}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Invoice Date</Text>
                <Text style={styles.detailVal}>{new Date(invoice.createdAt || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Due Date</Text>
                <Text style={styles.detailVal}>{new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Reverse Charge</Text>
                <Text style={styles.detailVal}>No</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Transport</Text>
                <Text style={styles.detailVal}>Hand Delivery</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Vehicle Number</Text>
                <Text style={styles.detailVal}>N/A</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Trans.Doc No</Text>
                <Text style={styles.detailVal}>N/A</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Trans.Doc Date</Text>
                <Text style={styles.detailVal}>N/A</Text>
              </View>
            </View>
          </View>

          {/* Items Table */}
          <View style={styles.itemsTable}>
            {/* Headers */}
            <View style={styles.tableHeader}>
              <View style={[styles.colSr, styles.headerCellVerticalCenter]}>
                <Text style={styles.tableHeaderCell}>Sr. No.</Text>
              </View>
              <View style={[styles.colDesc, styles.headerCellVerticalCenter]}>
                <Text style={styles.tableHeaderCell}>Name of Product / Service</Text>
              </View>
              <View style={[styles.colHsn, styles.headerCellVerticalCenter]}>
                <Text style={styles.tableHeaderCell}>HSN / SAC</Text>
              </View>
              <View style={[styles.colQty, styles.headerCellVerticalCenter]}>
                <Text style={styles.tableHeaderCell}>Qty</Text>
              </View>
              <View style={[styles.colUnit, styles.headerCellVerticalCenter]}>
                <Text style={styles.tableHeaderCell}>Unit</Text>
              </View>
              <View style={[styles.colRate, styles.headerCellVerticalCenter]}>
                <Text style={styles.tableHeaderCell}>Rate</Text>
              </View>
              <View style={[styles.colTotal, styles.headerCellVerticalCenter]}>
                <Text style={styles.tableHeaderCell}>Taxable Value</Text>
              </View>

              {!isInterState ? (
                <>
                  {/* CGST Grouped Header */}
                  <View style={styles.colCgstGroup}>
                    <View style={styles.groupHeaderTitle}><Text style={styles.tableHeaderCell}>CGST</Text></View>
                    <View style={styles.groupHeaderRow}>
                      <View style={styles.colCgstRate}><Text style={styles.tableHeaderCell}>%</Text></View>
                      <View style={styles.colCgstAmt}><Text style={styles.tableHeaderCell}>Amount</Text></View>
                    </View>
                  </View>
                  {/* SGST Grouped Header */}
                  <View style={styles.colSgstGroup}>
                    <View style={styles.groupHeaderTitle}><Text style={styles.tableHeaderCell}>SGST</Text></View>
                    <View style={styles.groupHeaderRow}>
                      <View style={styles.colSgstRate}><Text style={styles.tableHeaderCell}>%</Text></View>
                      <View style={styles.colSgstAmt}><Text style={styles.tableHeaderCell}>Amount</Text></View>
                    </View>
                  </View>
                </>
              ) : (
                /* IGST Grouped Header */
                <View style={styles.colIgstGroup}>
                  <View style={styles.groupHeaderTitle}><Text style={styles.tableHeaderCell}>IGST</Text></View>
                  <View style={styles.groupHeaderRow}>
                    <View style={styles.colIgstRate}><Text style={styles.tableHeaderCell}>%</Text></View>
                    <View style={styles.colIgstAmt}><Text style={styles.tableHeaderCell}>Amount</Text></View>
                  </View>
                </View>
              )}

              <View style={[styles.colGrandTotal, { justifyContent: 'center', height: '100%' }]}>
                <Text style={styles.tableHeaderCell}>Total</Text>
              </View>
            </View>

            {/* Item Rows */}
            {invoice.items.map((item, index) => (
              <View style={styles.tableRow} key={item.id}>
                <View style={styles.colSr}><Text style={[styles.tableRowCell, { textAlign: 'center' }]}>{index + 1}</Text></View>
                <View style={styles.colDesc}><Text style={styles.tableRowCell}>{item.description}</Text></View>
                <View style={styles.colHsn}><Text style={[styles.tableRowCell, { textAlign: 'center' }]}>{defaultHsn}</Text></View>
                <View style={styles.colQty}><Text style={[styles.tableRowCell, { textAlign: 'center' }]}>{item.quantity.toFixed(2)}</Text></View>
                <View style={styles.colUnit}><Text style={[styles.tableRowCell, { textAlign: 'center' }]}>PCS</Text></View>
                <View style={styles.colRate}><Text style={[styles.tableRowCell, { textAlign: 'right' }]}>{item.unitPrice.toFixed(2)}</Text></View>
                <View style={styles.colTotal}><Text style={[styles.tableRowCell, { textAlign: 'right' }]}>{item.amount.toFixed(2)}</Text></View>

                {!isInterState ? (
                  <>
                    <View style={styles.colCgstRateItem}><Text style={[styles.tableRowCell, { textAlign: 'center' }]}>{(item.taxRate / 2).toFixed(2)}</Text></View>
                    <View style={styles.colCgstAmtItem}><Text style={[styles.tableRowCell, { textAlign: 'right' }]}>{(item.taxAmount / 2).toFixed(2)}</Text></View>
                    <View style={styles.colSgstRateItem}><Text style={[styles.tableRowCell, { textAlign: 'center' }]}>{(item.taxRate / 2).toFixed(2)}</Text></View>
                    <View style={styles.colSgstAmtItem}><Text style={[styles.tableRowCell, { textAlign: 'right' }]}>{(item.taxAmount / 2).toFixed(2)}</Text></View>
                  </>
                ) : (
                  <>
                    <View style={styles.colIgstRateItem}><Text style={[styles.tableRowCell, { textAlign: 'center' }]}>{item.taxRate.toFixed(2)}</Text></View>
                    <View style={styles.colIgstAmtItem}><Text style={[styles.tableRowCell, { textAlign: 'right' }]}>{item.taxAmount.toFixed(2)}</Text></View>
                  </>
                )}

                <View style={styles.colGrandTotal}><Text style={[styles.tableRowCell, { textAlign: 'right', fontWeight: 'bold' }]}>{item.total.toFixed(2)}</Text></View>
              </View>
            ))}

            {/* Total Row */}
            <View style={styles.tableTotalsRow}>
              <View style={styles.totalLabelContainer}>
                <Text style={styles.tableTotalsLabel}>Total</Text>
              </View>
              <View style={styles.colQtyTotal}>
                <Text style={styles.tableTotalsVal}>{invoice.items.reduce((sum, item) => sum + item.quantity, 0).toFixed(2)}</Text>
              </View>
              <View style={styles.colUnitTotal}>
                <Text style={[styles.tableTotalsVal, { textAlign: 'center' }]}>PCS</Text>
              </View>
              <View style={styles.colRateTotal}></View>
              <View style={styles.colTaxableTotal}>
                <Text style={styles.tableTotalsVal}>{invoice.subtotal.toFixed(2)}</Text>
              </View>

              {!isInterState ? (
                <>
                  <View style={styles.colCgstRateTotal}></View>
                  <View style={styles.colCgstAmtTotal}>
                    <Text style={styles.tableTotalsVal}>{(invoice.taxTotal / 2).toFixed(2)}</Text>
                  </View>
                  <View style={styles.colSgstRateTotal}></View>
                  <View style={styles.colSgstAmtTotal}>
                    <Text style={styles.tableTotalsVal}>{(invoice.taxTotal / 2).toFixed(2)}</Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.colIgstRateTotal}></View>
                  <View style={styles.colIgstAmtTotal}>
                    <Text style={styles.tableTotalsVal}>{invoice.taxTotal.toFixed(2)}</Text>
                  </View>
                </>
              )}

              <View style={styles.colGrandTotalTotal}>
                <Text style={styles.tableTotalsVal}>{invoice.grandTotal.toFixed(2)}</Text>
              </View>
            </View>
          </View>

          {/* Footer Grid Layout */}
          <View style={styles.footerContainer}>
            {/* Left Column */}
            <View style={styles.footerLeftCol}>
              {/* Total in words */}
              <View style={styles.footerSubBox}>
                <Text style={styles.subBoxHeader}>Total in words</Text>
                <Text style={styles.wordsText}>{numberToWords(invoice.grandTotal)}</Text>
              </View>

              {/* Bank Details */}
              <View style={styles.footerSubBox}>
                <Text style={styles.subBoxHeader}>Bank Details</Text>
                <View style={styles.bankAndQrContainer}>
                  <View style={styles.bankDetailsContainer}>
                    <View style={styles.bankRow}>
                      <Text style={styles.bankLabel}>Name</Text>
                      <Text style={styles.bankValue}>{profile.bankName || 'N/A'}</Text>
                    </View>
                    <View style={styles.bankRow}>
                      <Text style={styles.bankLabel}>Branch</Text>
                      <Text style={styles.bankValue}>{profile.bankBranch || 'N/A'}</Text>
                    </View>
                    <View style={styles.bankRow}>
                      <Text style={styles.bankLabel}>Acc. Name</Text>
                      <Text style={styles.bankValue}>{profile.businessName || 'N/A'}</Text>
                    </View>
                    <View style={styles.bankRow}>
                      <Text style={styles.bankLabel}>Acc. Number</Text>
                      <Text style={styles.bankValue}>{profile.bankAccountNumber || 'N/A'}</Text>
                    </View>
                    <View style={styles.bankRow}>
                      <Text style={styles.bankLabel}>IFSC</Text>
                      <Text style={styles.bankValue}>{profile.bankIfsc || 'N/A'}</Text>
                    </View>
                  </View>
                  
                  {qrUrl && (
                    <View style={styles.qrCodeContainer}>
                      <Image style={styles.qrImage} src={qrUrl} />
                      <Text style={styles.qrText}>Pay using UPI</Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Terms and Conditions */}
              <View style={styles.footerSubBox}>
                <Text style={styles.subBoxHeader}>Terms and Conditions</Text>
                <View style={styles.termsContent}>
                  <Text style={styles.termLine}>1. Subject to Ghaziabad Jurisdiction.</Text>
                  <Text style={styles.termLine}>2. Our Responsibility Ceases as soon as goods leaves our Premises.</Text>
                  <Text style={styles.termLine}>3. Goods once sold will not taken back or exchanged.</Text>
                  <Text style={styles.termLine}>4. Delivery Ex-Premises.</Text>
                </View>
              </View>

              {/* Customer Signature Box */}
              <View style={[styles.footerSubBox, { borderBottom: 0, paddingVertical: 10, minHeight: 45 }]}>
                <Text style={{ fontSize: 7.5, color: '#333333' }}>Customer Signature</Text>
              </View>
            </View>

            {/* Right Column */}
            <View style={styles.footerRightCol}>
              {/* Pricing Totals Grid */}
              <View style={styles.pricingGridContainer}>
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>Sub Total</Text>
                  <Text style={styles.pricingValue}>{invoice.subtotal.toFixed(2)}</Text>
                </View>
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>Discount</Text>
                  <Text style={styles.pricingValue}>0.00</Text>
                </View>
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>Taxable Amount</Text>
                  <Text style={styles.pricingValue}>{invoice.subtotal.toFixed(2)}</Text>
                </View>
                
                {!isInterState ? (
                  <>
                    <View style={styles.pricingRow}>
                      <Text style={styles.pricingLabel}>Add : CGST</Text>
                      <Text style={styles.pricingValue}>{(invoice.taxTotal / 2).toFixed(2)}</Text>
                    </View>
                    <View style={styles.pricingRow}>
                      <Text style={styles.pricingLabel}>Add : SGST</Text>
                      <Text style={styles.pricingValue}>{(invoice.taxTotal / 2).toFixed(2)}</Text>
                    </View>
                  </>
                ) : (
                  <View style={styles.pricingRow}>
                    <Text style={styles.pricingLabel}>Add : IGST</Text>
                    <Text style={styles.pricingValue}>{invoice.taxTotal.toFixed(2)}</Text>
                  </View>
                )}

                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>Total Tax</Text>
                  <Text style={styles.pricingValue}>{invoice.taxTotal.toFixed(2)}</Text>
                </View>
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>Round off Amount</Text>
                  <Text style={styles.pricingValue}>{roundOff.toFixed(2)}</Text>
                </View>
                
                {/* Total Amount After Tax Row */}
                <View style={styles.grandTotalRow}>
                  <Text style={styles.grandTotalLabel}>Total Amount After Tax</Text>
                  <Text style={styles.grandTotalValue}>₹{invoice.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
                </View>
                
                <Text style={styles.eoeText}>(E & O.E.)</Text>
              </View>

              {/* Authorized Signatory Block */}
              <View style={styles.signatoryBlock}>
                <Text style={styles.signatoryCertify}>Certified that the particulars given above are true and correct.</Text>
                <Text style={styles.signatoryCompany}>For {profile.businessName || 'Business OS'}</Text>
                <View style={styles.signatureSpace} />
                <Text style={styles.signatoryTitle}>Authorised Signatory</Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
