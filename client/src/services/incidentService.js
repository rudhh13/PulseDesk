import api from './api';

export const incidentService = {
  getIncidents: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        params.append(key, filters[key]);
      }
    });
    const response = await api.get(`/incidents?${params}`);
    return response.data;
  },

  getIncidentById: async (id) => {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
  },

  createIncident: async (incidentData) => {
    const response = await api.post('/incidents', incidentData);
    return response.data;
  },

  updateIncident: async (id, incidentData) => {
    const response = await api.put(`/incidents/${id}`, incidentData);
    return response.data;
  },

  deleteIncident: async (id) => {
    const response = await api.delete(`/incidents/${id}`);
    return response.data;
  },

  getComments: async (incidentId) => {
    const response = await api.get(`/incidents/${incidentId}/comments`);
    return response.data;
  },

  addComment: async (incidentId, content) => {
    const response = await api.post(`/incidents/${incidentId}/comments`, { content });
    return response.data;
  },
};
