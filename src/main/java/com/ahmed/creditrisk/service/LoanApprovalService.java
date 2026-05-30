package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.LoanApplication;
import com.ahmed.creditrisk.entity.LoanProcessingStage;
import com.ahmed.creditrisk.entity.LoanPurpose;
import com.ahmed.creditrisk.entity.LoanStatus;
import com.ahmed.creditrisk.entity.User;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class LoanApprovalService {

    private final TransactionAnalysisService transactionAnalysisService;

    public LoanApprovalService(TransactionAnalysisService transactionAnalysisService) {
        this.transactionAnalysisService = transactionAnalysisService;
    }

    public LoanApplication evaluate(User user, BigDecimal amount, Integer durationMonths, Double monthlyIncome) {
        return evaluate(user, amount, durationMonths, monthlyIncome, LoanPurpose.PERSONAL, 30, "Not provided", 0, BigDecimal.ZERO);
    }

    public LoanApplication evaluate(User user, BigDecimal amount, Integer durationMonths, Double monthlyIncomeFallback,
                                    LoanPurpose purpose, Integer applicantAge, String jobTitle,
                                    Integer clientSinceYears, BigDecimal downPaymentBudget) {
        LoanPurpose safePurpose = purpose == null ? LoanPurpose.PERSONAL : purpose;
        String safeJobTitle = jobTitle == null || jobTitle.isBlank() ? "Not provided" : jobTitle.trim();
        BigDecimal safeDownPayment = downPaymentBudget == null ? BigDecimal.ZERO : downPaymentBudget;
        Integer safeApplicantAge = applicantAge == null ? 30 : applicantAge;
        Integer safeClientSinceYears = clientSinceYears == null ? 0 : clientSinceYears;

        // Fetch real data
        TransactionAnalysisService.FinancialProfile profile = transactionAnalysisService.analyzeClientProfile(user);
        BigDecimal realMonthlyIncome = profile.averageMonthlyIncome();
        if (realMonthlyIncome.compareTo(BigDecimal.valueOf(1000)) < 0 && monthlyIncomeFallback != null && monthlyIncomeFallback > 1000) {
            realMonthlyIncome = BigDecimal.valueOf(monthlyIncomeFallback); // fallback if no tx history
        }

        int score = calculateScore(amount, durationMonths, realMonthlyIncome.doubleValue(), safePurpose, safeApplicantAge, safeJobTitle,
                safeClientSinceYears, safeDownPayment, profile);
                
        int fidelityScore = calculateFidelityScore(score, safeClientSinceYears, realMonthlyIncome.doubleValue(), safeDownPayment, amount, profile.stabilityScore());
        double discountRate = calculateDiscountRate(fidelityScore);
        
        BigDecimal financedAmount = amount.subtract(safeDownPayment).max(BigDecimal.ZERO);
        BigDecimal monthlyInstallment = calculateMonthlyInstallment(financedAmount, durationMonths, discountRate);
        
        double dtiRatio;
        if (realMonthlyIncome.doubleValue() <= 0) {
            dtiRatio = 100.0;
        } else {
            BigDecimal totalProjectedDebt = profile.activeMonthlyDebt().add(monthlyInstallment);
            dtiRatio = totalProjectedDebt.divide(BigDecimal.valueOf(realMonthlyIncome.doubleValue()), 4, RoundingMode.HALF_UP).doubleValue() * 100.0;
        }

        LoanStatus status;
        if (score >= 80 && dtiRatio <= 40.0) status = LoanStatus.APPROVED;
        else if (score >= 60) status = LoanStatus.PENDING;
        else status = LoanStatus.REJECTED;

        LoanProcessingStage processingStage = status == LoanStatus.APPROVED ? LoanProcessingStage.OFFER_PREPARED 
                : (status == LoanStatus.PENDING ? LoanProcessingStage.RISK_REVIEW : LoanProcessingStage.REJECTED);
                
        String comment = buildDecisionComment(score, amount, realMonthlyIncome.doubleValue(), safePurpose, clientSinceYears,
                safeDownPayment, discountRate, dtiRatio);

        return new LoanApplication(
                amount,
                durationMonths,
                realMonthlyIncome.doubleValue(),
                safePurpose,
                safeApplicantAge,
                safeJobTitle,
                safeClientSinceYears,
                safeDownPayment,
                score,
                status,
                processingStage,
                comment,
                monthlyInstallment,
                fidelityScore,
                discountRate,
                user
        );
    }

    private int calculateScore(BigDecimal amount, Integer durationMonths, Double monthlyIncome, LoanPurpose purpose,
                               Integer applicantAge, String jobTitle, Integer clientSinceYears,
                               BigDecimal downPaymentBudget, TransactionAnalysisService.FinancialProfile profile) {
        int score = 100;

        // Salary rules
        if (monthlyIncome < 3500) score -= 25;
        else if (monthlyIncome <= 7000) score -= 10;

        // DTI rules
        BigDecimal financedAmount = amount.subtract(downPaymentBudget).max(BigDecimal.ZERO);
        BigDecimal requestedInstallment = calculateMonthlyInstallment(financedAmount, durationMonths, 0.0);
        BigDecimal totalProjectedDebt = profile.activeMonthlyDebt().add(requestedInstallment);
        
        double projectedDti;
        if (monthlyIncome <= 0) {
            projectedDti = 100.0;
        } else {
            projectedDti = totalProjectedDebt.divide(BigDecimal.valueOf(monthlyIncome), 4, RoundingMode.HALF_UP).doubleValue() * 100.0;
        }

        if (projectedDti > 40.0) score -= 30;
        else if (projectedDti >= 30.0) score -= 15;

        // Bank loyalty
        if (clientSinceYears > 5) score += 10;

        // Down payment
        BigDecimal downPaymentRatio = downPaymentBudget.divide(amount.max(BigDecimal.ONE), 4, RoundingMode.HALF_UP);
        if (downPaymentRatio.compareTo(BigDecimal.valueOf(0.20)) >= 0) score += 10;

        // Documents and Job Stability
        String job = jobTitle == null ? "" : jobTitle.toLowerCase();
        if (job.contains("unemployed") || job.contains("missing") || job.isBlank() || job.equals("not provided")) {
            score -= 20; // Incomplete documents / unstable
        } else {
            score += 8; // Stable profession
        }

        // Transaction/account history
        if (profile.stabilityScore() < 40) score -= 15;
        else if (profile.stabilityScore() >= 75) score += 10;

        return Math.min(Math.max(score, 0), 100);
    }

    private int calculateFidelityScore(int creditScore, Integer clientSinceYears, Double monthlyIncome,
                                       BigDecimal downPaymentBudget, BigDecimal amount, int stabilityScore) {
        int score = Math.min(creditScore, 60);
        score += Math.min(clientSinceYears * 5, 20);
        if (monthlyIncome >= 8000) score += 5;
        if (downPaymentBudget.compareTo(amount.multiply(BigDecimal.valueOf(0.15))) >= 0) score += 5;
        score += (stabilityScore > 70) ? 10 : 0;
        return Math.min(score, 100);
    }

    private double calculateDiscountRate(int fidelityScore) {
        if (fidelityScore >= 90) return 0.20;
        if (fidelityScore >= 80) return 0.15;
        if (fidelityScore >= 70) return 0.10;
        if (fidelityScore >= 60) return 0.05;
        return 0.0;
    }

    private BigDecimal calculateMonthlyInstallment(BigDecimal financedAmount, Integer durationMonths, double discountRate) {
        if (financedAmount == null || financedAmount.compareTo(BigDecimal.ZERO) <= 0) return BigDecimal.ZERO;
        if (durationMonths == null || durationMonths <= 0) return BigDecimal.ZERO;

        BigDecimal principal = financedAmount;
        double annualRate = 0.06 * (1.0 - discountRate); // Base 6%
        double r = annualRate / 12.0;
        int n = durationMonths;

        if (r == 0) return principal.divide(BigDecimal.valueOf(n), 2, RoundingMode.HALF_UP);

        double p = principal.doubleValue();
        double m = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        
        return BigDecimal.valueOf(m).setScale(2, RoundingMode.HALF_UP);
    }

    private String buildDecisionComment(int score, BigDecimal amount, Double monthlyIncome, LoanPurpose purpose,
                                        Integer clientSinceYears, BigDecimal downPaymentBudget, double discountRate, double dtiRatio) {
        String context = String.format(" Purpose: %s. Bank relationship: %d years. Current DTI: %d%%. Score: %d.", 
                purpose, clientSinceYears, Math.round(dtiRatio), score);
        if (score >= 80) {
            return "Approved based on low risk profile." + context;
        } else if (score >= 60) {
            return "Under Review. Manual verification required." + context;
        }
        return "Rejected due to high risk indicators." + context;
    }

}
