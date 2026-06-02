import axios from 'axios';

// ✅ Correct base URL handling
const API_BASE_URL = import.meta.env.PROD
  ? 'https://main-project-server-6.onrender.com/api'
  : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// ✅ Attach access token
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('cc_access_token');
  if (token) {
    cfg.headers.Authorization = `Bearer ${token}`;
  }
  return cfg;
});

// ✅ Handle 401 + refresh token
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;

    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;

      try {
        const refresh = localStorage.getItem('cc_refresh_token');
        if (!refresh) throw new Error('No refresh token');

        // ✅ IMPORTANT: use api instance (not axios)
        const { data } = await api.post('/auth/refresh', {
          refreshToken: refresh,
        });

        localStorage.setItem('cc_access_token', data.accessToken);
        localStorage.setItem('cc_refresh_token', data.refreshToken);

        original.headers.Authorization = `Bearer ${data.accessToken}`;

        return api(original);
      } catch (error) {
        localStorage.clear();
        window.location.href = '/login';
      }
    }

    return Promise.reject(err);
  }
);


// ================= APIs =================

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  refresh:  (data) => api.post('/auth/refresh', data),
  logout:   ()     => api.post('/auth/logout'),
  getMe:    ()     => api.get('/auth/me'),
};

export const usersAPI = {
  getAll:  (params) => api.get('/users', { params }),
  getById: (id)     => api.get(`/users/${id}`),
  create:  (data)   => api.post('/users', data),
  update:  (id, d)  => api.put(`/users/${id}`, d),
  delete:  (id)     => api.delete(`/users/${id}`),
  updateLeaveBalance: (id, d) =>
    api.patch(`/users/${id}/leave-balance`, d),
};

export const leavesAPI = {
  getAll:  (params) => api.get('/leaves', { params }),
  getById: (id)     => api.get(`/leaves/${id}`),
  create:  (data)   => api.post('/leaves', data),
  review:  (id, d)  => api.put(`/leaves/${id}/review`, d),
  delete:  (id)     => api.delete(`/leaves/${id}`),
  update:  (id, d)  => api.put(`/leaves/${id}/review`, d),
};

export const ticketsAPI = {
  getAll:     (params) => api.get('/tickets', { params }),
  getById:    (id)     => api.get(`/tickets/${id}`),
  create:     (data)   => api.post('/tickets', data),
  update:     (id, d)  => api.put(`/tickets/${id}`, d),
  delete:     (id)     => api.delete(`/tickets/${id}`),
  addComment: (id, d)  => api.post(`/tickets/${id}/comments`, d),
};

export const appointmentsAPI = {
  getAll:  (params) => api.get('/appointments', { params }),
  getById: (id)     => api.get(`/appointments/${id}`),
  create:  (data)   => api.post('/appointments', data),
  update:  (id, d)  => api.put(`/appointments/${id}`, d),
  delete:  (id)     => api.delete(`/appointments/${id}`),
};

export const dashboardAPI = {
  getEmployee: () => api.get('/dashboard/employee'),
  getAdmin:    () => api.get('/dashboard/admin'),
};

export const counselorsAPI = {
  getAll: (p) => api.get('/counselors', { params: p }),
};

export const resourcesAPI = {
  getAll: (p) => api.get('/resources', { params: p }),
};

export const announcementsAPI = {
  getAll:  ()     => api.get('/announcements'),
  create:  (data) => api.post('/announcements', data),
  delete:  (id)   => api.delete(`/announcements/${id}`),
};

export const attendanceAPI = {
  getAll: (p) => api.get('/attendance', { params: p }),
};

export const analyticsAPI = {
  getOverview: () => api.get('/dashboard/admin'),
};

export const enumsAPI = {
  getAll: () => api.get('/enums'),
};

export default api;
