import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { CreditCard, Wallet, TrendingUp, AlertCircle, Clock, ShieldCheck, Activity, Zap, Target, ArrowUpRight } from "lucide-react";
import { dashboardService, clientOfferService } from "../services/apiService";
import authService from "../services/authService";

// Demo data for the dashboard
const demoDashboardData = {
  userName: "Client Demo",
  totalBalance: 59640,
  accountCount: 2,
  stabilityScore: 87,
  savingsRate: 0.32,
  debtToIncomeRatio: 0.28,
  riskLevel: "Low",
  spendingTrend: [
    { name: "Nov", income: 5200, spending: 3800 },
    { name: "Dec", income: 5200, spending: 4100 },
    { name: "Jan", income: 5200, spending: 3600 },
    { name: "Feb", income: 5500, spending: 4200 },
    { name: "Mar", income: 5500, spending: 3900 },
    { name: "Apr", income: 5500, spending: 4300 }
  ],
  fraudAlertCount: 0,
  activeLoans: [
    {
      id: 101,
      purpose: "Car Loan",
      monthlyPayment: 620,
      remainingTerm: 48,
      totalAmount: 38500,
      status: "ACTIVE",
      interestRate: 4.5
    }
  ],
  recentTransactions: [
    { date: "May 7", description: "Auto Lease Deposit", amount: 1250, type: "OUT" },
    { date: "May 6", description: "Travel Merchant", amount: 420, type: "OUT" },
    { date: "May 5", description: "Monthly Salary", amount: 5500, type: "IN" }
  ],
  accounts: [
    { id: 1, number: "CB-100-2401", type: "Checking", balance: 12840, lastUpdate: "Today" },
    { id: 2, number: "CB-100-2402", type: "Savings", balance: 46800, lastUpdate: "Today" }
  ],
  financialProfile: {
    creditScore: 742,
    fidelityScore: 91,
    monthlyIncome: 5500,
    monthlySpending: 4100,
    savingsBalance: 18000
  }
};

function CountUp({ end, prefix = "", suffix = "", decimals = 0 }: { end: number, prefix?: string, suffix?: string, decimals?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [end]);
  return <span>{prefix}{count.toFixed(decimals)}{suffix}</span>;
}

export default function DashboardPage() {
  const user = authService.getUser();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [offers, setOffers] = useState<any[]>([]);
  const [submittingOffer, setSubmittingOffer] = useState<string | null>(null);
  const [offerError, setOfferError] = useState<string | null>(null);

  useEffect(() => {
    setData(demoDashboardData);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!user) return;
    let consecutiveFailures = 0;
    const fetchOffers = async () => {
      try {
        const res = await clientOfferService.getByUser(user.id);
        if (Array.isArray(res)) setOffers(res);
        consecutiveFailures = 0;
      } catch (e: any) {
        consecutiveFailures++;
        if (consecutiveFailures >= 5) clearInterval(interval);
      }
    };
    fetchOffers();
    const interval = setInterval(fetchOffers, 3000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const handleApplyOffer = async (category: string, description: string) => {
    if (!user) return;
    setSubmittingOffer(category);
    setOfferError(null);
    try {
      await clientOfferService.submit(user.id, category, description);
      const res = await clientOfferService.getByUser(user.id);
      if (Array.isArray(res)) setOffers(res);
    } catch (e: any) {
      setOfferError(category);
    } finally {
      setSubmittingOffer(null);
    }
  };

  if (loading) {
    return <main className="page-shell bank-page"><section className="bank-card p-8">Loading dashboard...</section></main>;
  }

  if (!data) return <main className="page-shell bank-page"><section className="bank-card p-8">Error loading dashboard</section></main>;

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <main className="page-shell bank-page">
        {/* Premium Hero Section */}
        <section className="bank-card p-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sky-700 text-sm mb-3 font-semibold">
                <ShieldCheck size={18} /> Verified Identity
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3">Welcome back, {data.userName}</h1>
              <p className="text-slate-600 text-lg mb-6 max-w-3xl">Your Compass workspace for cashflow, lending, and portfolio monitoring.</p>
              <div className="flex flex-wrap gap-4">
                <NavLink to="/transactions" className="bank-btn-primary px-6 py-3 text-sm font-semibold">
                  View Transactions
                </NavLink>
                <NavLink to="/loans" className="bank-btn px-6 py-3 text-sm">
                  Manage Loans
                </NavLink>
              </div>
            </div>
            <TrendingUp className="w-20 h-20 text-sky-600/20 flex-shrink-0" />
          </div>
        </section>

        {/* Premium Metrics Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bank-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Total Assets</span>
              <Wallet className="w-6 h-6 text-sky-600" />
            </div>
            <p className="text-4xl font-bold text-slate-900 mb-2">
              ${(data.totalBalance / 1000).toFixed(1)}k
            </p>
            <p className="text-slate-500 text-sm">Across {data.accountCount} accounts</p>
          </div>

          <div className="bank-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Financial Stability</span>
              <Activity className="w-6 h-6 text-teal-600" />
            </div>
            <p className="text-4xl font-bold text-slate-900 mb-2">
              {data.stabilityScore}/100
            </p>
            <p className="text-slate-500 text-sm">Savings Rate: {(data.savingsRate * 100).toFixed(0)}%</p>
          </div>

          <div className="bank-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Monthly Income</span>
              <Zap className="w-6 h-6 text-amber-600" />
            </div>
            <p className="text-4xl font-bold text-slate-900 mb-2">
              {formatCurrency(data.financialProfile.monthlyIncome)}
            </p>
            <p className="text-slate-500 text-sm">Spending: {formatCurrency(data.financialProfile.monthlySpending)}</p>
          </div>

          <div className="bank-card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Credit Profile</span>
              <Target className="w-6 h-6 text-rose-600" />
            </div>
            <p className="text-4xl font-bold text-slate-900 mb-2">
              {data.financialProfile.creditScore}
            </p>
            <p className="text-slate-500 text-sm">Excellent Rating</p>
          </div>
        </section>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Spending Trend */}
          <div className="lg:col-span-2 bank-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-sky-600" />
              <h2 className="text-2xl font-bold text-slate-900">6-Month Financial Trend</h2>
            </div>
            <p className="text-slate-500 text-sm mb-6">Income vs Spending Analysis</p>
            <div style={{ height: 300, width: "100%" }}>
              {data.spendingTrend && data.spendingTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.spendingTrend} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#78b6ff" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#78b6ff" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8e5b62" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#8e5b62" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" />
                    <YAxis stroke="#64748b" tickFormatter={(val) => `$${val/1000}k`} />
                    <Tooltip 
                      contentStyle={{ background: "#ffffff", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 8 }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Area type="monotone" dataKey="income" stroke="#78b6ff" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                    <Area type="monotone" dataKey="spending" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorSpend)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <p className="text-slate-500">Loading analytics...</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Access */}
          <div className="bank-card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <NavLink to="/accounts" className="block p-3 rounded-lg bank-card-muted transition-colors">
                <p className="text-slate-900 font-medium">View Accounts</p>
                <p className="text-xs text-slate-500">{data.accountCount} active accounts</p>
              </NavLink>
              <NavLink to="/transactions" className="block p-3 rounded-lg bank-card-muted transition-colors">
                <p className="text-slate-900 font-medium">Transactions</p>
                <p className="text-xs text-slate-500">Recent activity</p>
              </NavLink>
              <NavLink to="/loans" className="block p-3 rounded-lg bank-card-muted transition-colors">
                <p className="text-slate-900 font-medium">Active Loans</p>
                <p className="text-xs text-slate-500">{data.activeLoans.length} loan(s)</p>
              </NavLink>
              <NavLink to="/documents" className="block p-3 rounded-lg bank-card-muted transition-colors">
                <p className="text-slate-900 font-medium">Documents</p>
                <p className="text-xs text-slate-500">Upload & verify</p>
              </NavLink>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Loans */}
          <div className="bank-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-green-400" />
              <h2 className="text-xl font-bold text-slate-900">Active Loans</h2>
            </div>
            {data.activeLoans && data.activeLoans.length > 0 ? (
              <div className="space-y-3">
                {data.activeLoans.map((loan: any, idx: number) => (
                  <div key={idx} className="p-4 rounded-lg bank-card-muted">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-slate-900 font-medium">{loan.purpose}</p>
                        <p className="text-xs text-slate-400">{loan.status}</p>
                      </div>
                      <span className="text-lg font-bold text-green-400">{formatCurrency(loan.monthlyPayment)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>{loan.remainingTerm} months remaining</span>
                      <span>{loan.interestRate}% APR</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400">No active loans</p>
            )}
          </div>

          {/* Recent Transactions */}
          <div className="bank-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <ArrowUpRight className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-bold text-slate-900">Recent Activity</h2>
            </div>
            {data.recentTransactions && data.recentTransactions.length > 0 ? (
              <div className="space-y-3">
                {data.recentTransactions.map((tx: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center p-3 rounded-lg bank-card-muted">
                    <div>
                      <p className="text-slate-900 font-medium">{tx.description}</p>
                      <p className="text-xs text-slate-500">{tx.date}</p>
                    </div>
                    <span className={`font-bold ${tx.type === 'IN' ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.type === 'IN' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400">No transactions</p>
            )}
          </div>
        </div>

        {/* Real-time Offers Section */}
        <div className="mt-6 bank-card p-6">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900">Recommended Offers</h2>
          </div>
          <p className="text-slate-500 text-sm mb-5">Apply for a featured offer — your application is reviewed by our team in real time.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { cat: "SAVINGS_PLUS", label: "Savings Plus", desc: "High-yield savings account with 4.5% APY" },
              { cat: "CAR_LEASE",    label: "Car Lease",    desc: "Pre-approved auto lease up to $45,000" }
            ].map((mockOffer) => {
              const existing = offers.find(o => o.category === mockOffer.cat);
              const isSubmitting = submittingOffer === mockOffer.cat;
              const hasError = offerError === mockOffer.cat;

              return (
                <div key={mockOffer.cat} className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-4 shadow-sm">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base mb-1">{mockOffer.label}</h3>
                    <p className="text-sm text-slate-500">{mockOffer.desc}</p>
                  </div>

                  {existing ? (
                    <div className={`text-sm font-semibold px-3 py-2 rounded-lg text-center ${
                      existing.status === 'APPROVED'
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : existing.status === 'REJECTED'
                        ? 'bg-red-100 text-red-700 border border-red-200'
                        : 'bg-amber-100 text-amber-700 border border-amber-200'
                    }`}>
                      {existing.status === 'APPROVED' && '✓ '}
                      {existing.status === 'REJECTED' && '✗ '}
                      {existing.status === 'PENDING' && '⏳ '}
                      {existing.status.charAt(0) + existing.status.slice(1).toLowerCase()}
                    </div>
                  ) : (
                    <div>
                      {hasError && (
                        <p className="text-xs text-red-500 mb-2">Submission failed. Please try again.</p>
                      )}
                      <button
                        onClick={() => handleApplyOffer(mockOffer.cat, mockOffer.desc)}
                        disabled={isSubmitting || !user}
                        className="bank-btn py-2 text-sm text-center w-full disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? "Submitting…" : user ? "Apply Now" : "Log in to apply"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
    </main>
  );
}
