import React, { useState } from "react";
import { Lock, Bell, Eye, Shield, LogOut, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";
import { useToast } from "../components/Toast";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState("security");
  const [settings, setSettings] = useState({
    twoFactorAuth: false,
    emailNotifications: true,
    pushNotifications: false,
    marketingEmails: false,
    biometricLogin: false,
    sessionTimeout: "30" // minutes
  });

  const handleLogout = () => {
    authService.logout();
    addToast("Logged out successfully", "success");
    navigate("/", { replace: true });
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      addToast("Account deletion request submitted", "info");
      handleLogout();
    }
  };

  const handleSaveSettings = () => {
    addToast("Settings saved successfully", "success");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="relative z-10 w-full px-2 sm:px-3 lg:px-4 py-8">
        <h1 className="text-4xl font-bold text-white mb-8">Settings</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl space-y-2">
              {[
                { id: "security", label: "Security", icon: Lock },
                { id: "notifications", label: "Notifications", icon: Bell },
                { id: "privacy", label: "Privacy", icon: Eye },
                { id: "account", label: "Account", icon: Shield }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      activeTab === tab.id
                        ? "bg-blue-600/30 text-blue-300 border border-blue-500/30"
                        : "text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    <Icon size={18} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            {/* Security Settings */}
            {activeTab === "security" && (
              <div className="p-8 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
                <h2 className="text-2xl font-bold text-white mb-6">Security Settings</h2>
                <div className="space-y-6">
                  {/* Two Factor Auth */}
                  <div className="flex items-center justify-between p-4 rounded-lg bg-slate-700/30">
                    <div>
                      <h3 className="text-white font-medium">Two-Factor Authentication</h3>
                      <p className="text-sm text-slate-400">Secure your account with 2FA</p>
                    </div>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.twoFactorAuth}
                        onChange={(e) => setSettings({ ...settings, twoFactorAuth: e.target.checked })}
                        className="w-5 h-5"
                      />
                    </label>
                  </div>

                  {/* Biometric Login */}
                  <div className="flex items-center justify-between p-4 rounded-lg bg-slate-700/30">
                    <div>
                      <h3 className="text-white font-medium">Biometric Login</h3>
                      <p className="text-sm text-slate-400">Use fingerprint or face recognition</p>
                    </div>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.biometricLogin}
                        onChange={(e) => setSettings({ ...settings, biometricLogin: e.target.checked })}
                        className="w-5 h-5"
                      />
                    </label>
                  </div>

                  {/* Session Timeout */}
                  <div className="p-4 rounded-lg bg-slate-700/30">
                    <h3 className="text-white font-medium mb-3">Session Timeout</h3>
                    <select
                      value={settings.sessionTimeout}
                      onChange={(e) => setSettings({ ...settings, sessionTimeout: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg bg-slate-600/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
                    >
                      <option value="15">15 minutes</option>
                      <option value="30">30 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="120">2 hours</option>
                    </select>
                  </div>

                  {/* Change Password */}
                  <button className="w-full py-2 px-4 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 text-blue-400 font-medium transition-colors">
                    Change Password
                  </button>
                </div>
              </div>
            )}

            {/* Notification Settings */}
            {activeTab === "notifications" && (
              <div className="p-8 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
                <h2 className="text-2xl font-bold text-white mb-6">Notification Preferences</h2>
                <div className="space-y-4">
                  {[
                    { key: "emailNotifications", label: "Email Notifications", desc: "Receive updates via email" },
                    { key: "pushNotifications", label: "Push Notifications", desc: "Get alerts on your device" },
                    { key: "marketingEmails", label: "Marketing Emails", desc: "Promotional offers and updates" }
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-4 rounded-lg bg-slate-700/30">
                      <div>
                        <h3 className="text-white font-medium">{item.label}</h3>
                        <p className="text-sm text-slate-400">{item.desc}</p>
                      </div>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings[item.key as keyof typeof settings] as boolean}
                          onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                          className="w-5 h-5"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Privacy Settings */}
            {activeTab === "privacy" && (
              <div className="p-8 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
                <h2 className="text-2xl font-bold text-white mb-6">Privacy Settings</h2>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-slate-700/30">
                    <h3 className="text-white font-medium mb-2">Profile Visibility</h3>
                    <select className="w-full px-4 py-2 rounded-lg bg-slate-600/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50">
                      <option>Private</option>
                      <option>Friends Only</option>
                      <option>Public</option>
                    </select>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-700/30">
                    <h3 className="text-white font-medium mb-2">Data Sharing</h3>
                    <select className="w-full px-4 py-2 rounded-lg bg-slate-600/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50">
                      <option>None</option>
                      <option>Analytics Only</option>
                      <option>Analytics & Marketing</option>
                    </select>
                  </div>
                  <button className="w-full py-2 px-4 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 text-blue-400 font-medium transition-colors">
                    View Your Data
                  </button>
                </div>
              </div>
            )}

            {/* Account Settings */}
            {activeTab === "account" && (
              <div className="p-8 rounded-lg bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl">
                <h2 className="text-2xl font-bold text-white mb-6">Account Settings</h2>
                <div className="space-y-4">
                  <button
                    onClick={handleSaveSettings}
                    className="w-full py-2 px-4 rounded-lg bg-green-600/20 hover:bg-green-600/30 border border-green-500/50 text-green-400 font-medium transition-colors"
                  >
                    Save All Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-yellow-600/20 hover:bg-yellow-600/30 border border-yellow-500/50 text-yellow-400 font-medium transition-colors"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 text-red-400 font-medium transition-colors"
                  >
                    <Trash2 size={18} />
                    Delete Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
