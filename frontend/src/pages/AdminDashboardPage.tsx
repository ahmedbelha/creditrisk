import React, { useState, useMemo, useEffect } from 'react';
import {
  Layout,
  Tabs,
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  Statistic,
  Row,
  Col,
  Tooltip,
  Popconfirm,
  Space,
  Badge,
  Progress,
  Segmented,
  Spin,
  Empty,
  Drawer,
  Timeline,
} from 'antd';
import {
  UserOutlined,
  FileOutlined,
  MoneyCollectOutlined,
  AlertOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DownloadOutlined,
  EyeOutlined,
  BankOutlined,
  ShoppingCartOutlined,
  TransactionOutlined,
  UnlockOutlined,
  LockOutlined,
  DeleteOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import styled from 'styled-components';
import { clientOfferService } from '../services/apiService';

// ============================================================================
// STYLED COMPONENTS
// ============================================================================

const AdminContainer = styled(Layout)`
  min-height: 100vh;
  background:
    radial-gradient(circle at 0% 0%, rgba(59, 130, 246, 0.12), transparent 26%),
    radial-gradient(circle at 100% 0%, rgba(56, 189, 248, 0.1), transparent 24%),
    linear-gradient(180deg, #f8fbff 0%, #eef4fb 100%);
  
  .ant-layout-content {
    background: transparent;
  }
`;

const DashboardHeader = styled.div`
  background:
    radial-gradient(circle at 10% 20%, rgba(147, 197, 253, 0.28), transparent 32%),
    linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(241, 247, 255, 0.95) 100%);
  border: 1px solid rgba(59, 130, 246, 0.2);
  padding: 24px 32px;
  margin-bottom: 24px;
  border-radius: 20px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9);

  h1 {
    color: #0f172a;
    margin: 0;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.01em;
  }

  p {
    color: #475569;
    margin-top: 8px;
    font-size: 14px;
  }
`;

const StatsCard = styled(Card)`
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 250, 255, 0.95) 100%);
  border: 1px solid rgba(59, 130, 246, 0.16);
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(3, 18, 37, 0.24);
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba(59, 130, 246, 0.35);
    box-shadow: 0 14px 28px rgba(15, 23, 42, 0.12);
    transform: translateY(-3px);
  }

  .ant-statistic-title {
    color: #64748b;
    font-size: 13px;
  }

  .ant-statistic-content {
    color: #0f172a;
    font-size: 28px;
    font-weight: 700;
  }
`;

const TabsStyled = styled(Tabs)`
  .ant-tabs-nav {
    background: rgba(255, 255, 255, 0.94) !important;
    border-bottom: 1px solid rgba(59, 130, 246, 0.2);
    border-radius: 18px 18px 0 0;
    margin-bottom: 0;
  }

  .ant-tabs-tab {
    color: #475569 !important;
    border: none !important;
    
    &:hover {
      color: #1d4ed8 !important;
    }
  }

  .ant-tabs-tab-active {
    color: #1d4ed8 !important;
    
    .ant-tabs-tab-btn {
      color: #1d4ed8 !important;
    }
  }

  .ant-tabs-ink-bar {
    background: linear-gradient(90deg, #3b82f6, #0ea5e9) !important;
    height: 3px !important;
  }

  .ant-tabs-content {
    background: linear-gradient(142deg, rgba(255, 255, 255, 0.98) 0%, rgba(244, 248, 255, 0.96) 100%);
    border-radius: 0 0 18px 18px;
    border: 1px solid rgba(59, 130, 246, 0.16);
    border-top: none;
    padding: 24px;
  }

  .ant-tabs-tab-btn {
    font-weight: 550;
  }
`;

const DataTable = styled(Table)`
  .ant-table {
    background: rgba(255, 255, 255, 0.95);
    border-radius: 14px;
    overflow: hidden;
  }

  .ant-table-thead > tr > th {
    background: #eff6ff;
    color: #1e3a8a;
    border-bottom: 1px solid rgba(59, 130, 246, 0.22);
  }

  .ant-table-tbody > tr {
    &:hover > td {
      background: #f0f7ff;
    }

    > td {
      color: #0f172a;
      border-bottom: 1px solid rgba(59, 130, 246, 0.12);
      background: rgba(255, 255, 255, 0.9);
    }
  }

  .ant-table-pagination {
    color: #334155;
  }

  .ant-pagination-item {
    background: #ffffff;
    border-color: rgba(59, 130, 246, 0.2);
  }

  .ant-pagination-item a {
    color: #1e3a8a;
  }
`;

const ActionButton = styled(Button)`
  &.ant-btn-primary {
    background: linear-gradient(135deg, #2e9cff, #21ceb8);
    border: none;
    color: #f8fdff;
    font-weight: 600;
    box-shadow: 0 8px 24px rgba(20, 159, 189, 0.28);

    &:hover {
      background: linear-gradient(135deg, #58afff, #34dcc4) !important;
      color: #ffffff !important;
    }
  }

  &.ant-btn-default {
    color: #1e3a8a;
    border-color: rgba(59, 130, 246, 0.35);
    background: #ffffff;

    &:hover {
      color: #1d4ed8 !important;
      border-color: rgba(59, 130, 246, 0.7) !important;
    }
  }

  &.ant-btn-dashed {
    color: #ff9090;
    border-color: rgba(255, 140, 140, 0.7);
    background: rgba(74, 20, 31, 0.35);

    &:hover {
      color: #ffc2c2 !important;
      border-color: #ffb3b3 !important;
    }
  }
`;

const StatusTag = styled(Tag)`
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 4px;
  border: none;
`;

const DetailDrawer = styled(Drawer)`
  .ant-drawer-header {
    border-bottom: 1px solid rgba(59, 130, 246, 0.22);
    background: linear-gradient(140deg, #ffffff, #eff6ff);
  }

  .ant-drawer-title {
    color: #0f172a;
    font-size: 18px;
    font-weight: 700;
  }

  .ant-drawer-body {
    background: linear-gradient(140deg, #ffffff 0%, #f5f9ff 100%);
  }

  .ant-drawer-close {
    color: #1e3a8a;

    &:hover {
      color: #ffffff;
    }
  }
`;

// ============================================================================
// INTERFACES
// ============================================================================

interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'manager' | 'officer';
  status: 'active' | 'suspended' | 'inactive';
  createdAt: string;
  lastLogin?: string;
  permissions: string[];
}

interface LoanRequest {
  id: string;
  applicantName: string;
  email: string;
  amount: number;
  tenor: number;
  interestRate: number;
  status: 'pending' | 'approved' | 'rejected' | 'disbursed';
  riskScore: number;
  collateral?: string;
  purpose: string;
  appliedAt: string;
  documents: string[];
  monthlyPayment: number;
}

interface LeasingRequest {
  id: string;
  companyName: string;
  email: string;
  assetType: string;
  assetValue: number;
  leaseTerm: number;
  monthlyPayment: number;
  status: 'pending' | 'approved' | 'rejected' | 'active';
  riskScore: number;
  appliedAt: string;
  documents: string[];
}

interface DocumentRequest {
  id: string;
  requestId: string;
  type: 'loan' | 'leasing' | 'kyc';
  documentName: string;
  status: 'pending' | 'verified' | 'rejected';
  uploadedAt: string;
  verifiedAt?: string;
  rejectionReason?: string;
  uploadedBy: string;
}

interface Transaction {
  id: string;
  fromUser: string;
  toUser: string;
  amount: number;
  type: 'transfer' | 'payment' | 'disbursement' | 'refund';
  status: 'pending' | 'completed' | 'failed';
  timestamp: string;
  description: string;
}

interface FraudAlert {
  id: string;
  userId: string;
  userName: string;
  alertType: 'suspicious_activity' | 'duplicate_application' | 'high_value_transaction' | 'unusual_pattern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'false_alarm';
  description: string;
  generatedAt: string;
  resolvedAt?: string;
  evidence: string[];
}

// ============================================================================
// DEMO DATA
// ============================================================================

const DEMO_ADMIN_USERS: AdminUser[] = [
  {
    id: 'admin1',
    name: 'John Stevenson',
    email: 'john.stevenson@creditrisk.com',
    phone: '+1-555-0101',
    role: 'admin',
    status: 'active',
    createdAt: '2024-01-15',
    lastLogin: '2024-01-20 14:32',
    permissions: ['view_all', 'approve_loans', 'manage_users', 'view_reports'],
  },
  {
    id: 'manager1',
    name: 'Sarah Mitchell',
    email: 'sarah.mitchell@creditrisk.com',
    phone: '+1-555-0102',
    role: 'manager',
    status: 'active',
    createdAt: '2024-01-18',
    lastLogin: '2024-01-20 13:15',
    permissions: ['view_assigned', 'approve_loans', 'view_reports'],
  },
  {
    id: 'officer1',
    name: 'Michael Chen',
    email: 'michael.chen@creditrisk.com',
    phone: '+1-555-0103',
    role: 'officer',
    status: 'active',
    createdAt: '2024-02-01',
    lastLogin: '2024-01-20 12:45',
    permissions: ['view_assigned', 'request_review'],
  },
  {
    id: 'officer2',
    name: 'Emma Thompson',
    email: 'emma.thompson@creditrisk.com',
    phone: '+1-555-0104',
    role: 'officer',
    status: 'suspended',
    createdAt: '2024-02-05',
    permissions: ['view_assigned'],
  },
];

const DEMO_LOAN_REQUESTS: LoanRequest[] = [
  {
    id: 'LOAN-001',
    applicantName: 'Robert Johnson',
    email: 'robert.j@email.com',
    amount: 50000,
    tenor: 60,
    interestRate: 8.5,
    status: 'pending',
    riskScore: 68,
    collateral: 'Vehicle Title',
    purpose: 'Business Expansion',
    appliedAt: '2024-01-20',
    documents: ['doc_001', 'doc_002', 'doc_003'],
    monthlyPayment: 956,
  },
  {
    id: 'LOAN-002',
    applicantName: 'Alice Williams',
    email: 'alice.w@email.com',
    amount: 100000,
    tenor: 84,
    interestRate: 7.2,
    status: 'pending',
    riskScore: 72,
    collateral: 'Real Estate',
    purpose: 'Home Renovation',
    appliedAt: '2024-01-19',
    documents: ['doc_004', 'doc_005'],
    monthlyPayment: 1625,
  },
  {
    id: 'LOAN-003',
    applicantName: 'David Smith',
    email: 'david.s@email.com',
    amount: 75000,
    tenor: 48,
    interestRate: 9.1,
    status: 'approved',
    riskScore: 65,
    purpose: 'Equipment Purchase',
    appliedAt: '2024-01-15',
    documents: ['doc_006', 'doc_007', 'doc_008', 'doc_009'],
    monthlyPayment: 1829,
  },
  {
    id: 'LOAN-004',
    applicantName: 'Emma Davis',
    email: 'emma.d@email.com',
    amount: 150000,
    tenor: 120,
    interestRate: 6.8,
    status: 'disbursed',
    riskScore: 85,
    collateral: 'Commercial Property',
    purpose: 'Business Startup',
    appliedAt: '2024-01-10',
    documents: ['doc_010', 'doc_011'],
    monthlyPayment: 1502,
  },
  {
    id: 'LOAN-005',
    applicantName: 'James Wilson',
    email: 'james.w@email.com',
    amount: 25000,
    tenor: 36,
    interestRate: 11.5,
    status: 'rejected',
    riskScore: 42,
    purpose: 'Debt Consolidation',
    appliedAt: '2024-01-18',
    documents: ['doc_012'],
    monthlyPayment: 784,
  },
];

const DEMO_LEASING_REQUESTS: LeasingRequest[] = [
  {
    id: 'LEASE-001',
    companyName: 'TechVision Corp',
    email: 'leasing@techvision.com',
    assetType: 'Industrial Machinery',
    assetValue: 250000,
    leaseTerm: 60,
    monthlyPayment: 4500,
    status: 'pending',
    riskScore: 78,
    appliedAt: '2024-01-19',
    documents: ['lease_doc_001', 'lease_doc_002'],
  },
  {
    id: 'LEASE-002',
    companyName: 'BuildCo Solutions',
    email: 'admin@buildco.com',
    assetType: 'Construction Equipment',
    assetValue: 180000,
    leaseTerm: 48,
    monthlyPayment: 4200,
    status: 'approved',
    riskScore: 72,
    appliedAt: '2024-01-15',
    documents: ['lease_doc_003', 'lease_doc_004', 'lease_doc_005'],
  },
  {
    id: 'LEASE-003',
    companyName: 'TransLogix Ltd',
    email: 'fleet@translogix.com',
    assetType: 'Commercial Vehicles',
    assetValue: 450000,
    leaseTerm: 84,
    monthlyPayment: 5800,
    status: 'active',
    riskScore: 82,
    appliedAt: '2024-01-05',
    documents: ['lease_doc_006'],
  },
];

const DEMO_DOCUMENTS: DocumentRequest[] = [
  {
    id: 'doc_001',
    requestId: 'LOAN-001',
    type: 'loan',
    documentName: 'Proof of Income (Pay Stub)',
    status: 'pending',
    uploadedAt: '2024-01-20T10:30:00Z',
    uploadedBy: 'Robert Johnson',
  },
  {
    id: 'doc_002',
    requestId: 'LOAN-001',
    type: 'loan',
    documentName: 'Bank Statement (Last 3 months)',
    status: 'verified',
    uploadedAt: '2024-01-20T10:32:00Z',
    verifiedAt: '2024-01-20T11:45:00Z',
    uploadedBy: 'Robert Johnson',
  },
  {
    id: 'doc_003',
    requestId: 'LOAN-001',
    type: 'loan',
    documentName: 'Identification Document',
    status: 'verified',
    uploadedAt: '2024-01-20T10:35:00Z',
    verifiedAt: '2024-01-20T11:50:00Z',
    uploadedBy: 'Robert Johnson',
  },
  {
    id: 'doc_004',
    requestId: 'LOAN-002',
    type: 'loan',
    documentName: 'Credit Report',
    status: 'rejected',
    uploadedAt: '2024-01-19T14:20:00Z',
    rejectionReason: 'Document quality insufficient - please resubmit',
    uploadedBy: 'Alice Williams',
  },
  {
    id: 'lease_doc_001',
    requestId: 'LEASE-001',
    type: 'leasing',
    documentName: 'Business Registration',
    status: 'pending',
    uploadedAt: '2024-01-19T09:15:00Z',
    uploadedBy: 'TechVision Corp',
  },
  {
    id: 'lease_doc_002',
    requestId: 'LEASE-001',
    type: 'leasing',
    documentName: 'Financial Statements',
    status: 'verified',
    uploadedAt: '2024-01-19T09:20:00Z',
    verifiedAt: '2024-01-19T13:30:00Z',
    uploadedBy: 'TechVision Corp',
  },
];

const DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: 'TXN-001',
    fromUser: 'Robert Johnson',
    toUser: 'System - Loan Disbursement',
    amount: 50000,
    type: 'disbursement',
    status: 'completed',
    timestamp: '2024-01-20T14:32:00Z',
    description: 'Loan LOAN-003 disbursement',
  },
  {
    id: 'TXN-002',
    fromUser: 'Alice Williams',
    toUser: 'CreditRisk Inc.',
    amount: 1625,
    type: 'payment',
    status: 'completed',
    timestamp: '2024-01-20T12:15:00Z',
    description: 'Loan payment for LOAN-002',
  },
  {
    id: 'TXN-003',
    fromUser: 'David Smith',
    toUser: 'CreditRisk Inc.',
    amount: 1829,
    type: 'payment',
    status: 'completed',
    timestamp: '2024-01-20T11:45:00Z',
    description: 'Loan payment for LOAN-003',
  },
  {
    id: 'TXN-004',
    fromUser: 'Emma Davis',
    toUser: 'System - Refund',
    amount: 5000,
    type: 'refund',
    status: 'pending',
    timestamp: '2024-01-20T15:00:00Z',
    description: 'Overpayment refund processing',
  },
  {
    id: 'TXN-005',
    fromUser: 'User Transfer',
    toUser: 'Recipient Account',
    amount: 10000,
    type: 'transfer',
    status: 'failed',
    timestamp: '2024-01-20T10:20:00Z',
    description: 'Transfer attempt - insufficient funds',
  },
];

const DEMO_FRAUD_ALERTS: FraudAlert[] = [
  {
    id: 'ALERT-001',
    userId: 'user_001',
    userName: 'Robert Johnson',
    alertType: 'high_value_transaction',
    severity: 'medium',
    status: 'open',
    description: 'Large transaction amount ($50,000) detected - exceeds normal pattern',
    generatedAt: '2024-01-20T14:35:00Z',
    evidence: ['txn_001', 'user_profile'],
  },
  {
    id: 'ALERT-002',
    userId: 'user_002',
    userName: 'Unknown Account',
    alertType: 'duplicate_application',
    severity: 'high',
    status: 'investigating',
    description: 'Multiple applications detected with same personal information',
    generatedAt: '2024-01-20T13:00:00Z',
    evidence: ['app_001', 'app_002', 'app_003'],
  },
  {
    id: 'ALERT-003',
    userId: 'user_003',
    userName: 'Suspicious User',
    alertType: 'unusual_pattern',
    severity: 'critical',
    status: 'open',
    description: 'Unusual login patterns detected from multiple geographic locations',
    generatedAt: '2024-01-20T09:20:00Z',
    evidence: ['login_log_001', 'geo_data_001'],
  },
  {
    id: 'ALERT-004',
    userId: 'user_004',
    userName: 'Normal Customer',
    alertType: 'suspicious_activity',
    severity: 'low',
    status: 'resolved',
    description: 'Suspicious activity flagged but later verified as legitimate',
    generatedAt: '2024-01-19T16:45:00Z',
    resolvedAt: '2024-01-20T10:30:00Z',
    evidence: ['activity_log_001'],
  },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const AdminDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [selectedLoan, setSelectedLoan] = useState<LoanRequest | null>(null);
  const [selectedLeasing, setSelectedLeasing] = useState<LeasingRequest | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<DocumentRequest | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false);
  const [detailDrawerType, setDetailDrawerType] = useState<
    'user' | 'loan' | 'leasing' | 'document' | 'transaction' | 'alert'
  >('user');
  const [actionLoading, setActionLoading] = useState(false);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(DEMO_ADMIN_USERS);
  const [loanRequests, setLoanRequests] = useState<LoanRequest[]>(DEMO_LOAN_REQUESTS);
  const [leasingRequests, setLeasingRequests] = useState<LeasingRequest[]>(DEMO_LEASING_REQUESTS);
  const [documents, setDocuments] = useState<DocumentRequest[]>(DEMO_DOCUMENTS);
  const [transactions, setTransactions] = useState<Transaction[]>(DEMO_TRANSACTIONS);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>(DEMO_FRAUD_ALERTS);
  const [clientOffers, setClientOffers] = useState<any[]>([]);
  const [offerActionLoading, setOfferActionLoading] = useState<number | null>(null);

  // Real-time polling for client offers (every 3 seconds)
  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const data = await clientOfferService.getAll();
        if (Array.isArray(data)) setClientOffers(data);
      } catch (e) {
        // silently ignore if backend not available
      }
    };
    fetchOffers();
    const interval = setInterval(fetchOffers, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleOfferDecision = async (offerId: number, status: 'APPROVED' | 'REJECTED') => {
    setOfferActionLoading(offerId);
    try {
      await clientOfferService.updateStatus(offerId, status);
      const data = await clientOfferService.getAll();
      if (Array.isArray(data)) setClientOffers(data);
    } catch (e) {
      Modal.error({ title: 'Error', content: 'Failed to update offer status.' });
    } finally {
      setOfferActionLoading(null);
    }
  };

  // =========================================================================
  // FILTER AND SEARCH FUNCTIONS
  // =========================================================================

  const filteredLoans = useMemo(() => {
    return loanRequests.filter((loan) => {
      const matchesSearch =
        loan.applicantName.toLowerCase().includes(searchText.toLowerCase()) ||
        loan.email.toLowerCase().includes(searchText.toLowerCase()) ||
        loan.id.toLowerCase().includes(searchText.toLowerCase());
      const matchesStatus = filterStatus === 'all' || loan.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [loanRequests, searchText, filterStatus]);

  const filteredLeasingRequests = useMemo(() => {
    return leasingRequests.filter((lease) => {
      const matchesSearch =
        lease.companyName.toLowerCase().includes(searchText.toLowerCase()) ||
        lease.email.toLowerCase().includes(searchText.toLowerCase()) ||
        lease.id.toLowerCase().includes(searchText.toLowerCase());
      const matchesStatus = filterStatus === 'all' || lease.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [leasingRequests, searchText, filterStatus]);

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch =
        doc.documentName.toLowerCase().includes(searchText.toLowerCase()) ||
        doc.requestId.toLowerCase().includes(searchText.toLowerCase());
      const matchesStatus = filterStatus === 'all' || doc.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [documents, searchText, filterStatus]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      const matchesSearch =
        txn.fromUser.toLowerCase().includes(searchText.toLowerCase()) ||
        txn.toUser.toLowerCase().includes(searchText.toLowerCase()) ||
        txn.id.toLowerCase().includes(searchText.toLowerCase());
      const matchesStatus = filterStatus === 'all' || txn.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [transactions, searchText, filterStatus]);

  const filteredAlerts = useMemo(() => {
    return fraudAlerts.filter((alert) => {
      const matchesSearch =
        alert.userName.toLowerCase().includes(searchText.toLowerCase()) ||
        alert.description.toLowerCase().includes(searchText.toLowerCase()) ||
        alert.id.toLowerCase().includes(searchText.toLowerCase());
      const matchesStatus = filterStatus === 'all' || alert.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [fraudAlerts, searchText, filterStatus]);

  const filteredAdminUsers = useMemo(() => {
    return adminUsers.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchText.toLowerCase()) ||
        user.email.toLowerCase().includes(searchText.toLowerCase());
      const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [adminUsers, searchText, filterStatus]);

  // =========================================================================
  // HANDLER FUNCTIONS
  // =========================================================================

  const handleApproveLoan = async (loanId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setLoanRequests((prevLoans) =>
        prevLoans.map((loan) =>
          loan.id === loanId ? { ...loan, status: 'approved' } : loan
        )
      );
      Modal.success({
        title: 'Success',
        content: `Loan ${loanId} has been approved successfully.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  const handleRejectLoan = async (loanId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setLoanRequests((prevLoans) =>
        prevLoans.map((loan) =>
          loan.id === loanId ? { ...loan, status: 'rejected' } : loan
        )
      );
      Modal.success({
        title: 'Success',
        content: `Loan ${loanId} has been rejected.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  const handleDisburseLoan = async (loanId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setLoanRequests((prevLoans) =>
        prevLoans.map((loan) =>
          loan.id === loanId ? { ...loan, status: 'disbursed' } : loan
        )
      );
      Modal.success({
        title: 'Success',
        content: `Loan ${loanId} has been disbursed successfully.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  const handleApproveLeasing = async (leaseId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setLeasingRequests((prevLeases) =>
        prevLeases.map((lease) =>
          lease.id === leaseId ? { ...lease, status: 'approved' } : lease
        )
      );
      Modal.success({
        title: 'Success',
        content: `Leasing request ${leaseId} has been approved.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  const handleRejectLeasing = async (leaseId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setLeasingRequests((prevLeases) =>
        prevLeases.map((lease) =>
          lease.id === leaseId ? { ...lease, status: 'rejected' } : lease
        )
      );
      Modal.success({
        title: 'Success',
        content: `Leasing request ${leaseId} has been rejected.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  const handleActivateLeasing = async (leaseId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setLeasingRequests((prevLeases) =>
        prevLeases.map((lease) =>
          lease.id === leaseId ? { ...lease, status: 'active' } : lease
        )
      );
      Modal.success({
        title: 'Success',
        content: `Leasing request ${leaseId} has been activated.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  const handleVerifyDocument = async (docId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setDocuments((prevDocs) =>
        prevDocs.map((doc) =>
          doc.id === docId
            ? {
                ...doc,
                status: 'verified',
                verifiedAt: new Date().toISOString(),
              }
            : doc
        )
      );
      Modal.success({
        title: 'Success',
        content: `Document ${docId} has been verified successfully.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  const handleRejectDocument = async (docId: string) => {
    Modal.confirm({
      title: 'Reject Document',
      content: 'Please provide a reason for rejection:',
      okText: 'Reject',
      cancelText: 'Cancel',
      onOk() {
        setActionLoading(true);
        setTimeout(() => {
          setDocuments((prevDocs) =>
            prevDocs.map((doc) =>
              doc.id === docId
                ? {
                    ...doc,
                    status: 'rejected',
                    rejectionReason: 'Document quality or information does not meet requirements',
                  }
                : doc
            )
          );
          Modal.success({
            title: 'Success',
            content: `Document ${docId} has been rejected.`,
          });
          setActionLoading(false);
          setIsDetailDrawerVisible(false);
        }, 1000);
      },
    });
  };

  const handleResolveAlert = async (alertId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setFraudAlerts((prevAlerts) =>
        prevAlerts.map((alert) =>
          alert.id === alertId
            ? {
                ...alert,
                status: 'resolved',
                resolvedAt: new Date().toISOString(),
              }
            : alert
        )
      );
      Modal.success({
        title: 'Success',
        content: `Alert ${alertId} has been resolved.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  const handleSuspendUser = async (userId: string) => {
    Popconfirm.show({
      title: 'Suspend User',
      content: 'Are you sure you want to suspend this user?',
      onOk() {
        setActionLoading(true);
        setTimeout(() => {
          setAdminUsers((prevUsers) =>
            prevUsers.map((user) =>
              user.id === userId ? { ...user, status: 'suspended' } : user
            )
          );
          Modal.success({
            title: 'Success',
            content: `User ${userId} has been suspended.`,
          });
          setActionLoading(false);
          setIsDetailDrawerVisible(false);
        }, 1000);
      },
    });
  };

  const handleActivateUser = async (userId: string) => {
    setActionLoading(true);
    setTimeout(() => {
      setAdminUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, status: 'active' } : user
        )
      );
      Modal.success({
        title: 'Success',
        content: `User ${userId} has been activated.`,
      });
      setActionLoading(false);
      setIsDetailDrawerVisible(false);
    }, 1000);
  };

  // =========================================================================
  // UI HELPER FUNCTIONS
  // =========================================================================

  const getStatusTag = (status: string) => {
    const statusConfig: {
      [key: string]: { color: string; icon: React.ReactNode };
    } = {
      pending: { color: '#1890ff', icon: <ExclamationCircleOutlined /> },
      approved: { color: '#52c41a', icon: <CheckCircleOutlined /> },
      rejected: { color: '#ff4d4f', icon: <CloseCircleOutlined /> },
      disbursed: { color: '#1890ff', icon: <CheckCircleOutlined /> },
      active: { color: '#52c41a', icon: <CheckCircleOutlined /> },
      verified: { color: '#52c41a', icon: <CheckCircleOutlined /> },
      suspended: { color: '#ff4d4f', icon: <LockOutlined /> },
      inactive: { color: '#d9d9d9', icon: null },
      completed: { color: '#52c41a', icon: <CheckCircleOutlined /> },
      failed: { color: '#ff4d4f', icon: <CloseCircleOutlined /> },
      investigating: { color: '#faad14', icon: <ExclamationCircleOutlined /> },
      open: { color: '#1890ff', icon: <ExclamationCircleOutlined /> },
      resolved: { color: '#52c41a', icon: <CheckCircleOutlined /> },
      'false_alarm': { color: '#52c41a', icon: <CheckCircleOutlined /> },
    };

    const config = statusConfig[status] || { color: '#d9d9d9' };
    return (
      <StatusTag color={config.color} style={{ color: '#fff' }}>
        {config.icon && <span style={{ marginRight: '4px' }}>{config.icon}</span>}
        {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
      </StatusTag>
    );
  };

  const getRiskScoreBadge = (score: number) => {
    let color = '#52c41a';
    let level = 'Low';

    if (score < 40) {
      color = '#ff4d4f';
      level = 'Critical';
    } else if (score < 60) {
      color = '#faad14';
      level = 'Medium';
    } else if (score < 80) {
      color = '#1890ff';
      level = 'Good';
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Progress
          type="circle"
          percent={score}
          width={40}
          strokeColor={color}
          format={(percent) => <span style={{ color: '#ffd700' }}>{percent}</span>}
        />
        <span style={{ color: color, fontWeight: 600 }}>{level}</span>
      </div>
    );
  };

  // =========================================================================
  // DRAWER CONTENT RENDERERS
  // =========================================================================

  const renderUserDetails = () => {
    if (!selectedUser) return null;

    return (
      <div style={{ color: '#e0e0e0' }}>
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Personal Information</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Name</div>
              <div style={{ fontSize: '14px' }}>{selectedUser.name}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Email</div>
              <div style={{ fontSize: '14px' }}>
                <MailOutlined /> {selectedUser.email}
              </div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Phone</div>
              <div style={{ fontSize: '14px' }}>
                <PhoneOutlined /> {selectedUser.phone}
              </div>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Role & Status</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Role</div>
              <Tag color="#ffd700" style={{ color: '#0f0c29', fontWeight: 600 }}>
                {selectedUser.role.toUpperCase()}
              </Tag>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Status</div>
              {getStatusTag(selectedUser.status)}
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Activity</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>
                Created At
              </div>
              <div style={{ fontSize: '14px' }}>{selectedUser.createdAt}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>
                Last Login
              </div>
              <div style={{ fontSize: '14px' }}>{selectedUser.lastLogin || 'N/A'}</div>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Permissions</h3>
          <Space wrap>
            {selectedUser.permissions.map((perm) => (
              <Tag key={perm} color="blue">
                {perm}
              </Tag>
            ))}
          </Space>
        </div>

        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255, 215, 0, 0.2)', paddingTop: '16px' }}>
          <Space>
            {selectedUser.status === 'suspended' ? (
              <ActionButton type="primary" onClick={() => handleActivateUser(selectedUser.id)} loading={actionLoading}>
                <UnlockOutlined /> Activate
              </ActionButton>
            ) : (
              <ActionButton danger onClick={() => handleSuspendUser(selectedUser.id)} loading={actionLoading}>
                <LockOutlined /> Suspend
              </ActionButton>
            )}
          </Space>
        </div>
      </div>
    );
  };

  const renderLoanDetails = () => {
    if (!selectedLoan) return null;

    return (
      <div style={{ color: '#e0e0e0' }}>
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Loan Information</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Loan ID</div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedLoan.id}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Applicant</div>
              <div style={{ fontSize: '14px' }}>{selectedLoan.applicantName}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Email</div>
              <div style={{ fontSize: '14px' }}>
                <MailOutlined /> {selectedLoan.email}
              </div>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Loan Details</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Amount</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: '#52c41a' }}>
                ${selectedLoan.amount.toLocaleString()}
              </div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Tenor (Months)</div>
              <div style={{ fontSize: '14px' }}>{selectedLoan.tenor}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Interest Rate</div>
              <div style={{ fontSize: '14px' }}>{selectedLoan.interestRate}% p.a.</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Monthly Payment</div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>${selectedLoan.monthlyPayment.toLocaleString()}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Purpose</div>
              <div style={{ fontSize: '14px' }}>{selectedLoan.purpose}</div>
            </div>
            {selectedLoan.collateral && (
              <div>
                <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Collateral</div>
                <div style={{ fontSize: '14px' }}>{selectedLoan.collateral}</div>
              </div>
            )}
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Risk Assessment</h3>
          {getRiskScoreBadge(selectedLoan.riskScore)}
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Status</h3>
          {getStatusTag(selectedLoan.status)}
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Documents ({selectedLoan.documents.length})</h3>
          {selectedLoan.documents.map((docId) => {
            const doc = documents.find((d) => d.id === docId);
            return doc ? (
              <div key={docId} style={{ marginBottom: '8px', padding: '8px', backgroundColor: 'rgba(255, 215, 0, 0.05)', borderRadius: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{doc.documentName}</span>
                  {getStatusTag(doc.status)}
                </div>
              </div>
            ) : null;
          })}
        </div>

        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255, 215, 0, 0.2)', paddingTop: '16px' }}>
          <Space>
            {selectedLoan.status === 'pending' && (
              <>
                <ActionButton
                  type="primary"
                  onClick={() => handleApproveLoan(selectedLoan.id)}
                  loading={actionLoading}
                >
                  <CheckCircleOutlined /> Approve
                </ActionButton>
                <ActionButton
                  danger
                  onClick={() => handleRejectLoan(selectedLoan.id)}
                  loading={actionLoading}
                >
                  <CloseCircleOutlined /> Reject
                </ActionButton>
              </>
            )}
            {selectedLoan.status === 'approved' && (
              <ActionButton
                type="primary"
                onClick={() => handleDisburseLoan(selectedLoan.id)}
                loading={actionLoading}
              >
                <MoneyCollectOutlined /> Disburse
              </ActionButton>
            )}
          </Space>
        </div>
      </div>
    );
  };

  const renderLeasingDetails = () => {
    if (!selectedLeasing) return null;

    return (
      <div style={{ color: '#e0e0e0' }}>
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Leasing Information</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Request ID</div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedLeasing.id}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Company Name</div>
              <div style={{ fontSize: '14px' }}>{selectedLeasing.companyName}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Email</div>
              <div style={{ fontSize: '14px' }}>
                <MailOutlined /> {selectedLeasing.email}
              </div>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Asset Details</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Asset Type</div>
              <div style={{ fontSize: '14px' }}>{selectedLeasing.assetType}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Asset Value</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: '#52c41a' }}>
                ${selectedLeasing.assetValue.toLocaleString()}
              </div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Lease Term (Months)</div>
              <div style={{ fontSize: '14px' }}>{selectedLeasing.leaseTerm}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Monthly Payment</div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>${selectedLeasing.monthlyPayment.toLocaleString()}</div>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Risk Assessment</h3>
          {getRiskScoreBadge(selectedLeasing.riskScore)}
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Status</h3>
          {getStatusTag(selectedLeasing.status)}
        </div>

        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255, 215, 0, 0.2)', paddingTop: '16px' }}>
          <Space>
            {selectedLeasing.status === 'pending' && (
              <>
                <ActionButton
                  type="primary"
                  onClick={() => handleApproveLeasing(selectedLeasing.id)}
                  loading={actionLoading}
                >
                  <CheckCircleOutlined /> Approve
                </ActionButton>
                <ActionButton
                  danger
                  onClick={() => handleRejectLeasing(selectedLeasing.id)}
                  loading={actionLoading}
                >
                  <CloseCircleOutlined /> Reject
                </ActionButton>
              </>
            )}
            {selectedLeasing.status === 'approved' && (
              <ActionButton
                type="primary"
                onClick={() => handleActivateLeasing(selectedLeasing.id)}
                loading={actionLoading}
              >
                <UnlockOutlined /> Activate
              </ActionButton>
            )}
          </Space>
        </div>
      </div>
    );
  };

  const renderDocumentDetails = () => {
    if (!selectedDocument) return null;

    return (
      <div style={{ color: '#e0e0e0' }}>
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Document Information</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Document ID</div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedDocument.id}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Request ID</div>
              <div style={{ fontSize: '14px' }}>{selectedDocument.requestId}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Document Name</div>
              <div style={{ fontSize: '14px' }}>{selectedDocument.documentName}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Type</div>
              <Tag color="blue">{selectedDocument.type.toUpperCase()}</Tag>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Uploaded By</div>
              <div style={{ fontSize: '14px' }}>{selectedDocument.uploadedBy}</div>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Timeline</h3>
          <Timeline
            items={[
              {
                label: 'Uploaded',
                children: <span style={{ color: '#e0e0e0' }}>{selectedDocument.uploadedAt}</span>,
              },
              ...(selectedDocument.verifiedAt
                ? [
                    {
                      label: 'Verified',
                      children: <span style={{ color: '#e0e0e0' }}>{selectedDocument.verifiedAt}</span>,
                      dot: <CheckCircleOutlined style={{ fontSize: '16px', color: '#52c41a' }} />,
                    },
                  ]
                : []),
            ]}
          />
        </div>

        {selectedDocument.rejectionReason && (
          <div style={{ marginBottom: '24px', padding: '12px', backgroundColor: 'rgba(255, 77, 79, 0.1)', borderRadius: '4px', borderLeft: '3px solid #ff4d4f' }}>
            <h4 style={{ color: '#ff4d4f', marginBottom: '8px' }}>Rejection Reason</h4>
            <p style={{ color: '#e0e0e0', margin: 0 }}>{selectedDocument.rejectionReason}</p>
          </div>
        )}

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Status</h3>
          {getStatusTag(selectedDocument.status)}
        </div>

        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255, 215, 0, 0.2)', paddingTop: '16px' }}>
          <Space>
            {selectedDocument.status === 'pending' && (
              <>
                <ActionButton
                  type="primary"
                  onClick={() => handleVerifyDocument(selectedDocument.id)}
                  loading={actionLoading}
                >
                  <CheckCircleOutlined /> Verify
                </ActionButton>
                <ActionButton
                  danger
                  onClick={() => handleRejectDocument(selectedDocument.id)}
                  loading={actionLoading}
                >
                  <CloseCircleOutlined /> Reject
                </ActionButton>
              </>
            )}
          </Space>
        </div>
      </div>
    );
  };

  const renderTransactionDetails = () => {
    if (!selectedTransaction) return null;

    return (
      <div style={{ color: '#e0e0e0' }}>
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Transaction Information</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Transaction ID</div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedTransaction.id}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Description</div>
              <div style={{ fontSize: '14px' }}>{selectedTransaction.description}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Type</div>
              <Tag color="blue">{selectedTransaction.type.toUpperCase()}</Tag>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Transfer Details</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>From</div>
              <div style={{ fontSize: '14px' }}>{selectedTransaction.fromUser}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>To</div>
              <div style={{ fontSize: '14px' }}>{selectedTransaction.toUser}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Amount</div>
              <div style={{ fontSize: '18px', fontWeight: 600, color: '#52c41a' }}>
                ${selectedTransaction.amount.toLocaleString()}
              </div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Timestamp</div>
              <div style={{ fontSize: '14px' }}>{selectedTransaction.timestamp}</div>
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Status</h3>
          {getStatusTag(selectedTransaction.status)}
        </div>
      </div>
    );
  };

  const renderAlertDetails = () => {
    if (!selectedAlert) return null;

    const getSeverityBadge = (severity: string) => {
      const severityConfig: { [key: string]: string } = {
        low: '#52c41a',
        medium: '#faad14',
        high: '#ff7a45',
        critical: '#ff4d4f',
      };
      return (
        <Tag color={severityConfig[severity]} style={{ color: '#fff', fontWeight: 600 }}>
          {severity.toUpperCase()}
        </Tag>
      );
    };

    return (
      <div style={{ color: '#e0e0e0' }}>
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Alert Information</h3>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Alert ID</div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedAlert.id}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>User</div>
              <div style={{ fontSize: '14px' }}>{selectedAlert.userName}</div>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Type</div>
              <Tag color="blue">{selectedAlert.alertType.replace('_', ' ').toUpperCase()}</Tag>
            </div>
            <div>
              <div style={{ color: '#b0b0b0', fontSize: '12px', marginBottom: '4px' }}>Severity</div>
              {getSeverityBadge(selectedAlert.severity)}
            </div>
          </Space>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Description</h3>
          <p style={{ color: '#e0e0e0', lineHeight: '1.6' }}>{selectedAlert.description}</p>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Timeline</h3>
          <Timeline
            items={[
              {
                label: 'Generated',
                children: <span style={{ color: '#e0e0e0' }}>{selectedAlert.generatedAt}</span>,
              },
              ...(selectedAlert.resolvedAt
                ? [
                    {
                      label: 'Resolved',
                      children: <span style={{ color: '#e0e0e0' }}>{selectedAlert.resolvedAt}</span>,
                      dot: <CheckCircleOutlined style={{ fontSize: '16px', color: '#52c41a' }} />,
                    },
                  ]
                : []),
            ]}
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#ffd700', marginBottom: '12px' }}>Status</h3>
          {getStatusTag(selectedAlert.status)}
        </div>

        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255, 215, 0, 0.2)', paddingTop: '16px' }}>
          <Space>
            {selectedAlert.status === 'open' && (
              <ActionButton
                type="primary"
                onClick={() => handleResolveAlert(selectedAlert.id)}
                loading={actionLoading}
              >
                <CheckCircleOutlined /> Resolve
              </ActionButton>
            )}
          </Space>
        </div>
      </div>
    );
  };

  // =========================================================================
  // RENDER METHODS FOR TABS
  // =========================================================================

  const renderOverview = () => (
    <div>
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard>
            <Statistic
              title="Total Loans"
              value={loanRequests.length}
              prefix={<MoneyCollectOutlined />}
            />
          </StatsCard>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard>
            <Statistic
              title="Pending Approvals"
              value={loanRequests.filter((l) => l.status === 'pending').length}
              prefix={<ExclamationCircleOutlined />}
              styles={{ content: { color: '#faad14' } }}
            />
          </StatsCard>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard>
            <Statistic
              title="Active Leases"
              value={leasingRequests.filter((l) => l.status === 'active').length}
              prefix={<ShoppingCartOutlined />}
              styles={{ content: { color: '#52c41a' } }}
            />
          </StatsCard>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard>
            <Statistic
              title="Fraud Alerts"
              value={fraudAlerts.filter((a) => a.status === 'open').length}
              prefix={<AlertOutlined />}
              styles={{ content: { color: '#ff4d4f' } }}
            />
          </StatsCard>
        </Col>
      </Row>
      <Row gutter={[24, 24]} style={{ marginTop: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard>
            <Statistic
              title="Total Admin Users"
              value={adminUsers.length}
              prefix={<UserOutlined />}
            />
          </StatsCard>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard>
            <Statistic
              title="Verified Documents"
              value={documents.filter((d) => d.status === 'verified').length}
              prefix={<FileOutlined />}
              styles={{ content: { color: '#52c41a' } }}
            />
          </StatsCard>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard>
            <Statistic
              title="Completed Transactions"
              value={transactions.filter((t) => t.status === 'completed').length}
              prefix={<TransactionOutlined />}
              styles={{ content: { color: '#52c41a' } }}
            />
          </StatsCard>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard>
            <Statistic
              title="Suspended Users"
              value={adminUsers.filter((u) => u.status === 'suspended').length}
              prefix={<LockOutlined />}
              styles={{ content: { color: '#ff4d4f' } }}
            />
          </StatsCard>
        </Col>
      </Row>
    </div>
  );

  const renderUsersTab = () => (
    <div>
      <Space style={{ marginBottom: '16px', width: '100%' }}>
        <Input
          placeholder="Search by name or email..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ flex: 1, maxWidth: '400px' }}
          prefix={<UserOutlined />}
        />
        <Select
          placeholder="Filter by status"
          value={filterStatus}
          onChange={(value) => setFilterStatus(value)}
          style={{ minWidth: '150px' }}
          options={[
            { label: 'All', value: 'all' },
            { label: 'Active', value: 'active' },
            { label: 'Suspended', value: 'suspended' },
            { label: 'Inactive', value: 'inactive' },
          ]}
        />
      </Space>

      <DataTable
        columns={[
          {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
            width: 150,
          },
          {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            width: 200,
          },
          {
            title: 'Role',
            dataIndex: 'role',
            key: 'role',
            width: 120,
            render: (role: string) => <Tag color="gold">{role.toUpperCase()}</Tag>,
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => getStatusTag(status),
          },
          {
            title: 'Last Login',
            dataIndex: 'lastLogin',
            key: 'lastLogin',
            width: 150,
          },
          {
            title: 'Action',
            key: 'action',
            width: 120,
            render: (_: any, record: AdminUser) => (
              <ActionButton
                type="default"
                size="small"
                onClick={() => {
                  setSelectedUser(record);
                  setDetailDrawerType('user');
                  setIsDetailDrawerVisible(true);
                }}
              >
                <EyeOutlined /> View
              </ActionButton>
            ),
          },
        ]}
        dataSource={filteredAdminUsers}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );

  const renderLoansTab = () => (
    <div>
      <Space style={{ marginBottom: '16px', width: '100%' }}>
        <Input
          placeholder="Search by name, email, or ID..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ flex: 1, maxWidth: '400px' }}
          prefix={<MoneyCollectOutlined />}
        />
        <Select
          placeholder="Filter by status"
          value={filterStatus}
          onChange={(value) => setFilterStatus(value)}
          style={{ minWidth: '150px' }}
          options={[
            { label: 'All', value: 'all' },
            { label: 'Pending', value: 'pending' },
            { label: 'Approved', value: 'approved' },
            { label: 'Rejected', value: 'rejected' },
            { label: 'Disbursed', value: 'disbursed' },
          ]}
        />
      </Space>

      <DataTable
        columns={[
          {
            title: 'Loan ID',
            dataIndex: 'id',
            key: 'id',
            width: 100,
          },
          {
            title: 'Applicant',
            dataIndex: 'applicantName',
            key: 'applicantName',
            width: 150,
          },
          {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            width: 120,
            render: (amount: number) => (
              <span style={{ color: '#52c41a', fontWeight: 600 }}>${amount.toLocaleString()}</span>
            ),
          },
          {
            title: 'Tenor',
            dataIndex: 'tenor',
            key: 'tenor',
            width: 80,
            render: (tenor: number) => `${tenor}m`,
          },
          {
            title: 'Rate',
            dataIndex: 'interestRate',
            key: 'interestRate',
            width: 80,
            render: (rate: number) => `${rate}%`,
          },
          {
            title: 'Risk Score',
            dataIndex: 'riskScore',
            key: 'riskScore',
            width: 100,
            render: (score: number) => (
              <Tag color={score > 70 ? '#52c41a' : score > 50 ? '#1890ff' : '#ff4d4f'}>
                {score}
              </Tag>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => getStatusTag(status),
          },
          {
            title: 'Action',
            key: 'action',
            width: 120,
            render: (_: any, record: LoanRequest) => (
              <ActionButton
                type="default"
                size="small"
                onClick={() => {
                  setSelectedLoan(record);
                  setDetailDrawerType('loan');
                  setIsDetailDrawerVisible(true);
                }}
              >
                <EyeOutlined /> View
              </ActionButton>
            ),
          },
        ]}
        dataSource={filteredLoans}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );

  const renderLeasingTab = () => (
    <div>
      <Space style={{ marginBottom: '16px', width: '100%' }}>
        <Input
          placeholder="Search by company name or ID..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ flex: 1, maxWidth: '400px' }}
          prefix={<ShoppingCartOutlined />}
        />
        <Select
          placeholder="Filter by status"
          value={filterStatus}
          onChange={(value) => setFilterStatus(value)}
          style={{ minWidth: '150px' }}
          options={[
            { label: 'All', value: 'all' },
            { label: 'Pending', value: 'pending' },
            { label: 'Approved', value: 'approved' },
            { label: 'Active', value: 'active' },
            { label: 'Rejected', value: 'rejected' },
          ]}
        />
      </Space>

      <DataTable
        columns={[
          {
            title: 'Request ID',
            dataIndex: 'id',
            key: 'id',
            width: 120,
          },
          {
            title: 'Company',
            dataIndex: 'companyName',
            key: 'companyName',
            width: 180,
          },
          {
            title: 'Asset Type',
            dataIndex: 'assetType',
            key: 'assetType',
            width: 150,
          },
          {
            title: 'Asset Value',
            dataIndex: 'assetValue',
            key: 'assetValue',
            width: 130,
            render: (value: number) => (
              <span style={{ color: '#52c41a', fontWeight: 600 }}>${value.toLocaleString()}</span>
            ),
          },
          {
            title: 'Monthly',
            dataIndex: 'monthlyPayment',
            key: 'monthlyPayment',
            width: 110,
            render: (payment: number) => `$${payment.toLocaleString()}`,
          },
          {
            title: 'Risk',
            dataIndex: 'riskScore',
            key: 'riskScore',
            width: 80,
            render: (score: number) => (
              <Tag color={score > 70 ? '#52c41a' : score > 50 ? '#1890ff' : '#ff4d4f'}>
                {score}
              </Tag>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => getStatusTag(status),
          },
          {
            title: 'Action',
            key: 'action',
            width: 120,
            render: (_: any, record: LeasingRequest) => (
              <ActionButton
                type="default"
                size="small"
                onClick={() => {
                  setSelectedLeasing(record);
                  setDetailDrawerType('leasing');
                  setIsDetailDrawerVisible(true);
                }}
              >
                <EyeOutlined /> View
              </ActionButton>
            ),
          },
        ]}
        dataSource={filteredLeasingRequests}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );

  const renderDocumentsTab = () => (
    <div>
      <Space style={{ marginBottom: '16px', width: '100%' }}>
        <Input
          placeholder="Search by document name or request ID..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ flex: 1, maxWidth: '400px' }}
          prefix={<FileOutlined />}
        />
        <Select
          placeholder="Filter by status"
          value={filterStatus}
          onChange={(value) => setFilterStatus(value)}
          style={{ minWidth: '150px' }}
          options={[
            { label: 'All', value: 'all' },
            { label: 'Pending', value: 'pending' },
            { label: 'Verified', value: 'verified' },
            { label: 'Rejected', value: 'rejected' },
          ]}
        />
      </Space>

      <DataTable
        columns={[
          {
            title: 'Document ID',
            dataIndex: 'id',
            key: 'id',
            width: 120,
          },
          {
            title: 'Request ID',
            dataIndex: 'requestId',
            key: 'requestId',
            width: 120,
          },
          {
            title: 'Document Name',
            dataIndex: 'documentName',
            key: 'documentName',
            width: 200,
          },
          {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            width: 100,
            render: (type: string) => <Tag color="blue">{type.toUpperCase()}</Tag>,
          },
          {
            title: 'Uploaded By',
            dataIndex: 'uploadedBy',
            key: 'uploadedBy',
            width: 150,
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => getStatusTag(status),
          },
          {
            title: 'Action',
            key: 'action',
            width: 120,
            render: (_: any, record: DocumentRequest) => (
              <ActionButton
                type="default"
                size="small"
                onClick={() => {
                  setSelectedDocument(record);
                  setDetailDrawerType('document');
                  setIsDetailDrawerVisible(true);
                }}
              >
                <EyeOutlined /> View
              </ActionButton>
            ),
          },
        ]}
        dataSource={filteredDocuments}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );

  const renderTransactionsTab = () => (
    <div>
      <Space style={{ marginBottom: '16px', width: '100%' }}>
        <Input
          placeholder="Search by sender, recipient, or ID..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ flex: 1, maxWidth: '400px' }}
          prefix={<TransactionOutlined />}
        />
        <Select
          placeholder="Filter by status"
          value={filterStatus}
          onChange={(value) => setFilterStatus(value)}
          style={{ minWidth: '150px' }}
          options={[
            { label: 'All', value: 'all' },
            { label: 'Pending', value: 'pending' },
            { label: 'Completed', value: 'completed' },
            { label: 'Failed', value: 'failed' },
          ]}
        />
      </Space>

      <DataTable
        columns={[
          {
            title: 'Transaction ID',
            dataIndex: 'id',
            key: 'id',
            width: 120,
          },
          {
            title: 'From',
            dataIndex: 'fromUser',
            key: 'fromUser',
            width: 150,
          },
          {
            title: 'To',
            dataIndex: 'toUser',
            key: 'toUser',
            width: 150,
          },
          {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
            width: 120,
            render: (amount: number) => (
              <span style={{ color: '#52c41a', fontWeight: 600 }}>${amount.toLocaleString()}</span>
            ),
          },
          {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            width: 100,
            render: (type: string) => <Tag color="purple">{type.toUpperCase()}</Tag>,
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => getStatusTag(status),
          },
          {
            title: 'Action',
            key: 'action',
            width: 120,
            render: (_: any, record: Transaction) => (
              <ActionButton
                type="default"
                size="small"
                onClick={() => {
                  setSelectedTransaction(record);
                  setDetailDrawerType('transaction');
                  setIsDetailDrawerVisible(true);
                }}
              >
                <EyeOutlined /> View
              </ActionButton>
            ),
          },
        ]}
        dataSource={filteredTransactions}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );

  const renderAlertsTab = () => (
    <div>
      <Space style={{ marginBottom: '16px', width: '100%' }}>
        <Input
          placeholder="Search by user name or alert ID..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ flex: 1, maxWidth: '400px' }}
          prefix={<AlertOutlined />}
        />
        <Select
          placeholder="Filter by status"
          value={filterStatus}
          onChange={(value) => setFilterStatus(value)}
          style={{ minWidth: '150px' }}
          options={[
            { label: 'All', value: 'all' },
            { label: 'Open', value: 'open' },
            { label: 'Investigating', value: 'investigating' },
            { label: 'Resolved', value: 'resolved' },
          ]}
        />
      </Space>

      <DataTable
        columns={[
          {
            title: 'Alert ID',
            dataIndex: 'id',
            key: 'id',
            width: 110,
          },
          {
            title: 'User',
            dataIndex: 'userName',
            key: 'userName',
            width: 150,
          },
          {
            title: 'Alert Type',
            dataIndex: 'alertType',
            key: 'alertType',
            width: 150,
            render: (type: string) => (
              <Tag color="blue">{type.replace('_', ' ').toUpperCase()}</Tag>
            ),
          },
          {
            title: 'Severity',
            dataIndex: 'severity',
            key: 'severity',
            width: 110,
            render: (severity: string) => {
              const severityColor: { [key: string]: string } = {
                low: '#52c41a',
                medium: '#faad14',
                high: '#ff7a45',
                critical: '#ff4d4f',
              };
              return (
                <Tag color={severityColor[severity]} style={{ color: '#fff' }}>
                  {severity.toUpperCase()}
                </Tag>
              );
            },
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status: string) => getStatusTag(status),
          },
          {
            title: 'Action',
            key: 'action',
            width: 120,
            render: (_: any, record: FraudAlert) => (
              <ActionButton
                type="default"
                size="small"
                onClick={() => {
                  setSelectedAlert(record);
                  setDetailDrawerType('alert');
                  setIsDetailDrawerVisible(true);
                }}
              >
                <EyeOutlined /> View
              </ActionButton>
            ),
          },
        ]}
        dataSource={filteredAlerts}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );

  // =========================================================================
  // MAIN RENDER
  // =========================================================================

  return (
    <AdminContainer>
      <Layout>
        <DashboardHeader>
          <h1>
            <BankOutlined style={{ marginRight: '12px' }} />
            Admin Dashboard
          </h1>
          <p>Manage loans, leasing, documents, transactions, and fraud alerts</p>
        </DashboardHeader>

        <Layout.Content style={{ padding: '0 32px 32px' }}>
          <TabsStyled
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setSearchText('');
              setFilterStatus('all');
            }}
            items={[
              {
                key: 'overview',
                label: (
                  <>
                    <BankOutlined />
                    Overview
                  </>
                ),
                children: renderOverview(),
              },
              {
                key: 'users',
                label: (
                  <>
                    <UserOutlined />
                    Admin Users
                  </>
                ),
                children: renderUsersTab(),
              },
              {
                key: 'loans',
                label: (
                  <>
                    <MoneyCollectOutlined />
                    Loans
                  </>
                ),
                children: renderLoansTab(),
              },
              {
                key: 'leasing',
                label: (
                  <>
                    <ShoppingCartOutlined />
                    Leasing
                  </>
                ),
                children: renderLeasingTab(),
              },
              {
                key: 'documents',
                label: (
                  <>
                    <FileOutlined />
                    Documents
                  </>
                ),
                children: renderDocumentsTab(),
              },
              {
                key: 'transactions',
                label: (
                  <>
                    <TransactionOutlined />
                    Transactions
                  </>
                ),
                children: renderTransactionsTab(),
              },
              {
                key: 'alerts',
                label: (
                  <>
                    <AlertOutlined />
                    Fraud Alerts
                  </>
                ),
                children: renderAlertsTab(),
              },
              {
                key: 'offers',
                label: (
                  <>
                    <CheckCircleOutlined />
                    Offer Requests
                    {clientOffers.filter(o => o.status === 'PENDING').length > 0 && (
                      <Badge count={clientOffers.filter(o => o.status === 'PENDING').length} style={{ marginLeft: 8 }} />
                    )}
                  </>
                ),
                children: (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', animation: 'pulse 2s infinite' }} />
                      <span style={{ color: '#64748b', fontSize: 13 }}>Live — updating every 3 seconds</span>
                    </div>
                    {clientOffers.length === 0 ? (
                      <Empty description="No offer requests yet" />
                    ) : (
                      <DataTable
                        dataSource={clientOffers}
                        rowKey="id"
                        columns={[
                          {
                            title: 'Client',
                            dataIndex: 'userName',
                            key: 'userName',
                            render: (name: string) => <strong>{name}</strong>,
                          },
                          {
                            title: 'Category',
                            dataIndex: 'category',
                            key: 'category',
                            render: (cat: string) => <Tag color="blue">{cat.replace('_', ' ')}</Tag>,
                          },
                          {
                            title: 'Description',
                            dataIndex: 'description',
                            key: 'description',
                          },
                          {
                            title: 'Status',
                            dataIndex: 'status',
                            key: 'status',
                            render: (status: string) => (
                              <StatusTag
                                color={
                                  status === 'APPROVED' ? 'success' :
                                  status === 'REJECTED' ? 'error' : 'warning'
                                }
                              >
                                {status}
                              </StatusTag>
                            ),
                          },
                          {
                            title: 'Submitted',
                            dataIndex: 'submittedAt',
                            key: 'submittedAt',
                            render: (d: string) => new Date(d).toLocaleString(),
                          },
                          {
                            title: 'Actions',
                            key: 'actions',
                            render: (_: any, record: any) =>
                              record.status === 'PENDING' ? (
                                <Space>
                                  <ActionButton
                                    type="primary"
                                    size="small"
                                    loading={offerActionLoading === record.id}
                                    icon={<CheckCircleOutlined />}
                                    onClick={() => handleOfferDecision(record.id, 'APPROVED')}
                                  >
                                    Approve
                                  </ActionButton>
                                  <Popconfirm
                                    title="Reject this offer?"
                                    onConfirm={() => handleOfferDecision(record.id, 'REJECTED')}
                                    okText="Yes"
                                    cancelText="No"
                                  >
                                    <ActionButton
                                      type="dashed"
                                      size="small"
                                      loading={offerActionLoading === record.id}
                                      icon={<CloseCircleOutlined />}
                                    >
                                      Reject
                                    </ActionButton>
                                  </Popconfirm>
                                </Space>
                              ) : (
                                <span style={{ color: '#94a3b8', fontSize: 12 }}>Decision made</span>
                              ),
                          },
                        ]}
                        pagination={{ pageSize: 10 }}
                      />
                    )}
                  </div>
                ),
              },
            ]}
          />
        </Layout.Content>
      </Layout>

      <DetailDrawer
        title={
          detailDrawerType === 'user'
            ? `User: ${selectedUser?.name}`
            : detailDrawerType === 'loan'
            ? `Loan: ${selectedLoan?.id}`
            : detailDrawerType === 'leasing'
            ? `Leasing: ${selectedLeasing?.id}`
            : detailDrawerType === 'document'
            ? `Document: ${selectedDocument?.id}`
            : detailDrawerType === 'transaction'
            ? `Transaction: ${selectedTransaction?.id}`
            : `Alert: ${selectedAlert?.id}`
        }
        placement="right"
        onClose={() => setIsDetailDrawerVisible(false)}
        open={isDetailDrawerVisible}
        size="large"
      >
        {detailDrawerType === 'user' && renderUserDetails()}
        {detailDrawerType === 'loan' && renderLoanDetails()}
        {detailDrawerType === 'leasing' && renderLeasingDetails()}
        {detailDrawerType === 'document' && renderDocumentDetails()}
        {detailDrawerType === 'transaction' && renderTransactionDetails()}
        {detailDrawerType === 'alert' && renderAlertDetails()}
      </DetailDrawer>
    </AdminContainer>
  );
};

export default AdminDashboardPage;
