import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Download, Send, Printer } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface InvoiceItem {
  product: {
    _id: string;
    name: string;
    unit: string;
  };
  productName: string;
  quantity: number;
  price: number;
  unit: string;
  valueExcludingTax: number;
  salesTaxRate: number;
  salesTaxAmount: number;
  valueIncludingTax: number;
}

interface Invoice {
  _id: string;
  invoiceNo: string;
  date: string;
  supplier: {
    name: string;
    address: string;
    phone: string;
    salesTaxRegNo: string;
    nationalTaxNumber: string;
  };
  buyer: {
    name: string;
    address: string;
    phone: string;
    salesTaxRegNo?: string;
    nationalTaxNumber?: string;
  };
  items: InvoiceItem[];
  subtotal: number;
  totalSalesTax: number;
  totalAmount: number;
  amountInWords: string;
  fbrInvoiceNo: string;
  submittedToFBR: boolean;
}

const InvoiceView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingFBR, setSubmittingFBR] = useState(false);
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const API_BASE_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (id) {
      fetchInvoice();
    }
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/invoices/${id}`);
      setInvoice(response.data);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      navigate('/reports');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitToFBR = async () => {
    if (!invoice) return;

    setSubmittingFBR(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/invoices/${invoice._id}/submit-fbr`);
      
      setInvoice({
        ...invoice,
        submittedToFBR: true,
        fbrInvoiceNo: response.data.fbrInvoiceNo,
      });

      alert(`Invoice submitted to FBR successfully! FBR Invoice No: ${response.data.fbrInvoiceNo}`);
    } catch (error) {
      console.error('Error submitting to FBR:', error);
      alert('Error submitting invoice to FBR. Please try again.');
    } finally {
      setSubmittingFBR(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;

    setDownloadingPDF(true);
    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Invoice-${invoice?.invoiceNo}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const formatCurrency = (amount: number) => {
    return amount.toFixed(2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <h3 className="mt-2 text-sm font-medium text-gray-900">Invoice not found</h3>
        <p className="mt-1 text-sm text-gray-500">
          The invoice you're looking for doesn't exist or has been deleted.
        </p>
        <div className="mt-6">
          <button
            onClick={() => navigate('/reports')}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Back to Reports
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex items-center justify-between print:hidden">
        <button
          onClick={() => navigate('/reports')}
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Reports
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={handlePrint}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Printer className="h-4 w-4 mr-2" />
            Print
          </button>
          
          <button
            onClick={handleDownloadPDF}
            disabled={downloadingPDF}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
          >
            {downloadingPDF ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Download PDF
          </button>

          {!invoice.submittedToFBR && (
            <button
              onClick={handleSubmitToFBR}
              disabled={submittingFBR}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
            >
              {submittingFBR ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Submit to FBR
            </button>
          )}
        </div>
      </div>

      {/* Invoice */}
      <div className="bg-white shadow-sm border border-gray-200 print:shadow-none print:border-none">
        <div ref={invoiceRef} className="p-8 max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Sale Tax Invoice</h1>
            </div>
            <div className="text-right space-y-1">
              <div className="flex items-center space-x-4">
                <label className="text-sm">□ Original</label>
                <label className="text-sm">□ Duplicate</label>
                <label className="text-sm">□ Triplicate</label>
              </div>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex">
                <span className="font-medium w-32">Serial No.</span>
                <span className="font-bold">{invoice.invoiceNo}</span>
              </div>
              <div>
                <div className="font-medium mb-2">Supplier's Name</div>
                <div className="font-bold text-lg">{invoice.supplier.name}</div>
              </div>
              <div>
                <div className="font-medium mb-1">Address</div>
                <div>{invoice.supplier.address}</div>
              </div>
              <div>
                <div className="font-medium mb-1">TelePhone No</div>
                <div>{invoice.supplier.phone}</div>
              </div>
              <div>
                <div className="font-medium mb-1">S T Registration No.:</div>
                <div>{invoice.supplier.salesTaxRegNo}</div>
              </div>
              <div>
                <div className="font-medium mb-1">National Tax No</div>
                <div>{invoice.supplier.nationalTaxNumber}</div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="font-medium">Date</span>
                <span className="font-bold">{formatDate(invoice.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Time of Supply</span>
                <span></span>
              </div>
              <div>
                <div className="font-medium mb-1">Buyer's Name</div>
                <div className="font-bold border-b border-gray-300 pb-1">{invoice.buyer.name}</div>
              </div>
              <div>
                <div className="font-medium mb-1">Address</div>
                <div className="border-b border-gray-300 pb-1">{invoice.buyer.address}</div>
              </div>
              <div>
                <div className="font-medium mb-1">TelePhone No.</div>
                <div className="border-b border-gray-300 pb-1">{invoice.buyer.phone}</div>
              </div>
              <div>
                <div className="font-medium mb-1">S.T. Registration</div>
                <div className="border-b border-gray-300 pb-1">{invoice.buyer.salesTaxRegNo || ''}</div>
              </div>
              <div>
                <div className="font-medium mb-1">National Tax Number</div>
                <div className="border-b border-gray-300 pb-1">{invoice.buyer.nationalTaxNumber || ''}</div>
              </div>
            </div>
          </div>

          {/* Terms of Sale Table */}
          <div className="mb-6">
            <h3 className="font-medium mb-2">Terms Of Sale</h3>
            <table className="w-full border-collapse border border-gray-400">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-400 px-2 py-2 text-left font-medium">
                    Qty<br />
                    <span className="text-xs">(KG.)</span>
                  </th>
                  <th className="border border-gray-400 px-2 py-2 text-left font-medium">
                    Description of Goods
                  </th>
                  <th className="border border-gray-400 px-2 py-2 text-left font-medium">
                    Price<br />
                    <span className="text-xs">(Rs.)</span>
                  </th>
                  <th className="border border-gray-400 px-2 py-2 text-left font-medium">
                    Value Excluding Sales Tax.<br />
                    <span className="text-xs">(Rs.)</span>
                  </th>
                  <th className="border border-gray-400 px-2 py-2 text-left font-medium">
                    Rate of Sales Tax<br />
                    <span className="text-xs">(%)</span>
                  </th>
                  <th className="border border-gray-400 px-2 py-2 text-left font-medium">
                    SalesTax Payable<br />
                    <span className="text-xs">(Rs).</span>
                  </th>
                  <th className="border border-gray-400 px-2 py-2 text-left font-medium">
                    Values Including Sales Tax.<br />
                    <span className="text-xs">(Rs).</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, index) => (
                  <tr key={index}>
                    <td className="border border-gray-400 px-2 py-2">
                      {formatCurrency(item.quantity)}
                    </td>
                    <td className="border border-gray-400 px-2 py-2">
                      {item.productName}
                    </td>
                    <td className="border border-gray-400 px-2 py-2">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="border border-gray-400 px-2 py-2">
                      {formatCurrency(item.valueExcludingTax)}
                    </td>
                    <td className="border border-gray-400 px-2 py-2">
                      {item.salesTaxRate}
                    </td>
                    <td className="border border-gray-400 px-2 py-2">
                      {formatCurrency(item.salesTaxAmount)}
                    </td>
                    <td className="border border-gray-400 px-2 py-2">
                      {formatCurrency(item.valueIncludingTax)}
                    </td>
                  </tr>
                ))}
                
                {/* Empty rows to match the sample */}
                {Array.from({ length: Math.max(0, 6 - invoice.items.length) }).map((_, index) => (
                  <tr key={`empty-${index}`}>
                    <td className="border border-gray-400 px-2 py-2 h-8">&nbsp;</td>
                    <td className="border border-gray-400 px-2 py-2">&nbsp;</td>
                    <td className="border border-gray-400 px-2 py-2">&nbsp;</td>
                    <td className="border border-gray-400 px-2 py-2">&nbsp;</td>
                    <td className="border border-gray-400 px-2 py-2">&nbsp;</td>
                    <td className="border border-gray-400 px-2 py-2">&nbsp;</td>
                    <td className="border border-gray-400 px-2 py-2">&nbsp;</td>
                  </tr>
                ))}

                {/* Total Row */}
                <tr className="font-medium">
                  <td className="border border-gray-400 px-2 py-2"></td>
                  <td className="border border-gray-400 px-2 py-2 font-bold">Total</td>
                  <td className="border border-gray-400 px-2 py-2"></td>
                  <td className="border border-gray-400 px-2 py-2">{formatCurrency(invoice.subtotal)}</td>
                  <td className="border border-gray-400 px-2 py-2"></td>
                  <td className="border border-gray-400 px-2 py-2">Rs.{formatCurrency(invoice.totalSalesTax)}</td>
                  <td className="border border-gray-400 px-2 py-2">Rs.{formatCurrency(invoice.totalAmount)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Amount in Words */}
          <div className="mb-6">
            <div className="flex items-start">
              <span className="font-medium mr-2">In Words</span>
              <span>({invoice.amountInWords})</span>
            </div>
          </div>

          {/* Footer Section */}
          <div className="grid grid-cols-3 gap-8 items-end">
            {/* QR Code and FBR Section */}
            <div className="space-y-2">
              <div className="w-16 h-16 border-2 border-gray-400 flex items-center justify-center bg-gray-50">
                <span className="text-xs text-gray-500">QR Code</span>
              </div>
              <div className="bg-yellow-400 text-black px-2 py-1 text-xs font-bold rounded inline-block">
                FBR DIGITAL
                <div className="text-xs">INVOICING SYSTEM</div>
              </div>
            </div>

            {/* FBR Invoice and Tax Details */}
            <div className="space-y-2">
              <div className="bg-yellow-200 px-2 py-1">
                <div className="text-xs font-medium">FBR Invoice No.</div>
                <div className="font-bold text-sm">{invoice.fbrInvoiceNo}</div>
              </div>
              <div>
                <div className="flex justify-between">
                  <span className="text-sm">Sales Tax</span>
                  <span className="text-sm">Rs.{formatCurrency(invoice.totalSalesTax)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-sm">Values Inclusive Sales Tax</span>
                  <span className="text-sm">Rs.{formatCurrency(invoice.totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Signature Section */}
            <div className="text-right space-y-8">
              <div>
                <div className="border-b border-gray-400 mb-1 h-8"></div>
                <div className="text-sm">Signature</div>
              </div>
              <div>
                <div className="border-b border-gray-400 mb-1 h-8"></div>
                <div className="text-sm">Name & Designation</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Message */}
      {invoice.submittedToFBR && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4 print:hidden">
          <div className="flex">
            <div className="flex-shrink-0">
              <Send className="h-5 w-5 text-green-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">
                Invoice Submitted to FBR
              </h3>
              <div className="mt-2 text-sm text-green-700">
                <p>FBR Invoice No: <strong>{invoice.fbrInvoiceNo}</strong></p>
                <p>This invoice has been successfully submitted to the Federal Board of Revenue.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceView;