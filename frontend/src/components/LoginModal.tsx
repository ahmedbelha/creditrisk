import { useState } from "react";
import authService, { type LoginRequest, type RegisterRequest } from "../services/authService";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: any) => void;
}

export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Login form state
  const [loginForm, setLoginForm] = useState<LoginRequest>({
    email: "",
    password: ""
  });

  // Register form state
  const [registerForm, setRegisterForm] = useState<RegisterRequest>({
    name: "",
    email: "",
    password: "",
    nationalId: ""
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await authService.login(loginForm);
      setSuccess("Login successful! Redirecting...");
      setTimeout(() => {
        onLoginSuccess(response);
        onClose();
      }, 500);
    } catch (err) {
      setError((err as Error).message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await authService.register(registerForm);
      setSuccess("Registration successful! Logging you in...");
      setTimeout(() => {
        onLoginSuccess(response);
        onClose();
      }, 500);
    } catch (err) {
      setError((err as Error).message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError("");
    setSuccess("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl w-full max-w-md p-8 border border-slate-700/50 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl -ml-20 -mb-20" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors z-10"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="text-center mb-8 relative z-10">
          {/* Compass Logo */}
          <div className="flex justify-center mb-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full blur opacity-75 animate-pulse" />
              <div className="relative w-16 h-16 bg-gradient-to-br from-slate-800 to-slate-900 rounded-full flex items-center justify-center border border-blue-500/50">
                <div className="text-white text-xl font-bold">C</div>
              </div>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">
            {isRegister ? "Create Your Account" : "Welcome Back"}
          </h1>
          <p className="text-slate-400 text-sm">
            {isRegister
              ? "Join Compass Bank for premium banking"
              : "Sign in to your Compass Bank account"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={isRegister ? handleRegister : handleLogin} className="space-y-4 relative z-10">
          {/* Register: Name field */}
          {isRegister && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={registerForm.name}
                onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                required={isRegister}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
              />
            </div>
          )}

          {/* Email field */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={isRegister ? registerForm.email : loginForm.email}
              onChange={(e) =>
                isRegister
                  ? setRegisterForm({ ...registerForm, email: e.target.value })
                  : setLoginForm({ ...loginForm, email: e.target.value })
              }
              required
              className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
            />
          </div>

          {/* Register: National ID field */}
          {isRegister && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">National ID</label>
              <input
                type="text"
                placeholder="XX-XXXX-XXX"
                value={registerForm.nationalId}
                onChange={(e) => setRegisterForm({ ...registerForm, nationalId: e.target.value })}
                required={isRegister}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
              />
            </div>
          )}

          {/* Password field */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={isRegister ? registerForm.password : loginForm.password}
              onChange={(e) =>
                isRegister
                  ? setRegisterForm({ ...registerForm, password: e.target.value })
                  : setLoginForm({ ...loginForm, password: e.target.value })
              }
              required
              className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
            />
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm flex items-start gap-2">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Success message */}
          {success && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-green-400 text-sm flex items-start gap-2">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{success}</span>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 mt-6"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {isRegister ? "Creating Account..." : "Signing In..."}
              </>
            ) : isRegister ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Toggle between login and register */}
        <div className="mt-6 text-center relative z-10">
          <p className="text-slate-400 text-sm">
            {isRegister ? "Already have an account?" : "Don't have an account?"}
            <button
              onClick={toggleMode}
              className="ml-2 text-blue-400 hover:text-blue-300 font-semibold transition-colors"
            >
              {isRegister ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>

        {/* Demo credentials hint */}
        {!isRegister && (
          <div className="mt-6 pt-6 border-t border-slate-700/50 relative z-10">
            <p className="text-xs text-slate-500 mb-3 text-center">Demo Credentials:</p>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="bg-slate-700/20 rounded p-2">
                <p className="font-semibold text-slate-300">Client: ahmed@bankdemo.com</p>
                <p className="text-slate-500">Password: client123</p>
              </div>
              <div className="bg-slate-700/20 rounded p-2">
                <p className="font-semibold text-slate-300">Admin: abelhassen234@gmail.com</p>
                <p className="text-slate-500">Password: ahmed</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LoginModal;
