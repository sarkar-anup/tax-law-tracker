// API service for communicating with the backend
import { API_BASE_URL } from '../utils/constants';

class ApiService {
    constructor() {
        this.baseUrl = API_BASE_URL;
        this.userId = null;
    }

    setUserId(userId) {
        this.userId = userId;
    }

    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...(this.userId && { 'X-User-Id': this.userId }),
            ...options.headers
        };

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Request failed' }));
            throw new Error(error.error || error.message || 'Request failed');
        }

        return response.json();
    }

    // Auth
    async getUsers() {
        return this.request('/auth/users');
    }

    async login(userId, userType) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ userId, userType })
        });
    }

    async logout() {
        return this.request('/auth/logout', { method: 'POST' });
    }

    // Users
    async getAllUsers() {
        return this.request('/users');
    }

    async getSupportContacts() {
        return this.request('/users/support');
    }

    async getCurrentUser() {
        return this.request('/users/me');
    }

    // Changes
    async getChanges(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.request(`/changes?${query}`);
    }

    async getStats(view = 'all') {
        return this.request(`/changes/stats?view=${view}`);
    }

    async getReviewQueue(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.request(`/changes/review-queue?${query}`);
    }

    async getTracker(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.request(`/changes/tracker?${query}`);
    }

    async getChange(id) {
        return this.request(`/changes/${id}`);
    }

    async getChangeHistory(id) {
        return this.request(`/changes/${id}/history`);
    }

    async createChange(data) {
        return this.request('/changes', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async updateChange(id, data) {
        return this.request(`/changes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async approveChange(id) {
        return this.request(`/changes/${id}/approve`, { method: 'POST' });
    }

    async rejectChange(id, reason) {
        return this.request(`/changes/${id}/reject`, {
            method: 'POST',
            body: JSON.stringify({ reason })
        });
    }

    async shareChange(id, recipientIds) {
        return this.request(`/changes/${id}/share`, {
            method: 'POST',
            body: JSON.stringify({ recipientIds })
        });
    }

    // Subscriptions
    async getSubscription() {
        return this.request('/subscriptions');
    }

    async updateSubscription(data) {
        return this.request('/subscriptions', {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
}

export const api = new ApiService();
export default api;
