import React, { useEffect, useMemo, useState } from "react";
import authService from "../services/authService";
import { supportService } from "../services/apiService";
import { useToast } from "../components/Toast";

const STATUS_OPTIONS = ["OPEN", "IN_REVIEW", "RESOLVED", "CLOSED"];

function statusClass(status: string) {
  switch (status) {
    case "RESOLVED":
      return "bg-emerald-100 text-emerald-700";
    case "CLOSED":
      return "bg-slate-200 text-slate-700";
    case "IN_REVIEW":
      return "bg-amber-100 text-amber-800";
    default:
      return "bg-blue-100 text-blue-700";
  }
}

export default function AdminSupportPage() {
  const user = authService.getUser();
  const { addToast } = useToast();
  const [tickets, setTickets] = useState<any[]>([]);
  const [activeTicket, setActiveTicket] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [statusDraft, setStatusDraft] = useState("OPEN");
  const [advisorDraft, setAdvisorDraft] = useState(user?.name || "Advisor Team");
  const [loading, setLoading] = useState(true);

  const createdAtLabel = useMemo(() => {
    if (!activeTicket?.createdAt) return "--";
    return new Date(activeTicket.createdAt).toLocaleString();
  }, [activeTicket?.createdAt]);

  useEffect(() => {
    loadAllTickets();
  }, []);

  useEffect(() => {
    if (!activeTicket) return;
    setStatusDraft(activeTicket.status || "OPEN");
    setAdvisorDraft(activeTicket.assignedAdvisor || user?.name || "Advisor Team");
  }, [activeTicket, user?.name]);

  async function loadAllTickets() {
    setLoading(true);
    try {
      const ticketList = await supportService.getAllTickets();
      setTickets(ticketList || []);
      if (ticketList?.length) {
        await selectTicket(ticketList[0]);
      } else {
        setActiveTicket(null);
        setMessages([]);
      }
    } catch (error: any) {
      addToast(error?.message || "Unable to load support tickets", "error");
    } finally {
      setLoading(false);
    }
  }

  async function selectTicket(ticket: any) {
    setActiveTicket(ticket);
    try {
      const msg = await supportService.getMessages(ticket.id);
      setMessages(msg || []);
    } catch (error: any) {
      addToast(error?.message || "Unable to load conversation", "error");
    }
  }

  async function sendAdminReply() {
    if (!activeTicket?.id || !user?.id || !newMessage.trim()) return;
    const content = newMessage.trim();
    setNewMessage("");
    try {
      const sent = await supportService.sendMessage(activeTicket.id, {
        senderUserId: user.id,
        content,
        senderType: "ADVISOR"
      });
      setMessages((prev) => [...prev, sent]);
    } catch (error: any) {
      setNewMessage(content);
      addToast(error?.message || "Unable to send reply", "error");
    }
  }

  async function updateTicket() {
    if (!activeTicket?.id) return;
    try {
      const updated = await supportService.updateTicketStatus(activeTicket.id, {
        status: statusDraft,
        assignedAdvisor: advisorDraft
      });
      setActiveTicket(updated);
      setTickets((prev) => prev.map((ticket) => (ticket.id === updated.id ? updated : ticket)));
      addToast("Ticket updated", "success");
    } catch (error: any) {
      addToast(error?.message || "Unable to update ticket", "error");
    }
  }

  return (
    <main className="page-shell bank-page">
      <section className="bank-heading">
        <h1>Admin Support Desk</h1>
        <p>Review all client tickets, manage statuses, and reply directly in each conversation thread.</p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 bank-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900">All Tickets</h2>
            <span className="text-xs text-slate-500">{tickets.length} total</span>
          </div>
          {loading ? <div className="bank-card-muted p-3 text-sm">Loading tickets...</div> : null}
          <div className="space-y-2 max-h-[660px] overflow-y-auto pr-1">
            {tickets.map((ticket) => (
              <button
                key={ticket.id}
                onClick={() => selectTicket(ticket)}
                className={`w-full text-left rounded-lg border px-3 py-3 transition-colors ${activeTicket?.id === ticket.id ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900 truncate">{ticket.subject}</p>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${statusClass(ticket.status)}`}>{ticket.status}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{ticket.ticketIdentifier}</p>
                <p className="text-xs text-slate-600 mt-1 truncate">{ticket.userName} • {ticket.userEmail}</p>
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 space-y-6">
          <div className="bank-card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Conversation Thread</h2>
              {activeTicket ? <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusClass(activeTicket.status)}`}>{activeTicket.status}</span> : null}
            </div>
            {!activeTicket ? (
              <div className="p-5 text-sm text-slate-600">Select a ticket from the left panel.</div>
            ) : (
              <>
                <div className="bg-slate-50/60 p-4 h-[420px] overflow-y-auto space-y-3">
                  {messages.length === 0 ? <p className="text-slate-500 text-sm">No messages yet.</p> : null}
                  {messages.map((message) => {
                    const isAdvisor = message.senderType === "ADVISOR" || message.senderType === "ADMIN";
                    return (
                      <div key={message.id} className={`max-w-[80%] ${isAdvisor ? "ml-auto" : "mr-auto"}`}>
                        <div className={`rounded-xl px-3 py-2 shadow-sm ${isAdvisor ? "bg-blue-600 text-white" : "bg-white border border-blue-100 text-slate-900"}`}>
                          <p className="text-xs opacity-80 mb-1">{message.senderName || (isAdvisor ? "Advisor" : "Client")}</p>
                          <p>{message.content}</p>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">{new Date(message.sentAt).toLocaleString()}</p>
                      </div>
                    );
                  })}
                </div>
                <form
                  className="p-4 border-t border-blue-100 bg-white flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendAdminReply();
                  }}
                >
                  <input
                    className="flex-1 px-3 py-2 rounded-lg border"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Reply to the client within this ticket..."
                  />
                  <button type="submit" className="bank-btn-primary">Reply</button>
                </form>
              </>
            )}
          </div>

          <div className="bank-card p-5">
            <h3 className="text-lg font-semibold text-slate-900 mb-3">Ticket Details</h3>
            {!activeTicket ? (
              <p className="text-sm text-slate-600">Select a ticket to inspect details.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div className="bank-card-muted p-3">
                  <p className="text-slate-500">Ticket ID</p>
                  <p className="font-semibold text-slate-900">{activeTicket.ticketIdentifier || `#${activeTicket.id}`}</p>
                </div>
                <div className="bank-card-muted p-3">
                  <p className="text-slate-500">Category</p>
                  <p className="font-semibold text-slate-900">{activeTicket.category}</p>
                </div>
                <div className="bank-card-muted p-3">
                  <p className="text-slate-500">Created</p>
                  <p className="font-semibold text-slate-900">{createdAtLabel}</p>
                </div>
                <div className="bank-card-muted p-3">
                  <p className="text-slate-500">Client</p>
                  <p className="font-semibold text-slate-900">{activeTicket.userName}</p>
                  <p className="text-xs text-slate-600">{activeTicket.userEmail}</p>
                </div>
                <div className="bank-card-muted p-3">
                  <p className="text-slate-500 mb-1">Status</p>
                  <select className="w-full px-2 py-2 rounded-lg border" value={statusDraft} onChange={(e) => setStatusDraft(e.target.value)}>
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <div className="bank-card-muted p-3">
                  <p className="text-slate-500 mb-1">Assigned Advisor</p>
                  <input
                    className="w-full px-2 py-2 rounded-lg border"
                    value={advisorDraft}
                    onChange={(e) => setAdvisorDraft(e.target.value)}
                    placeholder="Advisor name"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button className="bank-btn-primary" onClick={updateTicket}>Update Ticket</button>
                </div>
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
