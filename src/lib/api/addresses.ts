import { apiClient } from '@/lib/api-client';

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  county: string;
  town: string;
  street: string;
  building?: string;
  apartment?: string;
  landmark?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAddressRequest {
  label: string;
  fullName: string;
  phone: string;
  county: string;
  town: string;
  street: string;
  building?: string;
  apartment?: string;
  landmark?: string;
  isDefault?: boolean;
}

export interface UpdateAddressRequest extends Partial<CreateAddressRequest> {
  isDefault?: boolean;
}

export interface AddressResponse {
  data: UserAddress[];
}

export interface SingleAddressResponse {
  data: UserAddress;
}

export async function getAddresses() {
  return apiClient.get<AddressResponse>('/addresses');
}

export async function getAddress(id: string) {
  return apiClient.get<SingleAddressResponse>(`/addresses/${id}`);
}

export async function createAddress(data: CreateAddressRequest) {
  return apiClient.post<SingleAddressResponse>('/addresses', data);
}

export async function updateAddress(id: string, data: UpdateAddressRequest) {
  return apiClient.put<SingleAddressResponse>(`/addresses/${id}`, data);
}

export async function deleteAddress(id: string) {
  return apiClient.delete<{ message: string }>(`/addresses/${id}`);
}

export async function setDefaultAddress(id: string) {
  return apiClient.patch<SingleAddressResponse>(`/addresses/${id}/default`);
}
