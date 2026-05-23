// API utility functions with error handling and caching

// Use relative URLs for API calls (works with any port)
const API_BASE = '';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  // Remove Content-Type for FormData
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  try {
    const url = `${API_BASE}${endpoint}`;
    const fullUrl = typeof window !== 'undefined' ? new URL(url, window.location.origin).href : url;
    console.log('API Request:', fullUrl, config.method || 'GET');
    
    const response = await fetch(fullUrl, config);
    
    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    let data;
    
    if (contentType && contentType.includes('application/json')) {
      try {
        data = await response.json();
      } catch (jsonError) {
        const text = await response.text();
        throw new ApiError(`Invalid JSON response: ${text.substring(0, 200)}`, response.status);
      }
    } else {
      const text = await response.text();
      throw new ApiError(`Server returned non-JSON response (${response.status}): ${text.substring(0, 200)}`, response.status);
    }

    if (!response.ok) {
      throw new ApiError(data.error || `Request failed with status ${response.status}`, response.status);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    // More specific error messages
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      const currentUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
      throw new ApiError(`Cannot connect to server at ${currentUrl}. Make sure the development server is running. Error: ${error.message}`, 0);
    }
    
    console.error('API Request Error:', error);
    throw new ApiError(error.message || 'Network error. Please check your connection and try again.', 0);
  }
}

// Auth API
export const authApi = {
  register: (data) => apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  login: (data) => apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// Missing Child API
export const missingChildApi = {
  register: (formData) => apiRequest('/api/missing/register', {
    method: 'POST',
    body: formData,
  }),
};

// Found Child API
export const foundChildApi = {
  register: (formData) => apiRequest('/api/found/register', {
    method: 'POST',
    body: formData,
  }),
};

// Notification API
export const notificationApi = {
  subscribe: (subscription) => apiRequest('/api/notifications/subscribe', {
    method: 'POST',
    body: JSON.stringify(subscription),
  }),
  
  getVapidKey: () => apiRequest('/api/vapid-public-key'),
};

// Location API
export const locationApi = {
  update: (location) => apiRequest('/api/location/update', {
    method: 'POST',
    body: JSON.stringify(location),
  }),
};

// Stats API
export const statsApi = {
  getStats: () => apiRequest('/api/stats'),
};

// Children API
export const childrenApi = {
  getAll: (status = 'all') => apiRequest(`/api/children?status=${status}`),
};

