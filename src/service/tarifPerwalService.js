import api from './api';

export const getTarifPerwal = async (params = {}) => {
  const { data } = await api.get('tarif-perwal', { params });
  return data;
};

export const postTarifPerwal = async (payload) => {
  const { data } = await api.post('tarif-perwal', payload);
  return data;
};

export const updateTarifPerwal = async (id, payload) => {
  const { data } = await api.put(`tarif-perwal/${id}`, payload);
  return data;
};

export const deleteTarifPerwal = async (id) => {
  const { data } = await api.delete(`tarif-perwal/${id}`);
  return data;
};
