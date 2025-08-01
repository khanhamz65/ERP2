import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FileText, Plus, Trash2, Calculator } from 'lucide-react';

interface InvoiceItem {
  product: string;
  quantity: number;
  price: number;
  salesTaxRate: number;
}

interface InvoiceFormData {
  supplier: string;
  buyer: string;
  items: InvoiceItem[];
}

interface Buyer {
  _id: string;
  name: string;
  address: string;
  phone: string;
  salesTaxRegNo?: string;
  nationalTaxNumber?: string;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  unit: string;
}

interface Supplier {
  _id: string;
  name: string;
}

const CreateInvoice: React.FC = () => {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();
  const API_BASE_URL = 'http://localhost:5000/api';

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    defaultValues: {
      items: [{ product: '', quantity: 1, price: 0, salesTaxRate: 18 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchedItems = watch('items');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [buyersRes, productsRes, supplierRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/buyers`),
        axios.get(`${API_BASE_URL}/products`),
        axios.get(`${API_BASE_URL}/suppliers`),
      ]);

      setBuyers(buyersRes.data);
      setProducts(productsRes.data);
      setSupplier(supplierRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: InvoiceFormData) => {
    if (!supplier) {
      alert('Please set up your supplier profile first.');
      return;
    }

    setSaving(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/invoices`, {
        ...data,
        supplier: supplier._id,
      });

      navigate(`/invoice/${response.data._id}`);
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Error creating invoice. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleProductChange = (index: number, productId: string) => {
    const product = products.find(p => p._id === productId);
    if (product) {
      // Update the price when product changes
      const event = {
        target: { value: product.price }
      };
      // This is a bit hacky but works with react-hook-form
      setTimeout(() => {
        const priceInput = document.querySelector(`input[name="items.${index}.price"]`) as HTMLInputElement;
        if (priceInput) {
          priceInput.value = product.price.toString();
          priceInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, 0);
    }
  };

  const calculateItemTotal = (item: InvoiceItem) => {
    const valueExcludingTax = item.quantity * item.price;
    const salesTaxAmount = (valueExcludingTax * item.salesTaxRate) / 100;
    return valueExcludingTax + salesTaxAmount;
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let totalSalesTax = 0;

    watchedItems.forEach((item) => {
      if (item.quantity && item.price) {
        const valueExcludingTax = item.quantity * item.price;
        const salesTaxAmount = (valueExcludingTax * (item.salesTaxRate || 18)) / 100;
        
        subtotal += valueExcludingTax;
        totalSalesTax += salesTaxAmount;
      }
    });

    return {
      subtotal,
      totalSalesTax,
      totalAmount: subtotal + totalSalesTax,
    };
  };

  const totals = calculateTotals();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!supplier) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Supplier Profile Required</h3>
        <p className="mt-1 text-sm text-gray-500">
          You need to set up your supplier profile before creating invoices.
        </p>
        <div className="mt-6">
          <button
            onClick={() => navigate('/supplier')}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Set Up Supplier Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileText className="h-8 w-8 text-purple-600" />
          <h1 className="text-2xl font-bold text-gray-900">Create Invoice</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Invoice Header */}
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Invoice Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="buyer" className="block text-sm font-medium text-gray-700">
                Select Buyer *
              </label>
              <select
                {...register('buyer', { required: 'Please select a buyer' })}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
              >
                <option value="">Choose a buyer...</option>
                {buyers.map((buyer) => (
                  <option key={buyer._id} value={buyer._id}>
                    {buyer.name} - {buyer.phone}
                  </option>
                ))}
              </select>
              {errors.buyer && (
                <p className="mt-1 text-sm text-red-600">{errors.buyer.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Supplier
              </label>
              <div className="mt-1 p-2 bg-gray-50 border border-gray-300 rounded-md">
                <p className="text-sm text-gray-900">{supplier.name}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Items */}
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">Invoice Items</h2>
            <button
              type="button"
              onClick={() => append({ product: '', quantity: 1, price: 0, salesTaxRate: 18 })}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </button>
          </div>

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Product *
                    </label>
                    <select
                      {...register(`items.${index}.product`, { required: 'Please select a product' })}
                      onChange={(e) => handleProductChange(index, e.target.value)}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                    >
                      <option value="">Choose a product...</option>
                      {products.map((product) => (
                        <option key={product._id} value={product._id}>
                          {product.name} - {product.unit}
                        </option>
                      ))}
                    </select>
                    {errors.items?.[index]?.product && (
                      <p className="mt-1 text-sm text-red-600">Product is required</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Quantity *
                    </label>
                    <input
                      {...register(`items.${index}.quantity`, { 
                        required: 'Quantity is required',
                        min: { value: 0.01, message: 'Quantity must be greater than 0' }
                      })}
                      type="number"
                      step="0.01"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                    />
                    {errors.items?.[index]?.quantity && (
                      <p className="mt-1 text-sm text-red-600">Valid quantity required</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Price (PKR) *
                    </label>
                    <input
                      {...register(`items.${index}.price`, { 
                        required: 'Price is required',
                        min: { value: 0.01, message: 'Price must be greater than 0' }
                      })}
                      type="number"
                      step="0.01"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                    />
                    {errors.items?.[index]?.price && (
                      <p className="mt-1 text-sm text-red-600">Valid price required</p>
                    )}
                  </div>

                  <div className="flex items-end">
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="p-2 text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-gray-500">Sales Tax Rate (%)</label>
                    <input
                      {...register(`items.${index}.salesTaxRate`)}
                      type="number"
                      step="0.01"
                      defaultValue={18}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500">Value Excl. Tax</label>
                    <div className="mt-1 p-2 bg-gray-50 border border-gray-300 rounded-md text-xs">
                      PKR {((watchedItems[index]?.quantity || 0) * (watchedItems[index]?.price || 0)).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500">Sales Tax</label>
                    <div className="mt-1 p-2 bg-gray-50 border border-gray-300 rounded-md text-xs">
                      PKR {(((watchedItems[index]?.quantity || 0) * (watchedItems[index]?.price || 0)) * ((watchedItems[index]?.salesTaxRate || 18) / 100)).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500">Total Incl. Tax</label>
                    <div className="mt-1 p-2 bg-purple-50 border border-purple-300 rounded-md text-xs font-medium">
                      PKR {calculateItemTotal(watchedItems[index] || { quantity: 0, price: 0, salesTaxRate: 18, product: '' }).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invoice Totals */}
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">Invoice Summary</h2>
            <Calculator className="h-5 w-5 text-gray-400" />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal (Excl. Tax):</span>
              <span className="font-medium">PKR {totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total Sales Tax:</span>
              <span className="font-medium">PKR {totals.totalSalesTax.toFixed(2)}</span>
            </div>
            <div className="border-t border-gray-200 pt-3">
              <div className="flex justify-between text-lg font-semibold">
                <span>Total Amount:</span>
                <span className="text-purple-600">PKR {totals.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <FileText className="h-4 w-4 mr-2" />
            )}
            Create Invoice
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateInvoice;