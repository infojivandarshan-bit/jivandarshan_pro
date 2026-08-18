import api from './api';

/**
 * Program API Service
 * Handles all API calls related to programs
 */

const programApi = {
    // ========== ADMIN APIs ==========

    /**
     * Get all programs (admin)
     */
    getAllPrograms: async (filters = {}) => {
        const params = {};
        if (filters.isActive !== undefined) {
            params.isActive = filters.isActive;
        }
        if (filters.code) {
            params.code = filters.code;
        }
        const response = await api.get('/admin/programs', { params });
        return response.data;
    },

    /**
     * Get single program by ID (admin)
     */
  getProgramById: async (id, activeLang) => {
    const response = await api.get(`/admin/programs/${id}`, {
        params: {
            lang: activeLang
        }
    });

    return response.data;
},

    /**
     * Create new program
     */
    createProgram: async (programData) => {
        const response = await api.post('/admin/programs', programData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    /**
     * Update program
     */
    updateProgram: async (id, programData) => {
        const response = await api.put(`/admin/programs/${id}`, programData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    /**
     * Toggle program status
     */
    toggleProgramStatus: async (id) => {
        const response = await api.patch(`/admin/programs/${id}/status`);
        return response.data;
    },

    /**
     * Delete program
     */
    deleteProgram: async (id) => {
        const response = await api.delete(`/admin/programs/${id}`);
        return response.data;
    },

    /**
     * Resolve price for specific criteria
     */
    resolvePrice: async (id, criteria) => {
        const params = {
            durationDays: criteria.durationDays,
            stayType: criteria.stayType,
        };
        if (criteria.pax) {
            params.pax = criteria.pax;
        }
        const response = await api.get(`/admin/programs/${id}/price`, { params });
        return response.data;
    },

    /**
     * Get available durations for a program
     */
    getAvailableDurations: async (id) => {
        const response = await api.get(`/admin/programs/${id}/durations`);
        return response.data;
    },

    /**
     * Get available stay types for a program and duration
     */
    getAvailableStayTypes: async (id, durationDays) => {
        const response = await api.get(`/admin/programs/${id}/stay-types`, {
            params: { durationDays },
        });
        return response.data;
    },

    // ========== PUBLIC/SITE APIs ==========

    /**
     * Get all active programs (public)
     */
    getActivePrograms: async (lang = 'en') => {
        const response = await api.get(`/site/programs?lang=${lang}`);
        return response.data;
    },

    /**
     * Get single program by ID (public)
     */
    getPublicProgramById: async (id) => {
        const response = await api.get(`/site/programs/${id}`);
        return response.data;
    },

    /**
     * Get program by code (public)
     */
    getPublicProgramByCode: async (code,lang = 'en') => {
        const response = await api.get(`/site/programs/code/${code}?lang=${lang}`);
        return response.data;
    },

    /**
     * Resolve price for specific criteria (public)
     */
    resolvePublicPrice: async (id, criteria,lang = 'en') => {
        const params = {
            durationDays: criteria.durationDays,
            stayType: criteria.stayType,
            lang,
        };
        if (criteria.pax) {
            params.pax = criteria.pax;
        }
        if (criteria.isAc !== undefined) {
            params.isAc = criteria.isAc;
        }
        const response = await api.get(`/site/programs/${id}/price`, { params });
        return response.data;
    },

    /**
     * Get available durations for a program (public)
     */
    getPublicAvailableDurations: async (id) => {
        const response = await api.get(`/site/programs/${id}/durations`);
        return response.data;
    },

    /**
     * Get available stay types for a program and duration (public)
     */
    getPublicAvailableStayTypes: async (id, durationDays, lang = 'en') => {
        const response = await api.get(`/site/programs/${id}/stay-types`, {
            params: {
                 durationDays,
                lang
             },
        });
        return response.data;
    },
};
export default programApi;
