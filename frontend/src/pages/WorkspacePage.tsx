import React from "react";
import { useToast } from "../components/Toast";

export default function WorkspacePage() {
  const { addToast } = useToast();
  
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="relative z-10 w-full px-2 sm:px-3 lg:px-4 py-8">
        <h1 className="text-4xl font-bold text-white mb-2">Admin Workspace</h1>
        <p className="text-slate-400 mb-8">Manage all banking operations and client interactions</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: "User Management", desc: "Manage client accounts and permissions" },
            { title: "Loan Processing", desc: "Review and approve loan applications" },
            { title: "Transaction Monitoring", desc: "Track all platform transactions" },
            { title: "Document Verification", desc: "Verify client submitted documents" },
            { title: "Risk Assessment", desc: "Analyze credit and fraud risks" },
            { title: "Reports & Analytics", desc: "Generate business intelligence reports" }
          ].map(item => (
            <button
              key={item.title}
              onClick={() => addToast(`Opening ${item.title}...`, "info")}
              className="p-6 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/50 backdrop-blur-xl transition-all text-left"
            >
              <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
              <p className="text-slate-400">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
