import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Building2, Save, Edit } from 'lucide-react';

interface SupplierData {
  _id?: string;
  name: string;
  address: string;
  phone: string;
  salesTaxRegNo: string;
  nationalTaxNumber: string;
}

const SupplierProfile: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [supplier, setSupplier] = useState<SupplierData | null>(null);

  const API_BASE_URL = 'http://localhost:5000/api';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierData>();

  useEffect(() => {
    fetchSupplier();
  }, []);

  const fetchSupplier = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/suppliers`);
      if (response.data) {
        setSupplier(response.data);
        reset(response.data);
      } else {
        setIsEditing(true);
      }
    } catch (error) {
      console.error('Error fetching supplier:', error);
      setIsEditing(true);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: SupplierData) => {
    setSaving(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/suppliers`, data);
      setSupplier(response.data);
      setIsEditing(false);
      reset(response.data);
    } catch (error) {
      console.error('Error saving supplier:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Building2 className="h-8 w-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">Supplier Profile</h1>
        </div>
        {supplier && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </button>
        )}
      </div>

      <div className="bg-white shadow-sm rounded-lg border border-gray-200">
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Supplier Name *
              </label>
              <input
                {...register('name', { required: 'Supplier name is required' })}
                type="text"
                disabled={!isEditing}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Enter supplier name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone Number *
              </label>
              <input
                {...register('phone', { required: 'Phone number is required' })}
                type="tel"
                disabled={!isEditing}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Enter phone number"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700">
              Address *
            </label>
            <textarea
              {...register('address', { required: 'Address is required' })}
              rows={3}
              disabled={!isEditing}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-50 disabled:text-gray-500"
              placeholder="Enter complete address"
            />
            {errors.address && (
              <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="salesTaxRegNo" className="block text-sm font-medium text-gray-700">
                Sales Tax Registration No *
              </label>
              <input
                {...register('salesTaxRegNo', { required: 'Sales Tax Reg No is required' })}
                type="text"
                disabled={!isEditing}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Enter S.T. Registration No"
              />
              {errors.salesTaxRegNo && (
                <p className="mt-1 text-sm text-red-600">{errors.salesTaxRegNo.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="nationalTaxNumber" className="block text-sm font-medium text-gray-700">
                National Tax Number *
              </label>
              <input
                {...register('nationalTaxNumber', { required: 'National Tax Number is required' })}
                type="text"
                disabled={!isEditing}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Enter National Tax Number"
              />
              {errors.nationalTaxNumber && (
                <p className="mt-1 text-sm text-red-600">{errors.nationalTaxNumber.message}</p>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
              {supplier && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    reset(supplier);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                {supplier ? 'Update Profile' : 'Save Profile'}
              </button>
            </div>
          )}
        </form>
      </div>

      {!isEditing && supplier && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Building2 className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Profile Complete
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>Your supplier profile is set up and ready to use for invoice generation.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierProfile;