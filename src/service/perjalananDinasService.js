import api from './api';

export const getPerjalananDinas = async (params = {}) => {
  const { data } = await api.get('perjalanan-dinas', { params });
  return data;
};

export const getPerjalananDinasById = async (id) => {
  const { data } = await api.get(`perjalanan-dinas/${id}`);
  return data;
};

export const saveLaporan = async (id, formData) => {
  const { data } = await api.post(`perjalanan-dinas/${id}/laporan`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const submitLaporan = async (id) => {
  const { data } = await api.post(`perjalanan-dinas/${id}/laporan/submit`);
  return data;
};

export const deleteFotoLaporan = async (perjalananId, fotoId) => {
  const { data } = await api.delete(`perjalanan-dinas/${perjalananId}/laporan/foto/${fotoId}`);
  return data;
};
