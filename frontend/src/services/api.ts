// API Service Layer for Compass Bank Frontend
const API_BASE = "/api";

export interface AuthResponse {
  token: string;
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  nationalId: string;
  role?: string;
}

// Auth API
export const authAPI = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials)
    });
    if (!response.ok) throw new Error("Login failed");
    return response.json();
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Registration failed");
    return response.json();
  }
};

// Leasing API
export const leasingAPI = {
  getAvailableVehicles: async () => {
    const response = await fetch(`${API_BASE}/leasing/vehicles`);
    if (!response.ok) throw new Error("Failed to fetch vehicles");
    return response.json();
  },

  submitLeaseRequest: async (data: any) => {
    const response = await fetch(`${API_BASE}/leasing/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to submit lease request");
    return response.json();
  },

  getLeaseRequests: async () => {
    const response = await fetch(`${API_BASE}/leasing/requests`);
    if (!response.ok) throw new Error("Failed to fetch lease requests");
    return response.json();
  }
};

// Loan API
export const loanAPI = {
  calculateRiskScore: async (data: any) => {
    const response = await fetch(`${API_BASE}/loans/risk-score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to calculate risk score");
    return response.json();
  },

  submitLoanApplication: async (data: any) => {
    const response = await fetch(`${API_BASE}/loans/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to submit loan application");
    return response.json();
  },

  getLoanApplications: async () => {
    const response = await fetch(`${API_BASE}/loans/applications`);
    if (!response.ok) throw new Error("Failed to fetch loan applications");
    return response.json();
  }
};

// Document API
export const documentAPI = {
  uploadDocument: async (file: File, documentType: string, userId?: number) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", documentType);
    if (userId) formData.append("userId", userId.toString());

    const response = await fetch(`${API_BASE}/documents/upload`, {
      method: "POST",
      body: formData
    });
    if (!response.ok) throw new Error("Failed to upload document");
    return response.json();
  },

  getDocuments: async () => {
    const response = await fetch(`${API_BASE}/documents`);
    if (!response.ok) throw new Error("Failed to fetch documents");
    return response.json();
  },

  deleteDocument: async (documentId: number) => {
    const response = await fetch(`${API_BASE}/documents/${documentId}`, {
      method: "DELETE"
    });
    if (!response.ok) throw new Error("Failed to delete document");
    return response.json();
  }
};

// Account API
export const accountAPI = {
  getAccounts: async () => {
    const response = await fetch(`${API_BASE}/accounts`);
    if (!response.ok) throw new Error("Failed to fetch accounts");
    return response.json();
  },

  getAccountDetails: async (accountId: number) => {
    const response = await fetch(`${API_BASE}/accounts/${accountId}`);
    if (!response.ok) throw new Error("Failed to fetch account details");
    return response.json();
  },

  getTransactions: async (accountId: number) => {
    const response = await fetch(`${API_BASE}/accounts/${accountId}/transactions`);
    if (!response.ok) throw new Error("Failed to fetch transactions");
    return response.json();
  }
};

// User API
export const userAPI = {
  getProfile: async () => {
    const response = await fetch(`${API_BASE}/users/profile`);
    if (!response.ok) throw new Error("Failed to fetch profile");
    return response.json();
  },

  updateProfile: async (data: any) => {
    const response = await fetch(`${API_BASE}/users/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Failed to update profile");
    return response.json();
  },

  verifyEmail: async (email: string, code: string) => {
    const response = await fetch(`${API_BASE}/users/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code })
    });
    if (!response.ok) throw new Error("Email verification failed");
    return response.json();
  }
};

// Admin API
export const adminAPI = {
  getDashboardStats: async () => {
    const response = await fetch(`${API_BASE}/admin/stats`);
    if (!response.ok) throw new Error("Failed to fetch admin stats");
    return response.json();
  },

  getUsers: async () => {
    const response = await fetch(`${API_BASE}/users`);
    if (!response.ok) throw new Error("Failed to fetch users");
    return response.json();
  },

  updateUserRole: async (userId: number, role: string) => {
    const response = await fetch(`${API_BASE}/users/${userId}/role`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role })
    });
    if (!response.ok) throw new Error("Failed to update user role");
    return response.json();
  },

  getLoanReviews: async () => {
    const response = await fetch(`${API_BASE}/admin/loans`);
    if (!response.ok) throw new Error("Failed to fetch loan reviews");
    return response.json();
  },

  getAlerts: async () => {
    const response = await fetch(`${API_BASE}/admin/alerts`);
    if (!response.ok) throw new Error("Failed to fetch alerts");
    return response.json();
  }
};

// Notification API
export const notificationAPI = {
  getNotifications: async () => {
    const response = await fetch(`${API_BASE}/notifications`);
    if (!response.ok) throw new Error("Failed to fetch notifications");
    return response.json();
  },

  markAsRead: async (notificationId: number) => {
    const response = await fetch(`${API_BASE}/notifications/${notificationId}/read`, {
      method: "PUT"
    });
    if (!response.ok) throw new Error("Failed to mark notification as read");
    return response.json();
  }
};

// Fraud Alert API
export const fraudAPI = {
  getAlerts: async () => {
    const response = await fetch(`${API_BASE}/fraud/alerts`);
    if (!response.ok) throw new Error("Failed to fetch fraud alerts");
    return response.json();
  },

  getAlertDetails: async (alertId: number) => {
    const response = await fetch(`${API_BASE}/fraud/alerts/${alertId}`);
    if (!response.ok) throw new Error("Failed to fetch alert details");
    return response.json();
  }
};

// Portal API (for workspace/admin panel)
export const portalAPI = {
  getWorkspaceData: async () => {
    const response = await fetch(`${API_BASE}/portal/workspace`);
    if (!response.ok) throw new Error("Failed to fetch workspace data");
    return response.json();
  },

  getClientPortal: async (clientId: number) => {
    const response = await fetch(`${API_BASE}/portal/clients/${clientId}`);
    if (!response.ok) throw new Error("Failed to fetch client portal");
    return response.json();
  },

  getHomeData: async () => {
    const response = await fetch(`${API_BASE}/portal/home`);
    if (!response.ok) throw new Error("Failed to fetch home data");
    return response.json();
  }
};
