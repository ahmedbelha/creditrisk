// Comprehensive API Service Layer for Compass Bank Platform
// Handles all backend communication with proper error handling and response formatting

import authService from "./authService";

const API_BASE = "/api";

// ============================================================================
// ERROR HANDLING & UTILITIES
// ============================================================================

export class APIError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public data?: any
  ) {
    super(message);
    this.name = "APIError";
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: response.statusText };
    }
    
    throw new APIError(
      response.status,
      errorData.code || "ERROR",
      errorData.message || errorData.error || `API Error: ${response.status}`,
      errorData
    );
  }

  try {
    return await response.json();
  } catch {
    return {} as T;
  }
}

function getAuthHeaders(): HeadersInit {
  const authHeader = authService.getAuthHeader();
  if (import.meta.env.DEV && import.meta.env.VITE_DEBUG_AUTH === "true") {
    const token = authService.getToken();
    const hasAuth = !!authHeader.Authorization;
    console.log(
      "[DEBUG-API] Auth Headers - Token present:", !!token,
      "| Authorization header:", hasAuth,
      "| Header value:", hasAuth ? "Bearer " + (token?.substring(0, 10) || "").padEnd(13, "*") : "NONE"
    );
  }
  return {
    "Content-Type": "application/json",
    ...authHeader
  };
}

// ============================================================================
// AUTHENTICATION ENDPOINTS
// ============================================================================

export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    return handleResponse(response);
  },

  register: async (name: string, email: string, password: string, nationalId: string) => {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, nationalId, role: "CLIENT" })
    });
    return handleResponse(response);
  },

  forgotPassword: async (email: string) => {
    const response = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ email })
    });
    return handleResponse(response);
  },

  resetPassword: async (token: string, newPassword: string) => {
    const response = await fetch(`${API_BASE}/auth/reset-password`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ token, newPassword })
    });
    return handleResponse(response);
  },

  verifyEmail: async (token: string) => {
    const response = await fetch(`${API_BASE}/auth/verify-email?token=${encodeURIComponent(token)}`, {
      method: "GET",
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  refreshToken: async () => {
    const response = await fetch(`${API_BASE}/auth/refresh-token`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// ============================================================================
// BANK ACCOUNT ENDPOINTS
// ============================================================================

export const bankAccountService = {
  getAll: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/accounts?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getById: async (id: number) => {
    const response = await fetch(`${API_BASE}/accounts/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  create: async (accountData: any) => {
    const response = await fetch(`${API_BASE}/accounts`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(accountData)
    });
    return handleResponse(response);
  },

  update: async (id: number, accountData: any) => {
    const response = await fetch(`${API_BASE}/accounts/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(accountData)
    });
    return handleResponse(response);
  },

  delete: async (id: number) => {
    const response = await fetch(`${API_BASE}/accounts/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getBalance: async (id: number) => {
    const response = await fetch(`${API_BASE}/accounts/${id}/balance`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Legacy methods for compatibility
  async getAccounts() {
    return this.getAll();
  },

  async getAccount(accountId: number) {
    return this.getById(accountId);
  },

  async createAccount(data: any) {
    return this.create(data);
  },

  async updateAccount(accountId: number, data: any) {
    return this.update(accountId, data);
  },

  async deleteAccount(accountId: number) {
    return this.delete(accountId);
  }
};

// ============================================================================
// TRANSACTION ENDPOINTS
// ============================================================================

export const transactionService = {
  getAll: async (page = 0, size = 20, accountId?: number) => {
    let url = `${API_BASE}/transactions?page=${page}&size=${size}`;
    if (accountId) url += `&accountId=${accountId}`;
    
    const response = await fetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getById: async (id: number) => {
    const response = await fetch(`${API_BASE}/transactions/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  transfer: async (fromAccountId: number, toAccountId: number, amount: number, description: string) => {
    const response = await fetch(`${API_BASE}/transactions/transfer`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ fromAccountId, toAccountId, amount, description })
    });
    return handleResponse(response);
  },

  payment: async (fromAccountId: number, recipientAccount: string, amount: number, description: string) => {
    const response = await fetch(`${API_BASE}/transactions/payment`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ fromAccountId, recipientAccount, amount, description })
    });
    return handleResponse(response);
  },

  filter: async (startDate: string, endDate: string, minAmount?: number, maxAmount?: number, type?: string) => {
    let url = `${API_BASE}/transactions/filter?startDate=${startDate}&endDate=${endDate}`;
    if (minAmount) url += `&minAmount=${minAmount}`;
    if (maxAmount) url += `&maxAmount=${maxAmount}`;
    if (type) url += `&type=${type}`;
    
    const response = await fetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getReceipt: async (id: number) => {
    const response = await fetch(`${API_BASE}/transactions/${id}/receipt`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Legacy methods for compatibility
  async getTransactions(accountId: number, limit: number = 50) {
    return this.getAll(0, limit, accountId);
  },

  async getTransaction(transactionId: number) {
    return this.getById(transactionId);
  }
};

// ============================================================================
// CARD ENDPOINTS
// ============================================================================

export const cardService = {
  getAll: async () => {
    const response = await fetch(`${API_BASE}/cards`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getById: async (id: number) => {
    const response = await fetch(`${API_BASE}/cards/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  create: async (cardData: any) => {
    const response = await fetch(`${API_BASE}/cards`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(cardData)
    });
    return handleResponse(response);
  },

  update: async (id: number, cardData: any) => {
    const response = await fetch(`${API_BASE}/cards/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(cardData)
    });
    return handleResponse(response);
  },

  updateStatus: async (id: number, status: "ACTIVE" | "BLOCKED" | "EXPIRED") => {
    const response = await fetch(`${API_BASE}/cards/${id}/status`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(response);
  },

  delete: async (id: number) => {
    const response = await fetch(`${API_BASE}/cards/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getTransactions: async (id: number, page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/cards/${id}/transactions?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  changePIN: async (id: number, newPIN: string) => {
    const response = await fetch(`${API_BASE}/cards/${id}/pin`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ pin: newPIN })
    });
    return handleResponse(response);
  },

  // Legacy methods
  async getCards() {
    return this.getAll();
  },

  async getCard(cardId: number) {
    return this.getById(cardId);
  },

  async createCard(data: any) {
    return this.create(data);
  },

  async toggleCardStatus(cardId: number, status: 'ACTIVE' | 'BLOCKED') {
    return this.updateStatus(cardId, status);
  }
};

// ============================================================================
// LOAN APPLICATION ENDPOINTS
// ============================================================================

export const loanService = {
  getAll: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/loans?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getById: async (id: number) => {
    const response = await fetch(`${API_BASE}/loans/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  create: async (loanData: any) => {
    const response = await fetch(`${API_BASE}/loans`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(loanData)
    });
    return handleResponse(response);
  },

  update: async (id: number, loanData: any) => {
    const response = await fetch(`${API_BASE}/loans/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(loanData)
    });
    return handleResponse(response);
  },

  getOffer: async (id: number) => {
    const response = await fetch(`${API_BASE}/loans/${id}/offer`, {
      method: "POST",
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  approve: async (id: number, comment?: string) => {
    const response = await fetch(`${API_BASE}/loans/${id}/approve`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ comment })
    });
    return handleResponse(response);
  },

  reject: async (id: number, reason: string) => {
    const response = await fetch(`${API_BASE}/loans/${id}/reject`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason })
    });
    return handleResponse(response);
  },

  calculate: async (amount: number, tenure: number, interestRate: number) => {
    const response = await fetch(`${API_BASE}/loans/calculate`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ amount, tenure, interestRate })
    });
    return handleResponse(response);
  },

  getByStatus: async (status: string, page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/loans/status/${status}?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Legacy methods
  async getLoans() {
    return this.getAll();
  },

  async getLoan(loanId: number) {
    return this.getById(loanId);
  },

  async applyForLoan(data: any) {
    return this.create(data);
  },

  async calculateLoan(data: any) {
    return this.calculate(data.amount, data.tenure, data.interestRate);
  }
};

// ============================================================================
// LEASING ENDPOINTS
// ============================================================================

export const leasingService = {
  getAvailableVehicles: async (page = 0, size = 20, filter?: any) => {
    let url = `${API_BASE}/leasing/vehicles?page=${page}&size=${size}`;
    if (filter) {
      if (filter.brand) url += `&brand=${filter.brand}`;
      if (filter.minPrice) url += `&minPrice=${filter.minPrice}`;
      if (filter.maxPrice) url += `&maxPrice=${filter.maxPrice}`;
    }
    
    const response = await fetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getVehicleById: async (id: number) => {
    const response = await fetch(`${API_BASE}/vehicles/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  submitRequest: async (leasingData: any) => {
    const response = await fetch(`${API_BASE}/leasing-requests`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(leasingData)
    });
    return handleResponse(response);
  },

  getRequests: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/leasing-requests?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getRequestById: async (id: number) => {
    const response = await fetch(`${API_BASE}/leasing-requests/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  updateRequest: async (id: number, data: any) => {
    const response = await fetch(`${API_BASE}/leasing-requests/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  approveRequest: async (id: number, comment?: string) => {
    const response = await fetch(`${API_BASE}/leasing-requests/${id}/approve`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ comment })
    });
    return handleResponse(response);
  },

  rejectRequest: async (id: number, reason: string) => {
    const response = await fetch(`${API_BASE}/leasing-requests/${id}/reject`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason })
    });
    return handleResponse(response);
  },

  // Legacy methods
  async getVehicles(filters?: any) {
    return this.getAvailableVehicles(0, 20, filters);
  },

  async getVehicle(vehicleId: number) {
    return this.getVehicleById(vehicleId);
  },

  async requestLease(data: any) {
    return this.submitRequest(data);
  },

  async getLeasingRequests() {
    return this.getRequests();
  },

  async getLeases() {
    return this.getRequests();
  },

  async applyForLease(data: any) {
    return this.submitRequest(data);
  }
};

export const vehicleService = leasingService;

// ============================================================================
// DOCUMENT ENDPOINTS
// ============================================================================

export const documentService = {
  upload: async (file: File, documentType: string, description?: string) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", documentType);
    if (description) formData.append("description", description);

    const token = authService.getToken();
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    const response = await fetch(`${API_BASE}/documents/upload`, {
      method: "POST",
      headers,
      body: formData
    });
    return handleResponse(response);
  },

  getAll: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/documents?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getById: async (id: number) => {
    const response = await fetch(`${API_BASE}/documents/${id}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  download: async (id: number) => {
    const response = await fetch(`${API_BASE}/documents/${id}/download`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new APIError(response.status, "DOWNLOAD_ERROR", "Failed to download document");
    return response.blob();
  },

  delete: async (id: number) => {
    const response = await fetch(`${API_BASE}/documents/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  verify: async (id: number, status: "APPROVED" | "REJECTED", comment?: string) => {
    const response = await fetch(`${API_BASE}/documents/${id}/verify`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, comment })
    });
    return handleResponse(response);
  },

  getByType: async (type: string, page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/documents/type/${type}?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Legacy method
  async uploadDocument(file: File, documentType: string) {
    return this.upload(file, documentType);
  },

  async getDocuments() {
    return this.getAll();
  },

  async deleteDocument(documentId: number) {
    return this.delete(documentId);
  },

  async downloadDocument(documentId: number) {
    return this.download(documentId);
  }
};

// ============================================================================
// NOTIFICATION ENDPOINTS
// ============================================================================

export const notificationService = {
  getAll: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/notifications?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getUnread: async () => {
    const response = await fetch(`${API_BASE}/notifications/unread`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  markAsRead: async (id: number) => {
    const response = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: "PUT",
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  delete: async (id: number) => {
    const response = await fetch(`${API_BASE}/notifications/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  updatePreferences: async (preferences: any) => {
    const response = await fetch(`${API_BASE}/notifications/preferences`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(preferences)
    });
    return handleResponse(response);
  },

  // Legacy methods
  async getNotifications(limit: number = 20) {
    return this.getAll(0, limit);
  },

  async deleteNotification(notificationId: number) {
    return this.delete(notificationId);
  }
};

// ============================================================================
// USER PROFILE ENDPOINTS
// ============================================================================

export const userService = {
  getProfile: async () => {
    const response = await fetch(`${API_BASE}/users/profile`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  updateProfile: async (profileData: any) => {
    const response = await fetch(`${API_BASE}/users/profile`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(profileData)
    });
    return handleResponse(response);
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await fetch(`${API_BASE}/users/change-password`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ currentPassword, newPassword })
    });
    return handleResponse(response);
  },

  getRiskScore: async () => {
    const response = await fetch(`${API_BASE}/users/risk-score`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getVerificationStatus: async () => {
    const response = await fetch(`${API_BASE}/users/verification-status`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  verifyIdentity: async (verificationData: any) => {
    const response = await fetch(`${API_BASE}/users/verify-identity`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(verificationData)
    });
    return handleResponse(response);
  },

  getSettings: async () => {
    const response = await fetch(`${API_BASE}/users/settings`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  updateSettings: async (settings: any) => {
    const response = await fetch(`${API_BASE}/users/settings`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(settings)
    });
    return handleResponse(response);
  }
};

// ============================================================================
// DASHBOARD & ANALYTICS ENDPOINTS
// ============================================================================

export const dashboardService = {
  getClientDashboard: async () => {
    try {
      const response = await fetch(`${API_BASE}/dashboard/client`, {
        headers: getAuthHeaders()
      });
      
      if (response.status === 403) {
        // User not authenticated, return null to trigger fallback
        console.debug("Dashboard API: User not authenticated, using fallback data");
        throw new APIError(403, "UNAUTHORIZED", "User not authenticated");
      }
      
      return handleResponse(response);
    } catch (error) {
      // For 403 errors, silently fail to allow fallback
      if (error instanceof APIError && error.status === 403) {
        throw error;
      }
      throw error;
    }
  },

  getAdminDashboard: async () => {
    try {
      const response = await fetch(`${API_BASE}/dashboard/admin`, {
        headers: getAuthHeaders()
      });
      
      if (response.status === 403) {
        console.debug("Dashboard API: Admin access denied, using fallback data");
        throw new APIError(403, "UNAUTHORIZED", "Admin access required");
      }
      
      return handleResponse(response);
    } catch (error) {
      if (error instanceof APIError && error.status === 403) {
        throw error;
      }
      throw error;
    }
  }
};

export const analyticsService = {
  getFinancialMetrics: async (period?: string) => {
    let url = `${API_BASE}/analytics/financial-metrics`;
    if (period) url += `?period=${period}`;
    
    const response = await fetch(url, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getSpendingAnalytics: async (period: string) => {
    const response = await fetch(`${API_BASE}/analytics/spending?period=${period}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getLoanStatistics: async () => {
    const response = await fetch(`${API_BASE}/analytics/loan-statistics`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getAccountSummary: async () => {
    const response = await fetch(`${API_BASE}/analytics/account-summary`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// ============================================================================
// FRAUD ALERT ENDPOINTS
// ============================================================================

export const fraudAlertService = {
  getAll: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE}/fraud-alerts?page=${page}&size=${size}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getOpen: async () => {
    const response = await fetch(`${API_BASE}/fraud-alerts/open`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  resolve: async (id: number, action: string) => {
    const response = await fetch(`${API_BASE}/fraud-alerts/${id}/resolve`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ action })
    });
    return handleResponse(response);
  },

  takeAction: async (id: number, action: string, details?: any) => {
    const response = await fetch(`${API_BASE}/fraud-alerts/${id}/action`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ action, ...details })
    });
    return handleResponse(response);
  }
};

// ============================================================================
// SUPPORT TICKETS & MESSAGES ENDPOINTS
// ============================================================================

export const supportService = {
  getAllTickets: async () => {
    const response = await fetch(`${API_BASE}/support/tickets`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getTicketsByUser: async (userId: number) => {
    const response = await fetch(`${API_BASE}/support/user/${userId}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  createTicket: async (payload: {
    userId: number;
    subject: string;
    message: string;
    category: string;
    assignedAdvisor?: string;
    loanApplicationId?: number;
    leasingRequestId?: number;
  }) => {
    const response = await fetch(`${API_BASE}/support/tickets`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse(response);
  },

  getMessages: async (ticketId: number) => {
    const response = await fetch(`${API_BASE}/support/tickets/${ticketId}/messages`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  sendMessage: async (ticketId: number, payload: { senderUserId: number; content: string; senderType?: string }) => {
    const response = await fetch(`${API_BASE}/support/tickets/${ticketId}/messages`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse(response);
  },

  updateTicketStatus: async (ticketId: number, payload: { status: string; assignedAdvisor?: string }) => {
    const response = await fetch(`${API_BASE}/support/tickets/${ticketId}/status`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse(response);
  }
};

export default {
  authAPI,
  bankAccountService,
  transactionService,
  cardService,
  loanService,
  leasingService,
  documentService,
  notificationService,
  userService,
  dashboardService,
  analyticsService,
  fraudAlertService,
  supportService
};


export const clientOfferService = {
  submit: async (userId: number, category: string, description: string) => {
    const response = await fetch(`${API_BASE}/client-offers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ userId, category, description })
    });
    return handleResponse(response);
  },
  getByUser: async (userId: number) => {
    const response = await fetch(`${API_BASE}/client-offers/user/${userId}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },
  getAll: async () => {
    const response = await fetch(`${API_BASE}/client-offers/admin`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },
  updateStatus: async (offerId: number, status: string) => {
    const response = await fetch(`${API_BASE}/client-offers/${offerId}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(response);
  }
};

