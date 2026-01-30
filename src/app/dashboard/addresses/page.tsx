'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { getAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress, type UserAddress } from '@/lib/api/addresses';
import { MapPin, Plus, Edit, Trash2, Check } from '@/components/ui/icons';

export default function AddressesPage() {
  const { success, error, confirm } = useToast();
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    label: '',
    fullName: '',
    phone: '',
    county: '',
    town: '',
    street: '',
    building: '',
    apartment: '',
    landmark: '',
    isDefault: false,
  });

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const response = await getAddresses();
      setAddresses(response.data);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to load addresses');
    } finally {
      setIsLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingAddress(null);
    setFormData({
      label: '',
      fullName: '',
      phone: '',
      county: '',
      town: '',
      street: '',
      building: '',
      apartment: '',
      landmark: '',
      isDefault: addresses.length === 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (address: UserAddress) => {
    setEditingAddress(address);
    setFormData({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      county: address.county,
      town: address.town,
      street: address.street,
      building: address.building || '',
      apartment: address.apartment || '',
      landmark: address.landmark || '',
      isDefault: address.isDefault,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const requiredFields = ['label', 'fullName', 'phone', 'county', 'town', 'street'];
    for (const field of requiredFields) {
      if (!formData[field as keyof typeof formData]) {
        error('Please fill in all required fields');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (editingAddress) {
        await updateAddress(editingAddress.id, formData);
        success('Address updated successfully');
      } else {
        await createAddress(formData);
        success('Address added successfully');
      }
      setIsModalOpen(false);
      fetchAddresses();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to save address');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (addressId: string) => {
    const address = addresses.find((a) => a.id === addressId);
    const result = await confirm(
      'Delete Address',
      `Are you sure you want to delete "${address?.label}"?`
    );

    if (result) {
      try {
        await deleteAddress(addressId);
        success('Address deleted successfully');
        fetchAddresses();
      } catch (err: any) {
        error(err.response?.data?.message || 'Failed to delete address');
      }
    }
  };

  const handleSetDefault = async (addressId: string) => {
    try {
      await setDefaultAddress(addressId);
      success('Default address updated');
      fetchAddresses();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to set default address');
    }
  };

  const counties = [
    'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret',
    'Kiambu', 'Machakos', 'Kajiado', 'Murang\'a', 'Nyeri',
    'Meru', 'Embu', 'Tharaka Nithi', 'Kirinyaga', 'Nyandarua',
    'Laikipia', 'Samburu', 'Turkana', 'West Pokot', 'Baringo',
    'Elgeyo Marakwet', 'Uasin Gishu', 'Trans Nzoia', 'Nandi',
    'Bungoma', 'Busia', 'Siaya', 'Kisii', 'Nyamira', 'Homa Bay',
    'Migori', 'Kericho', 'Bomet', 'Kakamega', 'Vihiga', 'Baringo',
    'Kwale', 'Kilifi', 'Tana River', 'Lamu', 'Taita Taveta', 'Garissa',
    'Wajir', 'Mandera', 'Marsabit', 'Isiolo', 'Kitui', 'Makueni', 'Machakos'
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Addresses</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Manage your shipping addresses
          </p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Address
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardBody className="flex items-center justify-center py-12">
            <Spinner size="lg" />
          </CardBody>
        </Card>
      ) : addresses.length === 0 ? (
        <Card>
          <CardBody className="flex flex-col items-center py-12 text-center">
            <MapPin className="mb-4 h-16 w-16 text-gray-300 dark:text-gray-600" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              No addresses yet
            </h3>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Add a shipping address to make checkout faster
            </p>
            <Button className="mt-4" onClick={openAddModal}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Address
            </Button>
          </CardBody>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addresses.map((address) => (
            <Card
              key={address.id}
              className={`relative transition-all hover:shadow-md ${
                address.isDefault ? 'border-primary ring-1 ring-primary' : ''
              }`}
            >
              <CardBody className="p-4">
                {address.isDefault && (
                  <Badge variant="primary" size="sm" className="absolute -top-2 right-4">
                    Default
                  </Badge>
                )}

                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {address.label}
                    </h3>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEditModal(address)}
                      className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                      aria-label="Edit address"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    {!address.isDefault && (
                      <button
                        onClick={() => handleDelete(address.id)}
                        className="rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                        aria-label="Delete address"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1 text-sm">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {address.fullName}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">{address.phone}</p>
                  <p className="text-gray-600 dark:text-gray-400">{address.street}</p>
                  {(address.building || address.apartment) && (
                    <p className="text-gray-600 dark:text-gray-400">
                      {address.building && `${address.building}, `}
                      {address.apartment}
                    </p>
                  )}
                  <p className="text-gray-600 dark:text-gray-400">
                    {address.town}, {address.county}
                  </p>
                  {address.landmark && (
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      Near: {address.landmark}
                    </p>
                  )}
                </div>

                {!address.isDefault && (
                  <button
                    onClick={() => handleSetDefault(address.id)}
                    className="mt-3 flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <Check className="h-3 w-3" />
                    Set as default
                  </button>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Address Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAddress ? 'Edit Address' : 'Add New Address'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Address Label"
              placeholder="e.g., Home, Office, etc."
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              required
              helperText="A nickname to help you identify this address"
            />
            <Input
              label="Full Name"
              placeholder="John Doe"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone Number"
              type="tel"
              placeholder="2547XXXXXXXX"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              helperText="Format: 254 followed by 9 digits"
            />
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                County *
              </label>
              <select
                value={formData.county}
                onChange={(e) => setFormData({ ...formData, county: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Select county</option>
                {counties.map((county) => (
                  <option key={county} value={county}>
                    {county}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Town/City"
              placeholder="e.g., Westlands"
              value={formData.town}
              onChange={(e) => setFormData({ ...formData, town: e.target.value })}
              required
            />
            <Input
              label="Street Address"
              placeholder="e.g., Moi Avenue"
              value={formData.street}
              onChange={(e) => setFormData({ ...formData, street: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Building Name (Optional)"
              placeholder="e.g., Equity Tower"
              value={formData.building}
              onChange={(e) => setFormData({ ...formData, building: e.target.value })}
            />
            <Input
              label="Apartment/Suite (Optional)"
              placeholder="e.g., Apt 4B"
              value={formData.apartment}
              onChange={(e) => setFormData({ ...formData, apartment: e.target.value })}
            />
          </div>

          <Input
            label="Landmark (Optional)"
            placeholder="e.g., Near Kenyatta Avenue"
            value={formData.landmark}
            onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
            helperText="A nearby landmark to help locate the address"
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isDefault"
              checked={formData.isDefault}
              onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="isDefault" className="text-sm text-gray-700 dark:text-gray-300">
              Set as default address
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
              {editingAddress ? 'Update Address' : 'Add Address'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
