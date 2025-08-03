// Secure authentication utilities
// Avoids localStorage for JWT tokens to prevent XSS attacks

interface AuthToken {
  token: string;
  expiresAt: number;
}

class SecureAuth {
  private static instance: SecureAuth;
  private inMemoryToken: string | null = null;
  private tokenExpiry: number | null = null;

  private constructor() {}

  static getInstance(): SecureAuth {
    if (!SecureAuth.instance) {
      SecureAuth.instance = new SecureAuth();
    }
    return SecureAuth.instance;
  }

  // Store token in memory (most secure for SPA)
  setToken(token: string, expiresIn?: number): void {
    this.inMemoryToken = token;
    
    // Set expiry time (default 1 hour if not provided)
    const expiryTime = expiresIn ? Date.now() + (expiresIn * 1000) : Date.now() + (60 * 60 * 1000);
    this.tokenExpiry = expiryTime;
    
    // Also store in sessionStorage as backup (cleared when tab closes)
    try {
      sessionStorage.setItem('authToken', token);
      sessionStorage.setItem('tokenExpiry', expiryTime.toString());
    } catch (error) {
      console.warn('Failed to store token in sessionStorage:', error);
    }
  }

  // Get token from memory or sessionStorage
  getToken(): string | null {
    // Check if token is expired
    if (this.tokenExpiry && Date.now() > this.tokenExpiry) {
      this.clearToken();
      return null;
    }

    // Return from memory if available
    if (this.inMemoryToken) {
      return this.inMemoryToken;
    }

    // Fallback to sessionStorage
    try {
      const storedToken = sessionStorage.getItem('authToken');
      const storedExpiry = sessionStorage.getItem('tokenExpiry');
      
      if (storedToken && storedExpiry) {
        const expiry = parseInt(storedExpiry);
        if (Date.now() < expiry) {
          this.inMemoryToken = storedToken;
          this.tokenExpiry = expiry;
          return storedToken;
        } else {
          // Clear expired token
          this.clearToken();
        }
      }
    } catch (error) {
      console.warn('Failed to retrieve token from sessionStorage:', error);
    }

    return null;
  }

  // Clear token from all storage locations
  clearToken(): void {
    this.inMemoryToken = null;
    this.tokenExpiry = null;
    
    try {
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('tokenExpiry');
    } catch (error) {
      console.warn('Failed to clear token from sessionStorage:', error);
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  // Get authorization header for API calls
  getAuthHeader(): string | null {
    const token = this.getToken();
    return token ? `Bearer ${token}` : null;
  }
}

export const secureAuth = SecureAuth.getInstance(); 