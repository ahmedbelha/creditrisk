import React, { useEffect, useMemo, useState } from "react";
import authService from "../services/authService";
import { supportService } from "../services/apiService";
import { useToast } from "../components/Toast";

const CATEGORIES = ["LOAN", "LEASING", "ACCOUNT", "CARD", "TRANSACTION", "GENERAL"];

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

export default function SupportPage() {
  const user = authService.getUser();
  const { addToast } = useToast();
  const [tickets, setTickets] = useState<any[]>([]);
  const [activeTicket, setActiveTicket] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [subject, setSubject] = useState("Advisor support request");
  const [category, setCategory] = useState("GENERAL");
  const [openingMessage, setOpeningMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [creatingMode, setCreatingMode] = useState(false);

  const createdAtLabel = useMemo(() => {
    if (!activeTicket?.createdAt) return "--";
    return new Date(activeTicket.createdAt).toLocaleString();
  }, [activeTicket?.createdAt]);

  useEffect(() => {
    if (!user?.id) return;
    loadTickets(user.id);
  }, [user?.id]);

  async function loadTickets(userId: number) {
    setLoading(true);
    try {
      const ticketList = await supportService.getTicketsByUser(userId);
      setTickets(ticketList || []);
      const selected = (ticketList && ticketList[0]) || null;
      setActiveTicket(selected);
      if (selected?.id) {
        const msg = await supportService.getMessages(selected.id);
        setMessages(msg || []);
      } else {
        setMessages([]);
      }
    } catch (error: any) {
      addToast(error?.message || "Unable to load support workspace", "error");
    } finally {
      setLoading(false);
    }
  }

  async function selectTicket(ticket: any) {
    setActiveTicket(ticket);
    setCreatingMode(false);
    try {
      const msg = await supportService.getMessages(ticket.id);
      setMessages(msg || []);
    } catch (error: any) {
      addToast(error?.message || "Unable to load conversation", "error");
    }
  }

  async function createTicket() {
    if (!user?.id) {
      addToast("Session unavailable. Please sign in again.", "error");
      return;
    }
    if (!openingMessage.trim()) {
      addToast("Please enter a message before creating a ticket.", "warning");
      return;
    }

    try {
      const ticket = await supportService.createTicket({
        userId: user.id,
        subject,
        message: openingMessage,
        category,
        assignedAdvisor: "Advisor Team"
      });

      setOpeningMessage("");
      setTickets((prev) => [ticket, ...prev]);
      setActiveTicket(ticket);
      setCreatingMode(false);

      const msg = await supportService.getMessages(ticket.id);
      setMessages(msg || []);
      addToast("Support ticket created", "success");
    } catch (error: any) {
      addToast(error?.message || "Failed to create support ticket", "error");
    }
  }

  async function sendMessage() {
    if (!activeTicket?.id || !user?.id || !newMessage.trim()) return;
    const content = newMessage.trim();
    setNewMessage("");
    try {
      const sent = await supportService.sendMessage(activeTicket.id, {
        senderUserId: user.id,
        content,
        senderType: "CLIENT"
      });
      setMessages((prev) => [...prev, sent]);
    } catch (error: any) {
      addToast(error?.message || "Unable to send message", "error");
      setNewMessage(content);
    }
  }

  return (
    <main className="page-shell bank-page">
      <section className="bank-heading">
        <h1>Advisor Support Center</h1>
        <p>Secure banker-client messaging with complete ticket traceability.</p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bank-card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Secure Conversation</h2>
            {activeTicket ? <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusClass(activeTicket.status)}`}>{activeTicket.status}</span> : null}
          </div>

          {loading ? <div className="p-5"><div className="bank-card-muted p-4">Loading support workspace...</div></div> : null}

          {!activeTicket || creatingMode ? (
            <div className="space-y-3 p-5">
              <h3 className="text-sm font-semibold text-slate-800">Create a Support Ticket</h3>
              <input className="w-full px-3 py-2 rounded-lg border" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Ticket subject" />
              <select className="w-full px-3 py-2 rounded-lg border" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              <textarea className="w-full px-3 py-2 rounded-lg border min-h-[120px]" value={openingMessage} onChange={(e) => setOpeningMessage(e.target.value)} placeholder="Describe your request..." />
              <div className="flex gap-2">
                <button className="bank-btn-primary" onClick={createTicket}>Open Ticket & Start Conversation</button>
                {activeTicket ? <button className="bank-btn" onClick={() => setCreatingMode(false)}>Cancel</button> : null}
              </div>
            </div>
          ) : (
            <>
              <div className="bg-slate-50/60 p-4 h-[460px] overflow-y-auto space-y-3">
                {messages.length === 0 ? <p className="text-slate-500 text-sm">No messages yet.</p> : null}
                {messages.map((message) => {
                  const isClient = message.senderType === "CLIENT" || message.senderUserId === user?.id;
                  return (
                    <div key={message.id} className={`max-w-[80%] ${isClient ? "ml-auto" : "mr-auto"}`}>
                      <div className={`rounded-xl px-3 py-2 shadow-sm ${isClient ? "bg-blue-600 text-white" : "bg-white border border-blue-100 text-slate-900"}`}>
                        <p className="text-xs opacity-75 mb-1">{message.senderName || (isClient ? "You" : "Advisor")}</p>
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
                  sendMessage();
                }}
              >
                <input
                  className="flex-1 px-3 py-2 rounded-lg border"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Write a secure message to your advisor..."
                />
                <button type="submit" className="bank-btn-primary">Send</button>
              </form>
            </>
          )}
        </div>

        <aside className="bank-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-slate-900">Support Ticket</h2>
            <button className="bank-btn" onClick={() => setCreatingMode(true)}>New Ticket</button>
          </div>
          {!activeTicket ? <p className="text-sm text-slate-600">Open a ticket to view metadata.</p> : (
            <div className="space-y-3 text-sm">
              <div className="bank-card-muted p-3">
                <p className="text-slate-500">Ticket ID</p>
                <p className="font-semibold text-slate-900">{activeTicket.ticketIdentifier || `#${activeTicket.id}`}</p>
              </div>
              <div className="bank-card-muted p-3">
                <p className="text-slate-500">Status</p>
                <p className="font-semibold text-slate-900">{activeTicket.status}</p>
              </div>
              <div className="bank-card-muted p-3">
                <p className="text-slate-500">Category</p>
                <p className="font-semibold text-slate-900">{activeTicket.category}</p>
              </div>
              <div className="bank-card-muted p-3">
                <p className="text-slate-500">Creation Date</p>
                <p className="font-semibold text-slate-900">{createdAtLabel}</p>
              </div>
              <div className="bank-card-muted p-3">
                <p className="text-slate-500">Assigned Advisor</p>
                <p className="font-semibold text-slate-900">{activeTicket.assignedAdvisor || "Unassigned"}</p>
              </div>
              <div className="pt-2">
                <p className="text-slate-500 mb-2">Your Tickets</p>
                <div className="space-y-2 max-h-[220px] overflow-y-auto">
                  {tickets.map((ticket) => (
                    <button
                      key={ticket.id}
                      onClick={() => selectTicket(ticket)}
                      className={`w-full text-left rounded-lg border px-3 py-2 ${activeTicket?.id === ticket.id ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-white"}`}
                    >
                      <p className="font-semibold text-slate-900">{ticket.subject}</p>
                      <p className="text-xs text-slate-500">{ticket.ticketIdentifier} | {ticket.status}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}
