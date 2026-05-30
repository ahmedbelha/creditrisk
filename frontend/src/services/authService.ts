// Authentication Service with Proper JWT Handling
const API_BASE = "/api";
const TOKEN_KEY = "compass_auth_token";
const USER_KEY = "compass_auth_user";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  nationalId: string;
}

export interface AuthResponse {
  token: string;
  refreshToken?: string;
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface RegisterResponse {
  message: string;
}

export class AuthService {
  // Get stored token
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  // Get stored user
  getUser(): User | null {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUser();
  }

  // Get auth header for API requests
  getAuthHeader() {
    const token = this.getToken();
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  // Login
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      throw new Error(await this.extractErrorMessage(response, "Login failed"));
    }

    const data: AuthResponse = await response.json();
    this.saveAuth(data);
    return data;
  }

  // Register
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData)
    });

    if (!response.ok) {
      throw new Error(await this.extractErrorMessage(response, "Registration failed"));
    }
    return response.json();
  }

  // Save auth data
  saveAuth(data: AuthResponse | { token: string; id: number; name: string; email: string; role: string }) {
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify({
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role
    }));
  }

  // Logout
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  // Forgot password request
  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    if (!response.ok) {
      throw new Error("Failed to send reset email");
    }

    return response.json();
  }

  // Reset password
  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password })
    });

    if (!response.ok) {
      throw new Error("Failed to reset password");
    }

    return response.json();
  }

  // Verify email
  async verifyEmail(token: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE}/auth/verify-email?token=${encodeURIComponent(token)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
      throw new Error(await this.extractErrorMessage(response, "Failed to verify email"));
    }

    return response.json();
  }

  async resendVerification(email: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE}/auth/resend-verification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    if (!response.ok) {
      throw new Error(await this.extractErrorMessage(response, "Failed to resend verification email"));
    }

    return response.json();
  }

  private async extractErrorMessage(response: Response, fallback: string): Promise<string> {
    try {
      const error = await response.json();
      return error?.message || error?.error || fallback;
    } catch {
      return fallback;
    }
  }
}

const authServiceInstance = new AuthService();
export default authServiceInstance;
