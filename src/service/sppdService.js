import api from './api';

export const getSppd = async (params = {}) => {
  const { data } = await api.get('sppd', { params });
  return data;
};

export const getSppdById = async (id) => {
  const { data } = await api.get(`sppd/${id}`);
  return data;
};

export const postSppd = async (payload) => {
  const { data } = await api.post('sppd', payload);
  return data;
};

export const updateSppd = async (id, payload) => {
  const { data } = await api.put(`sppd/${id}`, payload);
  return data;
};

export const kirimVerifikasiSppd = async (id) => {
  const { data } = await api.post(`sppd/${id}/kirim-verifikasi`);
  return data;
};

export const hitungOtomatisSppd = async (payload) => {
  const { data } = await api.post('sppd/hitung-tarif', payload);
  return data;
};
