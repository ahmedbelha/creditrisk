import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loanService, dashboardService } from "../services/apiService";
import authService from "../services/authService";
import { useToast } from "../components/Toast";
import { CheckCircle2, Calculator, Activity } from "lucide-react";

function ProductHero({ tag, title, text, cta, mediaType, mediaSource, accent = "teal", onCta }: any) {
  const navigate = useNavigate();
  return (
    <section className={`product-hero ${accent}`}>
      <div className="product-copy">
        <span className="eyebrow">{tag}</span>
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="hero-actions">
          <button className="button-primary" onClick={onCta}>{cta}</button>
          <button className="button-secondary" onClick={() => navigate("/support")}>Talk to an advisor</button>
        </div>
      </div>
      <div className="product-media-shell">
        {mediaType === "video" ? (
          <video className="product-media" src={mediaSource} autoPlay muted loop playsInline />
        ) : (
          <img className="product-media" src={mediaSource} alt={tag} />
        )}
      </div>
    </section>
  );
}

function EditorialCard({ title, text, footnote }: any) {
  return (
    <article className="editorial-card">
      <h3>{title}</h3>
      <p>{text}</p>
      {footnote ? <small>{footnote}</small> : null}
    </article>
  );
}

function ProductEditorial({ sections }: any) {
  return (
    <section className="editorial-grid">
      {sections.map((section: any) => (
        <EditorialCard key={section.title} title={section.title} text={section.text} footnote={section.footnote} />
      ))}
    </section>
  );
}

const studyLoanPhotos = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1600",
];

const loanPurposes = [
  { value: "CAR", label: "Car", baseRate: 6.4, maxTerm: 60 },
  { value: "HOUSE", label: "House", baseRate: 5.2, maxTerm: 240 },
  { value: "INVESTMENT", label: "Investment", baseRate: 8.1, maxTerm: 84 },
  { value: "AGRICULTURE", label: "Agriculture", baseRate: 5.8, maxTerm: 96 },
  { value: "EDUCATION", label: "Education", baseRate: 4.9, maxTerm: 72 },
  { value: "BUSINESS", label: "Business", baseRate: 7.4, maxTerm: 96 },
  { value: "PERSONAL", label: "Personal", baseRate: 9.2, maxTerm: 60 }
];

const currencyFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
function formatCurrency(value: number | string) { return currencyFormatter.format(Number(value || 0)); }
function clamp(value: number, min: number, max: number) { return Math.min(max, Math.max(min, value)); }

export default function LoansPage() {
  const user = authService.getUser();
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  const [profile, setProfile] = useState({
    purpose: "HOUSE",
    amount: 150000,    // Reasonable default for calculation
    term: 120,         // Reasonable default
    salary: 5000,      // Will be updated by dashboard API
    activeDebt: 0,
    stabilityScore: 50,
    downPayment: 0     // Start with no down payment
  });

  const [loanMessage, setLoanMessage] = useState("");
  const [loanSubmitting, setLoanSubmitting] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);

  useEffect(() => {
    if (user) {
      dashboardService.getClientDashboard().then((data: any) => {
        setProfile(prev => ({
          ...prev,
          salary: data.monthlySpending > 0 ? data.monthlySpending * 1.5 : 8500, // Derived
          stabilityScore: data.stabilityScore,
          activeDebt: data.debtToIncomeRatio * (data.monthlySpending * 1.5)
        }));
      }).catch(console.error);
    }
  }, [user]);

  const selectedPurpose = loanPurposes.find((purpose) => purpose.value === profile.purpose) || loanPurposes[0];
  
  const { riskScore, monthlyPayment, fidelityDiscount, stage, projectedDti, approvalProbability, hasInsufficientData } = useMemo(() => {
    // Coerce all to safe numbers
    const amount = Number(profile.amount) || 0;
    const salary = Number(profile.salary) || 0;
    const term = Number(profile.term) || 0;
    const downPayment = Number(profile.downPayment) || 0;
    const activeDebt = Number(profile.activeDebt) || 0;
    const stabilityScore = clamp(Number(profile.stabilityScore) || 50, 0, 100);

    // Check for insufficient data
    if (salary <= 0 || amount <= 0 || term <= 0) {
      return {
        riskScore: 0,
        monthlyPayment: 0,
        fidelityDiscount: 0,
        stage: "Insufficient Data",
        projectedDti: 0,
        approvalProbability: 0,
        hasInsufficientData: true
      };
    }

    // Clamp values to valid ranges
    const clampedTerm = clamp(term, 12, selectedPurpose.maxTerm);
    const clampedDownPayment = clamp(downPayment, 0, amount);
    const clampedActiveDebt = Math.max(0, activeDebt);

    // Calculate monthly payment using financed amount (amount - down payment)
    const financedAmount = Math.max(0, amount - clampedDownPayment);
    const baseDiscount = stabilityScore >= 80 ? 15 : stabilityScore >= 60 ? 5 : 0;
    const annualRate = selectedPurpose.baseRate * (1 - baseDiscount / 100) / 100;
    const monthlyRate = annualRate / 12;
    
    let mPayment = 0;
    if (monthlyRate > 0 && clampedTerm > 0) {
      const factor = Math.pow(1 + monthlyRate, clampedTerm);
      mPayment = Math.round((financedAmount * monthlyRate * factor) / (factor - 1));
    } else {
      mPayment = Math.round(financedAmount / Math.max(clampedTerm, 1));
    }

    // Calculate DTI using formula: (monthlyPayment + existingMonthlyDebt) / monthlyIncome * 100
    const totalMonthlyDebt = clampedActiveDebt + mPayment;
    const dtiPercentage = (totalMonthlyDebt / Math.max(salary, 1)) * 100;
    
    // Balanced Scoring System (0-100) exactly matching backend
    let score = 100;

    // 1. Salary rules
    if (salary < 3500) score -= 25;
    else if (salary <= 7000) score -= 10;

    // 2. DTI rules
    if (dtiPercentage > 40) score -= 30;
    else if (dtiPercentage >= 30) score -= 15;

    // 3. Down Payment
    const downPaymentRatio = clampedDownPayment / Math.max(amount, 1);
    if (downPaymentRatio >= 0.20) score += 10;

    // 4. Stability Score (financial history)
    if (stabilityScore < 40) score -= 15;
    else if (stabilityScore >= 75) score += 10;

    // 5. Job / other bonuses assumed positive here for simulation (+8 stable job)
    score += 8;

    // Clamp score to 0-100
    const finalScore = Math.round(clamp(score, 0, 100));
    
    // Approval Probability matches the score
    const approvalProb = finalScore;

    // Map stages strictly matching backend logic
    let stageStr = "";
    if (finalScore >= 80 && dtiPercentage <= 40) {
      stageStr = "High Probability";
    } else if (finalScore >= 60) {
      stageStr = "Under Review";
    } else {
      stageStr = "Low Probability";
    }
    
    let finalStage = "High Risk";
    if (finalScore >= 80) {
      finalStage = "Low Risk";
    } else if (finalScore >= 60) {
      finalStage = "Medium Risk";
    }

    return {
      riskScore: finalScore,
      monthlyPayment: mPayment,
      fidelityDiscount: baseDiscount,
      stage: finalStage,
      projectedDti: dtiPercentage, // Return as percentage, not decimal
      approvalProbability: approvalProb,
      hasInsufficientData: false
    };
  }, [profile, selectedPurpose]);

  function updateProfile(field: string, value: any) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  async function applyForLoan() {
    setLoanMessage("");
    if (!user) {
      addToast("Please sign in to apply for a loan", "warning");
      navigate("/login");
      return;
    }
    const amount = Number(profile.amount);
    const term = Number(profile.term);
    const salary = Number(profile.salary);
    const downPayment = Number(profile.downPayment);

    if (amount < 5000) {
      addToast("Requested amount must be at least $5,000", "warning");
      return;
    }
    if (term < 12 || term > selectedPurpose.maxTerm) {
      addToast(`Loan duration must be between 12 and ${selectedPurpose.maxTerm} months`, "warning");
      return;
    }
    if (salary <= 0) {
      addToast("Monthly income must be greater than 0", "warning");
      return;
    }
    if (downPayment < 0 || downPayment > amount) {
      addToast("Down payment must be between 0 and requested amount", "warning");
      return;
    }

    try {
      setLoanSubmitting(true);
      const body = await loanService.applyForLoan({
        userId: user.id,
        amount,
        durationMonths: term,
        monthlyIncome: salary,
        purpose: profile.purpose,
        applicantAge: 30,
        jobTitle: "Salaried applicant",
        clientSinceYears: 2,
        downPaymentBudget: downPayment
      });
      setLoanMessage(`Loan application #${body?.id || "submitted"} received. Stage: ${stage}. Estimated monthly payment: ${formatCurrency(monthlyPayment)}.`);
      addToast("Loan application submitted", "success");
    } catch (error: any) {
      const details = Array.isArray(error?.data?.details) ? error.data.details.join(" | ") : "";
      const reason = error?.message || error?.data?.error || "Could not submit loan application";
      setLoanMessage(details ? `${reason}: ${details}` : reason);
      addToast("Failed to submit loan application", "error");
    } finally {
      setLoanSubmitting(false);
    }
  }

  // SVG Progress Ring
  const ringCircumference = 2 * Math.PI * 40;

  return (
    <main className="page-shell">
      <ProductHero
        tag="Compass Smart Lending"
        title="Intelligent loans adapted to your real financial stability."
        text="Our engine instantly analyzes your debt-to-income ratio, savings behavior, and existing liabilities to offer you the safest, most affordable financing options possible."
        cta="Calculate Affordability"
        mediaType="image"
        mediaSource={studyLoanPhotos[0]}
        accent="sky"
        onCta={() => document.getElementById("simulator")?.scrollIntoView({ behavior: "smooth" })}
      />

      <section id="simulator" className="loan-studio" style={{ gap: 32 }}>
        <div className="loan-form-panel" style={{ flex: 1.5 }}>
          <div className="slice-heading compact">
            <span className="eyebrow" style={{ display: "flex", alignItems: "center", gap: 8 }}><Calculator size={16} /> Smart Simulator</span>
            <h2>Configure your loan</h2>
          </div>
          
          <div className="purpose-grid" style={{ marginBottom: 32 }}>
            {loanPurposes.map((purpose: any) => (
              <button
                key={purpose.value}
                className={profile.purpose === purpose.value ? "active" : ""}
                onClick={() => updateProfile("purpose", purpose.value)}
              >
                <span>{purpose.label}</span>
                <small>{purpose.baseRate}% base</small>
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Amount Slider */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <label style={{ fontWeight: 500 }}>Requested Amount</label>
                <strong style={{ color: "var(--color-primary)" }}>{formatCurrency(profile.amount)}</strong>
              </div>
              <input type="range" min={5000} max={500000} step={1000} value={profile.amount} onChange={(e) => updateProfile("amount", e.target.value)} style={{ width: "100%", accentColor: "var(--color-primary)" }} />
            </div>

            {/* Down Payment Slider */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <label style={{ fontWeight: 500 }}>Down Payment</label>
                <strong style={{ color: "var(--color-primary)" }}>{formatCurrency(profile.downPayment)}</strong>
              </div>
              <input type="range" min={0} max={profile.amount} step={1000} value={profile.downPayment} onChange={(e) => updateProfile("downPayment", e.target.value)} style={{ width: "100%", accentColor: "var(--color-primary)" }} />
              <small style={{ color: "rgba(255,255,255,0.5)" }}>{Math.round((profile.downPayment / profile.amount) * 100)}% of total amount</small>
            </div>

            {/* Term Slider */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <label style={{ fontWeight: 500 }}>Duration (Months)</label>
                <strong style={{ color: "var(--color-primary)" }}>{profile.term} months</strong>
              </div>
              <input type="range" min={12} max={selectedPurpose.maxTerm} step={12} value={profile.term} onChange={(e) => updateProfile("term", e.target.value)} style={{ width: "100%", accentColor: "var(--color-primary)" }} />
            </div>
            
            <hr style={{ borderColor: "rgba(255,255,255,0.1)", margin: "8px 0" }} />
            
            <div className="field-grid">
              <label>
                Monthly Salary <span style={{ opacity: 0.5 }}>(Verified)</span>
                <input type="number" min={0} value={profile.salary} onChange={(e) => updateProfile("salary", e.target.value)} />
              </label>
              <label>
                Existing Monthly Debt
                <input type="number" min={0} value={profile.activeDebt} onChange={(e) => updateProfile("activeDebt", e.target.value)} />
              </label>
            </div>
          </div>
        </div>

        <aside className="loan-result-panel" style={{ flex: 1, display: "flex", flexDirection: "column", background: "rgba(15,23,42,0.9)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(20px)" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <span className="mono-label" style={{ display: "block", marginBottom: 16 }}>Approval Probability</span>
            
            {hasInsufficientData ? (
              <div style={{ padding: 32, textAlign: "center" }}>
                <p style={{ fontSize: "1.125rem", color: "rgba(255,255,255,0.6)", marginBottom: 16 }}>
                  Insufficient Data
                </p>
                <p style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.4)", lineHeight: 1.6 }}>
                  Please enter or adjust loan amount, duration, and monthly income to see your approval probability and credit score.
                </p>
              </div>
            ) : (
              <>
                {/* SVG Progress Ring */}
                <div style={{ position: "relative", width: 120, height: 120, margin: "0 auto" }}>
                  <svg width="120" height="120" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke={riskScore >= 60 ? "var(--color-primary)" : "#f43f5e"} strokeWidth="8"
                      strokeDasharray={2 * Math.PI * 40} strokeDashoffset={2 * Math.PI * 40 - (riskScore / 100) * 2 * Math.PI * 40} strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 0.5s ease-in-out", transform: "rotate(-90deg)", transformOrigin: "50% 50%" }} />
                  </svg>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                    <strong style={{ fontSize: "2rem", lineHeight: 1 }}>{approvalProbability}%</strong>
                    <small style={{ fontSize: "0.7rem", opacity: 0.7 }}>approval</small>
                  </div>
                </div>
                
            <p style={{ marginTop: 16, color: riskScore >= 75 ? "var(--color-primary)" : riskScore >= 50 ? "#f0ad4e" : "#f43f5e", fontWeight: 500 }}>
              {stage === "Low Risk"
                ? <><CheckCircle2 size={16} style={{ display: "inline", marginBottom: 2 }}/> Low risk profile</>
                : stage === "Medium Risk"
                ? <><Activity size={16} style={{ display: "inline", marginBottom: 2 }}/> Medium risk profile</>
                : <><Activity size={16} style={{ display: "inline", marginBottom: 2 }}/> High risk profile</>}
            </p>
              </>
            )}
          </div>

          <div className="result-list" style={{ marginTop: "auto" }}>
            {!hasInsufficientData && (
              <>
                <span style={{ display: "flex", justifyContent: "space-between" }}>Credit Score <strong>{riskScore}/100</strong></span>
                <span style={{ display: "flex", justifyContent: "space-between" }}>Projected DTI <strong style={{ color: projectedDti > 50 ? "#f43f5e" : projectedDti > 40 ? "#f0ad4e" : "white" }}>{projectedDti.toFixed(1)}%</strong></span>
                <span style={{ display: "flex", justifyContent: "space-between" }}>Fidelity discount <strong>{fidelityDiscount}%</strong></span>
                <span style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 12, marginTop: 4 }}>
                  Monthly Payment <strong style={{ fontSize: "1.25rem", color: "var(--color-primary)" }}>{formatCurrency(monthlyPayment)}</strong>
                </span>
              </>
            )}
          </div>

          <div className="summary-actions" style={{ marginTop: 32 }}>
            <button className="button-primary" onClick={applyForLoan} disabled={loanSubmitting || hasInsufficientData || riskScore < 35} style={{ width: "100%" }}>
              {loanSubmitting ? "Processing..." : "Submit Application"}
            </button>
            <button className="button-secondary" onClick={() => setShowCompareModal(true)} style={{ width: "100%" }}>Compare Offers</button>
          </div>
          {loanMessage ? <p className="action-feedback" style={{ background: "rgba(15,23,42,0.8)", padding: 12, borderRadius: 8, marginTop: 16, border: "1px solid rgba(255,255,255,0.1)", fontSize: "0.875rem" }}>{loanMessage}</p> : null}
        </aside>
      </section>

      {/* Compare Offers Modal */}
      {showCompareModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(10px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ background: "rgba(15,23,42,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, width: "100%", maxWidth: 900, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: 24, borderBottom: "1px solid rgba(255,255,255,0.1)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1.5rem" }}>Comparison Engine</h3>
              <button onClick={() => setShowCompareModal(false)} style={{ background: "transparent", border: "none", color: "white", cursor: "pointer", fontSize: "1.5rem" }}>&times;</button>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, padding: 24 }}>
              {[
                { title: "Aggressive", adjTerm: Math.max(12, profile.term - 24), rec: false },
                { title: "Balanced", adjTerm: profile.term, rec: true },
                { title: "Conservative", adjTerm: Math.min(selectedPurpose.maxTerm, profile.term + 24), rec: false }
              ].map((opt) => {
                const optPay = Math.round(((profile.amount - profile.downPayment) * (1 + (selectedPurpose.baseRate * (1 - fidelityDiscount/100)) / 100)) / opt.adjTerm);
                const optCost = optPay * opt.adjTerm;
                
                return (
                  <div key={opt.title} style={{ background: opt.rec ? "rgba(56, 189, 248, 0.1)" : "rgba(255,255,255,0.03)", border: opt.rec ? "1px solid var(--color-primary)" : "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: 24, position: "relative" }}>
                    {opt.rec && <span style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "var(--color-primary)", color: "white", padding: "4px 12px", borderRadius: 20, fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase" }}>Recommended</span>}
                    <h4 style={{ margin: "0 0 16px", color: "white", textAlign: "center" }}>{opt.title}</h4>
                    <div style={{ textAlign: "center", marginBottom: 24 }}>
                      <strong style={{ fontSize: "2rem", color: opt.rec ? "var(--color-primary)" : "white" }}>{formatCurrency(optPay)}<span style={{ fontSize: "1rem", color: "rgba(255,255,255,0.5)" }}>/mo</span></strong>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: "0.875rem" }}>
                      <span style={{ display: "flex", justifyContent: "space-between" }}>Duration <strong>{opt.adjTerm} months</strong></span>
                      <span style={{ display: "flex", justifyContent: "space-between" }}>Total Cost <strong>{formatCurrency(optCost)}</strong></span>
                      <span style={{ display: "flex", justifyContent: "space-between" }}>Interest Paid <strong>{formatCurrency(optCost - (profile.amount - profile.downPayment))}</strong></span>
                    </div>
                    <button className={opt.rec ? "button-primary" : "button-secondary"} style={{ width: "100%", marginTop: 24 }} onClick={() => { updateProfile("term", opt.adjTerm); setShowCompareModal(false); }}>Select {opt.adjTerm} mo</button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ProductEditorial
        sections={[
          {
            title: "Dynamic Eligibility Engine",
            text: "Approval scores instantly react to your DTI constraints, savings history, and down payment ratio. High DTI strictly limits risky borrowing.",
            footnote: "Based on real-time transaction analysis."
          },
          {
            title: "Fidelity Premium",
            text: "Strong financial stability and proven account maturity unlock substantial fidelity discounts on base interest rates.",
            footnote: "Loyalty mathematically rewarded."
          },
          {
            title: "Smart Comparison",
            text: "The comparison engine evaluates conservative vs aggressive scenarios, highlighting the mathematically optimal route for your specific income.",
            footnote: "Advisory integrated."
          }
        ]}
      />
    </main>
  );
}
