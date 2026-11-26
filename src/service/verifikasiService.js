import api from './api';

export const getVerifikasi = async (params = {}) => {
  const { data } = await api.get('verifikasi', { params });
  return data;
};

export const setujuiVerifikasi = async (id, payload = {}) => {
  const { data } = await api.post(`verifikasi/${id}/setujui`, payload);
  return data;
};

export const revisiVerifikasi = async (id, payload) => {
  const { data } = await api.post(`verifikasi/${id}/revisi`, payload);
  return data;
};

export const bukaKembaliDokumen = async (id, payload = {}) => {
  const { data } = await api.post(`verifikasi/${id}/buka-kembali`, payload);
  return data;
};
