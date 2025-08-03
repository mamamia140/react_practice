import { secureAuth } from './auth';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  status: number;
}

class SecureApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = 'https://localhost:8443/api') {
    this.baseUrl = baseUrl;
  }

  // Make authenticated API calls
  async authenticatedRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = secureAuth.getToken();
    
    if (!token) {
      return {
        error: 'No authentication token available',
        status: 401
      };
    }

    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle token expiration
        if (response.status === 401) {
          secureAuth.clearToken();
        }
        
        return {
          error: data.message || `Request failed with status ${response.status}`,
          status: response.status,
        };
      }

      return {
        data,
        status: response.status,
      };
    } catch (error) {
      console.error('API request failed:', error);
      return {
        error: 'Network error. Please check your connection.',
        status: 0,
      };
    }
  }

  // Make unauthenticated API calls (for login/register)
  async publicRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.message || `Request failed with status ${response.status}`,
          status: response.status,
        };
      }

      return {
        data,
        status: response.status,
      };
    } catch (error) {
      console.error('API request failed:', error);
      return {
        error: 'Network error. Please check your connection.',
        status: 0,
      };
    }
  }
}

export const apiClient = new SecureApiClient(); 