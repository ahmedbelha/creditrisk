import React, { useState } from "react";
import { CreditCard, TrendingUp, Shield, Eye, EyeOff } from "lucide-react";
import { useToast } from "../components/Toast";

const demoAccounts = [
  {
    id: 1,
    accountNumber: "CB-100-2401",
    accountType: "CHECKING",
    balance: 12840,
    ownerName: "Client Demo",
    status: "ACTIVE",
    lastTransaction: "2026-05-07",
    monthlyDeposits: 5500,
    monthlySpending: 4100,
    interestRate: 0.01
  },
  {
    id: 2,
    accountNumber: "CB-100-2402",
    accountType: "SAVINGS",
    balance: 46800,
    ownerName: "Client Demo",
    status: "ACTIVE",
    lastTransaction: "2026-05-06",
    monthlyDeposits: 800,
    monthlySpending: 0,
    interestRate: 2.5
  }
];

export default function AccountsPage() {
  const { addToast } = useToast();
  const [accounts] = useState(demoAccounts);
  const [hiddenAccounts, setHiddenAccounts] = useState<number[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<number | null>(null);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(val);

  const toggleHideAccount = (id: number) => {
    setHiddenAccounts((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const selectedAcc = selectedAccount ? accounts.find((a) => a.id === selectedAccount) : null;

  return (
    <main className="page-shell bank-page">
      <section className="bank-heading">
        <h1>Your Accounts</h1>
        <p>Manage all your banking accounts in one place</p>
      </section>

      <section className="bank-card p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-slate-500 text-sm mb-2">Total Portfolio Value</p>
            <h2 className="text-4xl font-bold text-slate-900 mb-4">{formatCurrency(totalBalance)}</h2>
            <p className="text-slate-500">Across {accounts.length} account(s)</p>
          </div>
          <TrendingUp className="w-12 h-12 text-blue-600/20" />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {accounts.map((account) => (
          <article
            key={account.id}
            onClick={() => setSelectedAccount(account.id)}
            className={`p-6 rounded-xl border cursor-pointer transition-all ${
              selectedAccount === account.id ? "bg-blue-50 border-blue-300" : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <CreditCard className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="text-slate-500 text-sm">{account.accountType}</p>
                  <p className="text-slate-900 font-medium">{account.accountNumber}</p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleHideAccount(account.id);
                }}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {hiddenAccounts.includes(account.id) ? (
                  <EyeOff className="w-5 h-5 text-slate-400" />
                ) : (
                  <Eye className="w-5 h-5 text-slate-400" />
                )}
              </button>
            </div>

            <p className="text-slate-500 text-xs mb-1">Available Balance</p>
            <p className={`text-3xl font-bold ${hiddenAccounts.includes(account.id) ? "text-slate-400" : "text-slate-900"}`}>
              {hiddenAccounts.includes(account.id) ? "•••••••" : formatCurrency(account.balance)}
            </p>

            <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-200">
              <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${account.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                {account.status}
              </span>
              <p className="text-xs text-slate-500">Last: {new Date(account.lastTransaction).toLocaleDateString()}</p>
            </div>
          </article>
        ))}
      </section>

      {selectedAcc && (
        <section className="bank-card p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{selectedAcc.accountType} Account</h2>
              <p className="text-slate-500">{selectedAcc.accountNumber}</p>
            </div>
            <Shield className="w-8 h-8 text-emerald-500/70" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bank-card-muted p-4">
              <p className="text-slate-500 text-sm mb-2">Current Balance</p>
              <p className="text-2xl font-bold text-slate-900">{formatCurrency(selectedAcc.balance)}</p>
            </div>
            <div className="bank-card-muted p-4">
              <p className="text-slate-500 text-sm mb-2">Monthly Deposits</p>
              <p className="text-2xl font-bold text-emerald-600">{formatCurrency(selectedAcc.monthlyDeposits)}</p>
            </div>
            <div className="bank-card-muted p-4">
              <p className="text-slate-500 text-sm mb-2">Monthly Spending</p>
              <p className="text-2xl font-bold text-amber-600">{formatCurrency(selectedAcc.monthlySpending)}</p>
            </div>
            <div className="bank-card-muted p-4">
              <p className="text-slate-500 text-sm mb-2">Interest Rate</p>
              <p className="text-2xl font-bold text-blue-600">{selectedAcc.interestRate}% APY</p>
            </div>
            <div className="bank-card-muted p-4">
              <p className="text-slate-500 text-sm mb-2">Status</p>
              <p className="text-lg font-bold text-emerald-700">{selectedAcc.status}</p>
            </div>
            <div className="bank-card-muted p-4">
              <p className="text-slate-500 text-sm mb-2">Account Owner</p>
              <p className="text-lg font-bold text-slate-900">{selectedAcc.ownerName}</p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200 flex gap-3 flex-wrap">
            <button onClick={() => addToast("Transfer initiated", "info")} className="bank-btn-primary">Transfer Money</button>
            <button onClick={() => addToast("Deposit slip opened", "info")} className="bank-btn">Mobile Check Deposit</button>
            <button onClick={() => addToast("Account details copied", "success")} className="bank-btn">Copy Account Details</button>
          </div>
        </section>
      )}
    </main>
  );
}
