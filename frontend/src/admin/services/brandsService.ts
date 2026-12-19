import { api } from './api';

export type Brand = {
  id: string;
  name: string;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BrandInput = {
  name: string;
  logoUrl?: string;
};

type ApiEnvelope<T> = { data: T };

const toPayload = (input: BrandInput) => ({
  name: input.name.trim(),
  logoUrl: input.logoUrl?.trim() || null,
});

export const getBrands = () =>
  api.get<ApiEnvelope<Brand[]>>('/brands').then((res) => res.data.data);

export const createBrand = (input: BrandInput) =>
  api
    .post<ApiEnvelope<Brand>>('/brands', toPayload(input))
    .then((res) => res.data.data);

export const updateBrand = (id: string, input: BrandInput) =>
  api
    .patch<ApiEnvelope<Brand>>(
      `/brands/${encodeURIComponent(id)}`,
      toPayload(input),
    )
    .then((res) => res.data.data);

export const deleteBrand = (id: string) =>
  api.delete(`/brands/${encodeURIComponent(id)}`);
