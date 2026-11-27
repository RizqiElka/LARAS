import api from "./api";

export const getPengguna = async (params = {}) => {
  const { data } = await api.get("pengguna", { params });
  return data;
};

export const updateRolePengguna = async (payload) => {
  const { data } = await api.post("pengguna/role", payload);
  return data;
};

export const syncPengguna = async () => {
  const { data } = await api.post("pengguna/sync");
  return data;
};

export const postPengguna = async (payload) => {
  const { data } = await api.post("pengguna", payload);
  return data;
};

export const updatePengguna = async (id, payload) => {
  const { data } = await api.put(`pengguna/${id}`, payload);
  return data;
};

export const deletePengguna = async (id) => {
  const { data } = await api.delete(`pengguna/${id}`);
  return data;
};
