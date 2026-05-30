import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "../components/Toast";
import authService from "../services/authService";

type VerifyState = "idle" | "loading" | "success" | "error";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const token = searchParams.get("token") || "";
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [verifyState, setVerifyState] = useState<VerifyState>(token ? "loading" : "idle");
  const [verifyMessage, setVerifyMessage] = useState(token ? "Verifying your email..." : "Verification email sent.");
  const [resendLoading, setResendLoading] = useState(false);

  useEffect(() => {
    const runVerification = async () => {
      if (!token) {
        return;
      }
      setVerifyState("loading");
      try {
        const result = await authService.verifyEmail(token);
        setVerifyState("success");
        setVerifyMessage(result.message || "Email verified successfully");
        addToast("Email verified successfully", "success");
      } catch (error) {
        setVerifyState("error");
        setVerifyMessage((error as Error).message || "Verification failed");
        addToast((error as Error).message || "Verification failed", "error");
      }
    };

    runVerification();
  }, [token, addToast]);

  const statusTitle = useMemo(() => {
    if (verifyState === "success") return "Email Confirmed";
    if (verifyState === "error") return "Verification Failed";
    if (verifyState === "loading") return "Verifying Email";
    return "Verify Your Email";
  }, [verifyState]);

  const handleResend = async () => {
    if (!email.trim()) {
      addToast("Please enter your email address", "warning");
      return;
    }

    setResendLoading(true);
    try {
      const result = await authService.resendVerification(email.trim());
      addToast(result.message || "Verification email sent", "success");
      setVerifyState("idle");
      setVerifyMessage("A new verification email has been sent.");
    } catch (error) {
      addToast((error as Error).message || "Unable to resend email", "error");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-100 flex items-center justify-center px-4">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-300/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-300/30 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-lg p-8 rounded-2xl bg-white/90 border border-blue-100 shadow-2xl backdrop-blur-xl">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
            <img src="/compass-logo.svg" alt="Compass Bank logo" className="compass-logo-svg" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{statusTitle}</h1>
          <p className="mt-2 text-slate-600">{verifyMessage}</p>
        </div>

        {(verifyState === "idle" || verifyState === "error") && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2 rounded-lg bg-white border border-blue-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="button"
              disabled={resendLoading}
              onClick={handleResend}
              className="w-full py-2 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 disabled:from-slate-300 disabled:to-slate-300 text-white font-medium transition-all"
            >
              {resendLoading ? "Sending..." : "Resend verification email"}
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link to="/login" className="flex-1 text-center py-2 rounded-lg border border-blue-200 text-slate-700 hover:bg-blue-50 transition-colors">
            Go to Login
          </Link>
          {verifyState === "success" && (
            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="flex-1 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white font-medium transition-all"
            >
              Continue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
