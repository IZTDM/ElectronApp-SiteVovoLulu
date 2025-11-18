const { contextBridge, ipcRenderer } = require("electron");

const API_URL = "http://localhost:3000/api";

async function api(path, method = "GET", body = null) {
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${API_URL}${path}`, opts);
  return res.json();
}

contextBridge.exposeInMainWorld("backend", {
  getProdutos: () => api("/produto"),
  getProduto: (id) => api(`/produto/${id}`),
  addProduto: (data) => api("/produto", "POST", data),
  updateProduto: (id, data) => api(`/produto/${id}`, "PUT", data),
  deleteProduto: (id) => api(`/produto/${id}`, "DELETE"),

  getBebidas: () => api("/bebidas"),
  getBebida: (id) => api(`/bebidas/${id}`),
  addBebida: (data) => api("/bebidas", "POST", data),
  updateBebida: (id, data) => api(`/bebidas/${id}`, "PUT", data),
  deleteBebida: (id) => api(`/bebidas/${id}`, "DELETE"),


  getCombos: () => api("/combos"),
  getCombo: (id) => api(`/combos/${id}`),
  addCombo: (data) => api("/combos", "POST", data),
  updateCombo: (id, data) => api(`/combos/${id}`, "PUT", data),
  deleteCombo: (id) => api(`/combos/${id}`, "DELETE"),

  getDisponiveis: () => api("/disponiveis"),
  deixarDisponivel: (data) => api("/disponiveis", "POST", data),
  removerDisponibilidade: (id) => api(`/disponiveis/${id}`, "DELETE"),

  selectImage: () => ipcRenderer.invoke("select-image"),
  uploadImg: (data) => api("/upload", "POST", data)
});
