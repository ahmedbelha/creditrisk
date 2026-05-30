import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";

interface NavbarProps {
  onLoginClick: () => void;
  user: any;
  onLogout: () => void;
}

export function Navbar({ onLoginClick, user, onLogout }: NavbarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close profile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }

    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isProfileOpen]);

  const handleLogout = () => {
    authService.logout();
    onLogout();
    setIsProfileOpen(false);
    navigate("/", { replace: true });
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setIsProfileOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 glassmorphism-strong border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Premium Compass Logo */}
          <div className="flex items-center gap-4 cursor-pointer hover:opacity-90 transition" onClick={() => navigate("/")}>
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 bg-gradient-to-br from-premium-teal to-premium-sky rounded-lg blur-xl opacity-60 animate-pulse" />
              <div className="brand-icon relative w-10 h-10 flex items-center justify-center" style={{padding: '0'}}>
                <span className="text-white text-sm font-bold">₵</span>
                <div className="compass-ring" style={{inset: '6px'}} />
                <div className="compass-needle" style={{width: '1.5px', height: '8px'}} />
              </div>
            </div>
            <div>
              <h1 className="text-white font-bold text-lg tracking-tight">Compass Bank</h1>
              <p className="text-premium-sky text-xs font-medium">Premium Banking</p>
            </div>
          </div>

          {/* Navigation Links */}
          {user && (
            <div className="hidden md:flex items-center gap-8">
              <button
                onClick={() => handleNavigate("/dashboard")}
                className="text-white/70 hover:text-premium-teal transition-colors font-medium text-sm"
              >
                Dashboard
              </button>
              <button
                onClick={() => handleNavigate("/accounts")}
                className="text-white/70 hover:text-premium-teal transition-colors font-medium text-sm"
              >
                Accounts
              </button>
              <button
                onClick={() => handleNavigate("/loans")}
                className="text-white/70 hover:text-premium-teal transition-colors font-medium text-sm"
              >
                Loans
              </button>
              <button
                onClick={() => handleNavigate("/leasing")}
                className="text-white/70 hover:text-premium-teal transition-colors font-medium text-sm"
              >
                Leasing
              </button>
            </div>
          )}

          {/* Right side - Login/Profile */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg glassmorphism hover:bg-white/10 border border-white/10 transition-all"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-premium-teal to-premium-sky rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-white font-medium text-sm hidden sm:inline">
                    {user.name}
                  </span>
                  <svg
                    className={`w-4 h-4 text-white/60 transition-transform ${isProfileOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </button>

                {/* Premium Profile Dropdown */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-56 glassmorphism border border-white/10 rounded-lg shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                    {/* User info */}
                    <div className="px-4 py-4 border-b border-white/10 bg-white/5">
                      <p className="text-white font-semibold text-sm">{user.name}</p>
                      <p className="text-white/60 text-xs mt-1">{user.email}</p>
                      <div className="inline-block mt-2 px-3 py-1 bg-premium-teal/20 text-premium-teal text-xs rounded font-medium">
                        {user.role}
                      </div>
                    </div>

                    {/* Menu items */}
                    <div className="p-2 space-y-1">
                      <button
                        onClick={() => handleNavigate("/profile")}
                        className="w-full text-left px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors text-sm flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        My Profile
                      </button>

                      {user.role === "CLIENT" && (
                        <>
                          <button
                            onClick={() => handleNavigate("/documents")}
                            className="w-full text-left px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors text-sm flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Documents
                          </button>
                          <button
                            onClick={() => handleNavigate("/notifications")}
                            className="w-full text-left px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors text-sm flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            Notifications
                          </button>
                        </>
                      )}

                      {user.role === "ADMIN" && (
                        <button
                          onClick={() => handleNavigate("/admin")}
                          className="w-full text-left px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors text-sm flex items-center gap-2"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                          </svg>
                          Admin Panel
                        </button>
                      )}

                      <button
                        onClick={() => handleNavigate("/settings")}
                        className="w-full text-left px-3 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded transition-colors text-sm flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Settings
                      </button>
                    </div>

                    {/* Logout button */}
                    <div className="p-2 border-t border-white/10">
                      <button
                        onClick={handleLogout}
                        className="w-full px-3 py-2 text-premium-rose hover:text-premium-rose hover:bg-premium-rose/10 rounded transition-colors text-sm flex items-center gap-2 font-medium"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="premium-button px-6 py-2 text-sm font-semibold flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
