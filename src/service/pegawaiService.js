import api from './api';

export const getPegawai = async (params = {}) => {
  const { data } = await api.get('pegawai', { params });
  return data;
};

export const syncPegawaiBapperan = async () => {
  const { data } = await api.post('pegawai/sync');
  return data;
};

export const tambahPegawaiEksternal = async (payload) => {
  const { data } = await api.post('pegawai/eksternal', payload);
  return data;
};
