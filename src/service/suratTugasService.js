import api from './api';

export const getSuratTugas = async (params = {}) => {
  const { data } = await api.get('surat-tugas', { params });
  return data;
};

export const getSuratTugasById = async (id) => {
  const { data } = await api.get(`surat-tugas/${id}`);
  return data;
};

export const postSuratTugas = async (payload) => {
  const { data } = await api.post('surat-tugas', payload);
  return data;
};

export const updateSuratTugas = async (id, payload) => {
  const { data } = await api.put(`surat-tugas/${id}`, payload);
  return data;
};

export const deleteSuratTugas = async (id) => {
  const { data } = await api.delete(`surat-tugas/${id}`);
  return data;
};
