import express from 'express';
import Invoice from '../models/Invoice.js';
import Supplier from '../models/Supplier.js';
import Buyer from '../models/Buyer.js';
import Product from '../models/Product.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Utility function to convert number to words
function numberToWords(num) {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const thousands = ['', 'Thousand', 'Million', 'Billion'];

  if (num === 0) return 'Zero';

  function helper(n) {
    if (n === 0) return '';
    else if (n < 10) return ones[n] + ' ';
    else if (n < 20) return teens[n - 10] + ' ';
    else if (n < 100) return tens[Math.floor(n / 10)] + ' ' + helper(n % 10);
    else return ones[Math.floor(n / 100)] + ' Hundred ' + helper(n % 100);
  }

  let result = '';
  let i = 0;
  while (num > 0) {
    if (num % 1000 !== 0) {
      result = helper(num % 1000) + thousands[i] + ' ' + result;
    }
    num = Math.floor(num / 1000);
    i++;
  }

  return result.trim() + ' Only';
}

// Generate invoice number
async function generateInvoiceNumber() {
  const lastInvoice = await Invoice.findOne().sort({ createdAt: -1 });
  if (!lastInvoice) {
    return '1';
  }
  const lastNumber = parseInt(lastInvoice.invoiceNo);
  return (lastNumber + 1).toString();
}

// Get all invoices
router.get('/', auth, async (req, res) => {
  try {
    const { startDate, endDate, buyer, invoiceNo } = req.query;
    let query = { userId: req.user.id };

    // Date range filter
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Buyer filter
    if (buyer) {
      query.buyer = buyer;
    }

    // Invoice number filter
    if (invoiceNo) {
      query.invoiceNo = { $regex: invoiceNo, $options: 'i' };
    }

    const invoices = await Invoice.find(query)
      .populate('supplier')
      .populate('buyer')
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get invoice by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, userId: req.user.id })
      .populate('supplier')
      .populate('buyer')
      .populate('items.product');

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create invoice
router.post('/', auth, async (req, res) => {
  try {
    const { supplier, buyer, items } = req.body;

    const invoiceNo = await generateInvoiceNumber();

    // Calculate totals
    let subtotal = 0;
    let totalSalesTax = 0;
    const processedItems = [];

    for (let item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(400).json({ message: `Product not found: ${item.product}` });
      }

      const valueExcludingTax = item.quantity * item.price;
      const salesTaxAmount = (valueExcludingTax * item.salesTaxRate) / 100;
      const valueIncludingTax = valueExcludingTax + salesTaxAmount;

      processedItems.push({
        product: item.product,
        productName: product.name,
        quantity: item.quantity,
        price: item.price,
        unit: product.unit,
        valueExcludingTax: valueExcludingTax,
        salesTaxRate: item.salesTaxRate || 18,
        salesTaxAmount: salesTaxAmount,
        valueIncludingTax: valueIncludingTax,
      });

      subtotal += valueExcludingTax;
      totalSalesTax += salesTaxAmount;
    }

    const totalAmount = subtotal + totalSalesTax;
    const amountInWords = numberToWords(Math.round(totalAmount));

    const invoice = new Invoice({
      invoiceNo,
      supplier,
      buyer,
      items: processedItems,
      subtotal,
      totalSalesTax,
      totalAmount,
      amountInWords,
      userId: req.user.id,
    });

    await invoice.save();

    const populatedInvoice = await Invoice.findById(invoice._id)
      .populate('supplier')
      .populate('buyer')
      .populate('items.product');

    res.json(populatedInvoice);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Submit to FBR (placeholder)
router.post('/:id/submit-fbr', auth, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, userId: req.user.id });
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Simulate FBR API call
    const fbrInvoiceNo = `FBR${Date.now()}${Math.floor(Math.random() * 1000)}`;
    
    invoice.fbrInvoiceNo = fbrInvoiceNo;
    invoice.submittedToFBR = true;
    await invoice.save();

    res.json({ message: 'Invoice submitted to FBR successfully', fbrInvoiceNo });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

export default router;