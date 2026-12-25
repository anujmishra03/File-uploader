import { apiClient } from './client';
import { API_ENDPOINTS } from '../constants/endpoints';

export async function registerUser({ name, email, password }) {
  const { data } = await apiClient.post(API_ENDPOINTS.REGISTER, {
    name: name.trim(),
    email: email.trim(),
    password,
  });
  return data;
}

export async function loginUser({ email, password }) {
  const { data } = await apiClient.post(API_ENDPOINTS.LOGIN, {
    email: email.trim(),
    password,
  });
  return data;
}
