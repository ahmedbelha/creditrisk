import React, { useState } from "react";
import { User, Mail, Phone, MapPin, Edit2, Save } from "lucide-react";
import authService from "../services/authService";
import { useToast } from "../components/Toast";

export default function ProfilePage() {
  const user = authService.getUser();
  const { addToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || "User",
    email: user?.email || "user@example.com",
    phone: "+1 (555) 123-4567",
    address: "123 Banking St, Finance City, FC 12345",
    bio: "Premium banking client"
  });

  const handleSave = () => {
    setEditing(false);
    addToast("Profile updated successfully", "success");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="relative z-10 w-full px-2 sm:px-3 lg:px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Profile</h1>
            <p className="text-slate-400">Manage your account information</p>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 rounded-lg text-blue-400 transition-colors"
          >
            {editing ? <Save size={18} /> : <Edit2 size={18} />}
            {editing ? "Save" : "Edit"}
          </button>
        </div>

        {/* Profile Card */}
        <div className="p-8 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
          <div className="flex items-start gap-6 mb-8">
            <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
              <User className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">{profile.name}</h2>
              <p className="text-slate-400">{user?.role || "Client"}</p>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  disabled={!editing}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  disabled={!editing}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Phone</label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  disabled={!editing}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Address</label>
                <input
                  type="text"
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  disabled={!editing}
                  className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-blue-500/50"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Bio</label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                disabled={!editing}
                className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-blue-500/50 h-24"
              />
            </div>
            {editing && (
              <button
                onClick={handleSave}
                className="w-full py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-medium transition-all"
              >
                Save Changes
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
