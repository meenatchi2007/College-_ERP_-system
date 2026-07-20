import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({ baseURL: BASE, headers: { 'Content-Type': 'application/json' } });

/** GET    /api/leaves          — fetch all (optional ?registerNumber=&status=) */
export const getLeaves = (params = {}) => api.get('/api/leaves', { params });

/** POST   /api/leaves          — create a new leave request */
export const createLeave = (data) => api.post('/api/leaves', data);

/** GET    /api/leaves/:id      — fetch single leave by ID */
export const getLeaveById = (id) => api.get(`/api/leaves/${id}`);

/** PUT    /api/leaves/:id      — full edit of a leave request */
export const updateLeave = (id, data) => api.put(`/api/leaves/${id}`, data);

/** PATCH  /api/leaves/:id      — update status only (Approve / Reject) */
export const updateLeaveStatus = (id, status) => api.patch(`/api/leaves/${id}`, { status });

/** DELETE /api/leaves/:id      — delete a leave request */
export const deleteLeave = (id) => api.delete(`/api/leaves/${id}`);
