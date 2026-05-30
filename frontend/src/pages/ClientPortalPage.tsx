import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowUpRight, ArrowDownLeft, FileText, AlertCircle, CreditCard, TrendingUp, PieChart, BarChart3, Zap } from "lucide-react";

interface ClientData {
  user: any;
  totalBalance: number;
  accounts: any[];
  loans: any[];
  transactions: any[];
  alerts: any[];
  offers: any[];
  monthlyFixed?: number;
  savingsRate?: number;
  creditScore?: number;
  fidelityScore?: number;
}

export default function ClientPortalPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ClientData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading client data
    setData({
      user: { id: parseInt(id || "1"), name: "Client Demo", email: "client@demo.com", joinDate: "2025-01-15" },
      totalBalance: 59640,
      monthlyFixed: 620,
      savingsRate: 0.32,
      creditScore: 742,
      fidelityScore: 91,
      accounts: [
        { id: 1, accountNumber: "CB-100-2401", type: "CHECKING", balance: 12840 },
        { id: 2, accountNumber: "CB-100-2402", type: "SAVINGS", balance: 46800 }
      ],
      loans: [
        { id: 101, amount: 38500, status: "APPROVED", purpose: "CAR", monthlyPayment: 620, term: 72, riskLevel: "LOW", interestRate: 4.5 }
      ],
      transactions: [
        { id: 1, description: "Salary Deposit", amount: 5500, type: "IN", date: "2026-05-05" },
        { id: 2, description: "Lease Payment", amount: 1250, type: "OUT", date: "2026-05-07" },
        { id: 3, description: "Card Payment", amount: 420, type: "OUT", date: "2026-05-06" }
      ],
      alerts: [
        { id: 1, type: "INFO", message: "Your account is in excellent standing" }
      ],
      offers: [
        { id: 1, title: "Premium Savings Upgrade", description: "Higher yield tier with your excellent profile" },
        { id: 2, title: "Education Loan", description: "Flexible education financing at competitive rates" }
      ]
    });
    setLoading(false);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <p className="text-white text-xl">Client data not found</p>
      </div>
    );
  }

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="relative z-10 w-full px-2 sm:px-3 lg:px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">{data.user.name}</h1>
          <p className="text-slate-400">Premium Banking Experience • Member since {data.user.joinDate}</p>
        </div>

        {/* Hero Card */}
        <div className="p-8 rounded-lg bg-gradient-to-br from-blue-900/40 to-purple-900/40 border border-slate-700/50 backdrop-blur-xl mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-slate-300 text-sm mb-2">Total Portfolio Value</p>
              <h2 className="text-4xl font-bold text-white">{formatCurrency(data.totalBalance)}</h2>
              <p className="text-slate-400 mt-2">Monthly Fixed Payment: <span className="text-blue-400 font-bold">{formatCurrency(data.monthlyFixed || 0)}</span></p>
            </div>
            <TrendingUp className="w-12 h-12 text-blue-400 opacity-50" />
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
            <p className="text-slate-400 text-sm mb-2">Credit Score</p>
            <p className="text-3xl font-bold text-blue-400">{data.creditScore}</p>
            <p className="text-xs text-slate-500 mt-1">Excellent</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
            <p className="text-slate-400 text-sm mb-2">Fidelity Score</p>
            <p className="text-3xl font-bold text-green-400">{data.fidelityScore}%</p>
            <p className="text-xs text-slate-500 mt-1">Premium Member</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
            <p className="text-slate-400 text-sm mb-2">Savings Rate</p>
            <p className="text-3xl font-bold text-purple-400">{(data.savingsRate || 0) * 100}%</p>
            <p className="text-xs text-slate-500 mt-1">Above Average</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
            <p className="text-slate-400 text-sm mb-2">Active Products</p>
            <p className="text-3xl font-bold text-yellow-400">{data.accounts.length + data.loans.length}</p>
            <p className="text-xs text-slate-500 mt-1">Accounts & Loans</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Accounts */}
          <div className="lg:col-span-2">
            <div className="p-6 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="w-5 h-5 text-blue-400" />
                <h3 className="text-xl font-bold text-white">Bank Accounts</h3>
              </div>
              <div className="space-y-3">
                {data.accounts.map(account => (
                  <div key={account.id} className="p-4 rounded bg-slate-700/30 border border-slate-600/30 hover:border-blue-500/50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-white">{account.accountNumber}</p>
                        <p className="text-sm text-slate-400">{account.type} Account</p>
                      </div>
                      <p className="text-lg font-bold text-blue-400">{formatCurrency(account.balance)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Loans */}
          <div>
            <div className="p-6 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-green-400" />
                <h3 className="text-xl font-bold text-white">Active Loans</h3>
              </div>
              <div className="space-y-3">
                {data.loans.map(loan => (
                  <div key={loan.id} className="p-4 rounded bg-slate-700/30 border border-slate-600/30">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-medium text-white">{loan.purpose}</p>
                        <p className="text-sm text-slate-400">{loan.term} months</p>
                      </div>
                      <span className="px-2 py-1 rounded text-xs font-medium bg-green-500/20 text-green-300">
                        {loan.status}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Monthly:</span>
                        <span className="text-white font-medium">{formatCurrency(loan.monthlyPayment)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Rate:</span>
                        <span className="text-white font-medium">{loan.interestRate}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="p-6 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl mb-8">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-purple-400" />
            <h3 className="text-xl font-bold text-white">Recent Transactions</h3>
          </div>
          <div className="space-y-2">
            {data.transactions.map(txn => (
              <div key={txn.id} className="flex items-center justify-between p-4 rounded bg-slate-700/30">
                <div className="flex items-center gap-3 flex-1">
                  {txn.type === "IN" ? (
                    <ArrowDownLeft className="w-5 h-5 text-green-400" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5 text-red-400" />
                  )}
                  <div>
                    <p className="font-medium text-white">{txn.description}</p>
                    <p className="text-sm text-slate-400">{txn.date}</p>
                  </div>
                </div>
                <span className={`font-bold ${txn.type === "IN" ? "text-green-400" : "text-red-400"}`}>
                  {txn.type === "IN" ? "+" : "-"}{formatCurrency(txn.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.offers.map(offer => (
            <div key={offer.id} className="p-6 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30 hover:border-blue-500/60 transition-colors cursor-pointer">
              <h4 className="font-bold text-white mb-2">{offer.title}</h4>
              <p className="text-slate-300 text-sm mb-4">{offer.description}</p>
              <button className="px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 text-blue-400 rounded transition-colors text-sm">
                Learn More
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
