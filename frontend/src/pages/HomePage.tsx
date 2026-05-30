import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Zap, TrendingUp, Lock, Users, BarChart3, FileText, ArrowRight, Check, Shield, Zap as Lightning } from "lucide-react";
import { useAuth } from "../components/Toast";

export default function HomePage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-sky-50 relative overflow-hidden text-slate-900">
      {/* Premium Animated Background Glows */}
      <div className="hero-glow hero-glow-1 opacity-30" />
      <div className="hero-glow hero-glow-2 opacity-20" />
      <div className="hero-glow hero-glow-3 opacity-20" />
      
      {/* Noise Overlay */}
      <div className="noise opacity-10" />

      {/* Premium Luxury Navigation */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/85 border-b border-blue-100 backdrop-blur-xl shadow-sm' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Premium Logo with Compass Animation */}
          <div className="flex items-center gap-4 cursor-pointer hover:opacity-90 transition" onClick={() => navigate("/")}>
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 bg-gradient-to-br from-premium-teal to-premium-sky rounded-lg blur-xl opacity-60 animate-pulse" />
              <div className="brand-icon relative w-12 h-12 flex items-center justify-center">
                <img src="/compass-logo.svg" alt="Compass Bank logo" className="compass-logo-svg" />
              </div>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-slate-900 font-bold text-lg tracking-tight">Compass Bank</h1>
              <p className="text-blue-600 text-xs font-medium">Premium Digital Banking</p>
            </div>
          </div>
          
          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-slate-600 hover:text-blue-700 transition font-medium text-sm">Features</a>
            <a href="#why-compass" className="text-slate-600 hover:text-blue-700 transition font-medium text-sm">Why Compass</a>
            <a href="#security" className="text-slate-600 hover:text-blue-700 transition font-medium text-sm">Security</a>
          </div>

          {/* Premium Sign In Button */}
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md transition"
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Premium Cinematic Hero Section */}
      <section className="relative pt-40 pb-32 px-6 z-10">
        <div className="max-w-6xl mx-auto">
          {/* Premium Badge */}
          <div className="flex justify-center mb-8">
            <div className="px-6 py-3 max-w-fit rounded-full bg-white border border-blue-100 shadow-sm">
              <span className="text-blue-700 text-sm font-semibold flex items-center gap-2">
                <Lightning className="w-4 h-4" /> Next Generation Fintech Banking
              </span>
            </div>
          </div>

          {/* Large Hero Typography */}
          <div className="text-center mb-12">
            <h1 className="text-6xl md:text-7xl font-bold text-slate-900 mb-6 leading-tight tracking-tight">
              <span className="text-blue-700">Wealth Management</span><br/>
              <span className="text-slate-900">Reimagined</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-600 max-w-3xl mx-auto font-light leading-relaxed">
              Experience the future of banking with our AI-powered platform designed for the modern investor. 
              Premium features, luxury interface, and institutional-grade security in one elegant ecosystem.
            </p>
          </div>

          {/* Premium CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-20">
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 text-lg font-semibold flex items-center justify-center gap-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md transition"
            >
              Start Your Journey <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 text-blue-700 font-semibold border border-blue-200 bg-white hover:bg-blue-50 rounded-xl transition text-lg"
            >
              Explore Features
            </button>
          </div>

          {/* Premium Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { value: "50K+", label: "Active Clients", icon: "👥" },
              { value: "$2.5B+", label: "Assets Managed", icon: "💰" },
              { value: "10M+", label: "Daily Transactions", icon: "⚡" },
              { value: "99.9%", label: "Platform Uptime", icon: "🛡️" }
            ].map((stat, idx) => (
              <div key={idx} className="text-center bg-white border border-blue-100 rounded-2xl shadow-sm p-6">
                <div className="text-4xl mb-3">{stat.icon}</div>
                <div className="text-3xl font-bold text-blue-700 mb-2">
                  {stat.value}
                </div>
                <div className="text-slate-600 text-sm font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Premium Features Section */}
      <section id="features" className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">Premium Banking Essentials</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">Enterprise-grade features designed for discerning investors</p>
          </div>

          {/* Feature Grid with Premium Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "📊",
                title: "Smart Credit Decisions",
                description: "AI-powered loan approvals with real-time credit scoring and risk assessment"
              },
              {
                icon: "⚡",
                title: "Instant Transactions",
                description: "Lightning-fast money transfers with multi-currency support and low fees"
              },
              {
                icon: "💼",
                title: "Wealth Management",
                description: "Comprehensive portfolio management and investment recommendations"
              },
              {
                icon: "🔐",
                title: "Bank-Grade Security",
                description: "Military-grade encryption and multi-factor authentication protection"
              },
              {
                icon: "📈",
                title: "Advanced Analytics",
                description: "Real-time financial insights and spending pattern analysis"
              },
              {
                icon: "📄",
                title: "Document Hub",
                description: "Secure storage and verification of all banking documents"
              }
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-white border border-blue-100 rounded-2xl shadow-sm p-6 group hover:scale-105 transition-transform"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Compass Premium Section */}
      <section id="why-compass" className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">Why Compass Leads</h2>
            <p className="text-xl text-slate-600">Premium positioning in the fintech landscape</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Feature List */}
            <div className="space-y-6">
              {[
                { icon: "✓", text: "Dark luxury design with Apple/Tesla-inspired elegance" },
                { icon: "✓", text: "Transparent fees with zero hidden charges" },
                { icon: "✓", text: "24/7 premium financial advisory available" },
                { icon: "✓", text: "Real-time fraud detection and alerts" },
                { icon: "✓", text: "Unlimited premium transfers" },
                { icon: "✓", text: "Institutional-grade security standards" }
              ].map((reason, idx) => (
                <div key={idx} className="flex gap-4 items-center group">
                  <div className="text-2xl text-blue-600 font-bold">{reason.icon}</div>
                  <p className="text-slate-700 text-lg group-hover:text-blue-700 transition">{reason.text}</p>
                </div>
              ))}
            </div>

            {/* Right Column - Premium Tiers */}
            <div className="space-y-6">
              {[
                { title: "Premium Checking", subtitle: "Unlimited transactions, no fees", icon: "💳" },
                { title: "Smart Savings", subtitle: "4.5% APY on eligible balances", icon: "💎" },
                { title: "Investment Account", subtitle: "Diversified portfolio options", icon: "📈" }
              ].map((tier, idx) => (
                <div key={idx} className="bg-white border border-blue-100 rounded-2xl shadow-sm p-6 group cursor-pointer">
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{tier.icon}</div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900 mb-1">{tier.title}</h4>
                      <p className="text-slate-600">{tier.subtitle}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Premium Security Section */}
      <section id="security" className="relative py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white border border-blue-100 rounded-3xl shadow-md p-8">
            <div className="flex items-start gap-8">
              <Shield className="w-16 h-16 text-blue-600 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-4xl font-bold text-slate-900 mb-8">Institutional Security Standards</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {[
                    { label: "256-bit SSL encryption", icon: "🔒" },
                    { label: "PCI DSS Level 1 compliance", icon: "✓" },
                    { label: "Multi-factor authentication", icon: "🔑" },
                    { label: "Biometric security", icon: "👆" },
                    { label: "Real-time fraud detection", icon: "🛡️" },
                    { label: "FDIC insurance coverage", icon: "💼" }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-3 rounded-lg hover:bg-blue-50 transition">
                      <div className="text-2xl">{item.icon}</div>
                      <p className="text-slate-700 font-medium">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Premium CTA Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white border-2 border-blue-100 rounded-3xl shadow-md text-center p-10">
            <div className="mb-8">
              <h2 className="text-5xl font-bold text-slate-900 mb-4">Ready to Elevate Your Banking?</h2>
              <p className="text-xl text-slate-600">Join the ranks of discerning investors who demand premium digital banking</p>
            </div>
            <button
              onClick={() => navigate("/login")}
              className="px-10 py-4 text-lg font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md transition"
            >
              Open Your Premium Account
            </button>
          </div>
        </div>
      </section>

      {/* Premium Footer */}
      <footer className="relative border-t border-blue-100 py-16 px-6 bg-white/60">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="brand-icon w-10 h-10 flex items-center justify-center">
                  <img src="/compass-logo.svg" alt="Compass Bank logo" className="compass-logo-svg" />
                </div>
                <h4 className="text-slate-900 font-bold text-lg">Compass Bank</h4>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">Premium digital banking for the modern world</p>
            </div>
            <div>
              <h4 className="text-slate-900 font-bold mb-4 text-sm uppercase tracking-wide">Products</h4>
              <ul className="space-y-2">
                {['Checking Accounts', 'Savings Accounts', 'Loans & Leasing'].map((item) => (
                  <li key={item}><a href="#" className="text-slate-600 hover:text-blue-700 transition text-sm">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-slate-900 font-bold mb-4 text-sm uppercase tracking-wide">Company</h4>
              <ul className="space-y-2">
                {['About Us', 'Blog', 'Careers'].map((item) => (
                  <li key={item}><a href="#" className="text-slate-600 hover:text-blue-700 transition text-sm">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-slate-900 font-bold mb-4 text-sm uppercase tracking-wide">Legal</h4>
              <ul className="space-y-2">
                {['Privacy Policy', 'Terms of Service', 'Security'].map((item) => (
                  <li key={item}><a href="#" className="text-slate-600 hover:text-blue-700 transition text-sm">{item}</a></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-blue-100 pt-8 text-center">
            <p className="text-slate-500 text-sm">&copy; 2026 Compass Bank. All rights reserved. Your trust is our mission.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
