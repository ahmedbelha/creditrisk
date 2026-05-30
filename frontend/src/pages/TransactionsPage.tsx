import React, { useEffect, useState } from "react";
import { ArrowUpRight, ArrowDownLeft, Download, Search } from "lucide-react";
import { useToast } from "../components/Toast";

interface Transaction {
  id: number;
  type: string;
  amount: number;
  beneficiaryName: string;
  transactionDate: string;
  trustedBeneficiary: boolean;
  accountNumber: string;
  status?: string;
  description?: string;
}

const demoTransactions: Transaction[] = [
  { id: 9001, type: "TRANSFER", amount: 1250, beneficiaryName: "Auto Lease Deposit", transactionDate: "2026-05-07T09:30:00", trustedBeneficiary: true, accountNumber: "CB-100-2401", status: "COMPLETED", description: "Monthly lease payment" },
  { id: 9002, type: "CARD_PAYMENT", amount: 420, beneficiaryName: "Travel Merchant", transactionDate: "2026-05-06T18:45:00", trustedBeneficiary: false, accountNumber: "CB-100-2402", status: "COMPLETED", description: "International transaction" },
  { id: 9003, type: "DEPOSIT", amount: 3400, beneficiaryName: "Monthly Salary", transactionDate: "2026-05-05T08:15:00", trustedBeneficiary: true, accountNumber: "CB-200-8810", status: "COMPLETED", description: "Salary deposit" }
];

export default function TransactionsPage() {
  const { addToast } = useToast();
  const [transactions] = useState<Transaction[]>(demoTransactions);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>(demoTransactions);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  useEffect(() => {
    setLoading(false);
  }, []);

  useEffect(() => {
    let filtered = transactions;
    if (typeFilter !== "ALL") filtered = filtered.filter((t) => t.type === typeFilter);
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter((t) =>
        t.beneficiaryName.toLowerCase().includes(q) ||
        t.accountNumber.toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q)
      );
    }
    setFilteredTransactions(filtered);
  }, [transactions, typeFilter, searchTerm]);

  const formatCurrency = (val: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);
  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const outgoing = filteredTransactions.filter((t) => t.type !== "DEPOSIT").reduce((s, t) => s + t.amount, 0);
  const incoming = filteredTransactions.filter((t) => t.type === "DEPOSIT").reduce((s, t) => s + t.amount, 0);

  return (
    <main className="page-shell bank-page">
      <section className="bank-heading flex items-start justify-between gap-4">
        <div>
          <h1>Transactions</h1>
          <p>View and manage all your account transactions</p>
        </div>
        <button onClick={() => addToast("Transaction export started", "success")} className="bank-btn">
          <span className="inline-flex items-center gap-2"><Download size={16} /> Export</span>
        </button>
      </section>

      <section className="bank-card p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-400"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-400"
          >
            <option value="ALL">All Types</option>
            <option value="TRANSFER">Transfers</option>
            <option value="CARD_PAYMENT">Card Payments</option>
            <option value="DEPOSIT">Deposits</option>
            <option value="WITHDRAWAL">Withdrawals</option>
          </select>
        </div>
      </section>

      <section className="space-y-3">
        {loading ? (
          <div className="bank-card p-8">Loading transactions...</div>
        ) : filteredTransactions.length === 0 ? (
          <div className="bank-card p-8">No transactions found.</div>
        ) : (
          filteredTransactions.map((tx) => {
            const isDeposit = tx.type === "DEPOSIT";
            return (
              <article key={tx.id} className="bank-card p-4">
                <div className="flex items-center gap-4">
                  <div>{isDeposit ? <ArrowDownLeft className="w-5 h-5 text-emerald-600" /> : <ArrowUpRight className="w-5 h-5 text-rose-600" />}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-slate-900">{tx.beneficiaryName}</h4>
                      {tx.trustedBeneficiary && <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded">Trusted</span>}
                    </div>
                    <p className="text-sm text-slate-500">{tx.type.replace("_", " ")} • {formatDate(tx.transactionDate)} • {tx.accountNumber}</p>
                    {tx.description && <p className="text-xs text-slate-500 mt-1">{tx.description}</p>}
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${isDeposit ? "text-emerald-600" : "text-rose-600"}`}>{isDeposit ? "+" : "-"}{formatCurrency(tx.amount)}</p>
                    <span className="text-xs text-slate-500">{tx.status}</span>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bank-card p-4"><p className="text-slate-500 text-sm">Total Transactions</p><p className="text-2xl font-bold text-slate-900">{filteredTransactions.length}</p></div>
        <div className="bank-card p-4"><p className="text-slate-500 text-sm">Total Outgoing</p><p className="text-2xl font-bold text-rose-600">{formatCurrency(outgoing)}</p></div>
        <div className="bank-card p-4"><p className="text-slate-500 text-sm">Total Incoming</p><p className="text-2xl font-bold text-emerald-600">{formatCurrency(incoming)}</p></div>
      </section>
    </main>
  );
}
