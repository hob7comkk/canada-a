import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/login')) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("userType");
      sessionStorage.removeItem("user");
      toast.error("Session expired. Please login again.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    }

    if (!error.config?.url?.includes('/login')) {
      const message = error.response?.data?.message || "An error occurred";
      if (error.response?.status !== 403) {
        toast.error(message);
      }
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  adminLogin: (credentials) => {
    return api.post("/auth/admin/login", credentials);
  },
  adminLogout: () => api.post("/auth/admin/logout"),
  getAdminProfile: () => api.get("/auth/admin/profile"),
  updateAdminProfile: (data) => api.patch("/auth/admin/profile", data),
  changeAdminPassword: (data) => api.patch("/auth/admin/change-password", data),

  clientLogin: (credentials) => {
    return api.post("/auth/client/login", credentials);
  },
  clientVerify: (data) => api.post("/clients/verify", data),
  clientVerifyWithoutLogin: (data) => api.post("/clients/verify-without-login", data),
  clientLogout: () => api.post("/client/logout"),
  getClientProfile: () => api.get("/client/profile"),
  getClientStatus: () => api.get("/client/status"),
};

export const adminAPI = {
  getClients: (params) => api.get("/clients", { params }),
  getClient: (id) => api.get(`/clients/${id}`),
  createClient: (data) => api.post("/clients", data),
  updateClient: (id, data) => api.put(`/clients/${id}`, data),
  updateClientStatus: (id, data) => api.patch(`/clients/${id}/status`, data),
  deleteClient: (id) => api.delete(`/clients/${id}`),
  getClientStats: () => api.get("/clients/stats"),

  getFamilyMembers: (clientId) => api.get(`/clients/${clientId}/family`),
  getFamilyMember: (clientId, id) =>
    api.get(`/clients/${clientId}/family/${id}`),
  addFamilyMember: (clientId, data) =>
    api.post(`/clients/${clientId}/family`, data),
  updateFamilyMember: (clientId, id, data) =>
    api.patch(`/clients/${clientId}/family/${id}`, data),
  deleteFamilyMember: (clientId, id) =>
    api.delete(`/clients/${clientId}/family/${id}`),
  getFamilyStats: (clientId) => api.get(`/clients/${clientId}/family/stats`),

  getDocuments: (clientId, params) =>
    api.get(`/clients/${clientId}/documents`, { params }),
  getDocument: (clientId, id) =>
    api.get(`/clients/${clientId}/documents/${id}`),
  uploadDocument: (clientId, formData) =>
    api.post(`/clients/${clientId}/documents`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateDocument: (clientId, id, data) =>
    api.patch(`/clients/${clientId}/documents/${id}`, data),
  deleteDocument: (clientId, id, permanent = false) =>
    api.delete(`/clients/${clientId}/documents/${id}`, {
      params: { permanent },
    }),
  restoreDocument: (clientId, id) =>
    api.patch(`/clients/${clientId}/documents/${id}/restore`),
  getDocumentStats: (clientId) =>
    api.get(`/clients/${clientId}/documents/stats`),
};

export const familyAPI = {
  create: (data) => api.post(`/family-members`, data),
  update: (id, data) => api.put(`/family-members/${id}`, data),
  listByClient: (clientId) => api.get(`/family-members/client/${clientId}`),
  get: (id) => api.get(`/family-members/${id}`),
  getMember: (id) => api.get(`/family-members/${id}`),
  delete: (id) => api.delete(`/family-members/${id}`),
  deleteDocument: (memberId, index) => api.delete(`/family-members/${memberId}/documents/${index}`),
  updateDocument: (memberId, index, data) => api.patch(`/family-members/${memberId}/documents/${index}`, data),
  uploadFiles: (memberId, payload) =>
    api.put(`/family-members/upload/${memberId}`, payload, {
      headers: { "Content-Type": "application/json" },
    }),
};

export const clientStatementAPI = {
  create: (clientId, data) => api.post(`/client-statements/${clientId}`, data),
  update: (clientId, data) => api.post(`/client-statements/${clientId}`, data),
  get: (clientId) => api.get(`/client-statements/${clientId}`),
  
  getAll: () => api.get("/client-statements"),
  
  delete: (clientId) => api.delete(`/client-statements/${clientId}`),
};

export const clientAPI = {
  getAll: (page = 1) => api.get(`/clients?page=${page}`),
  get: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post("/clients", data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
};

export const stagesAPI = {
  getClientStages: (clientId) => api.get(`/stages/client/${clientId}`),
  updateStageCustomDescription: (stageId, customDescription) => 
    api.put(`/stages/${stageId}/custom-description`, { customDescription }),
  getStageTemplates: () => api.get('/stages/templates'),
  updateStageDetails: (stageId, details) => api.put(`/stages/${stageId}/details`, details),
  updateStageStatus: (stageId, status) => api.put(`/stages/${stageId}/status`, { status: status }),
};

export const healthAPI = {
  check: () => api.get("/health"),
};

export default api;
