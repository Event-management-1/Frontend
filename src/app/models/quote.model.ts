export interface FinalQuote {
  id: string;
  supplierId: string;
  supplierName: string;
  supplierCategory: string;
  originalPrice: number;
  negotiatedPrice: number;
  savings: number;
  gst: number;
  grandTotal: number;
  status: 'pending' | 'accepted' | 'rejected';
  date: string;
}
