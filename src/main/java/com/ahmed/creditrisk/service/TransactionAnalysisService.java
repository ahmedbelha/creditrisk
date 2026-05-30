package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.*;
import com.ahmed.creditrisk.repository.BankAccountRepository;
import com.ahmed.creditrisk.repository.LeasingRequestRepository;
import com.ahmed.creditrisk.repository.LoanApplicationRepository;
import com.ahmed.creditrisk.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TransactionAnalysisService {

    private final TransactionRepository transactionRepository;
    private final BankAccountRepository bankAccountRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final LeasingRequestRepository leasingRequestRepository;

    public TransactionAnalysisService(TransactionRepository transactionRepository, BankAccountRepository bankAccountRepository,
                                      LoanApplicationRepository loanApplicationRepository, LeasingRequestRepository leasingRequestRepository) {
        this.transactionRepository = transactionRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.leasingRequestRepository = leasingRequestRepository;
    }

    public FinancialProfile analyzeClientProfile(User user) {
        // Calculate Total Balance
        List<BankAccount> accounts = bankAccountRepository.findByUserId(user.getId());
        BigDecimal totalBalance = accounts.stream()
                .map(BankAccount::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Fetch transactions for the last 90 days
        LocalDateTime ninetyDaysAgo = LocalDateTime.now().minusDays(90);
        List<Transaction> recentTransactions = transactionRepository.findByAccountUserIdAndTransactionDateAfter(user.getId(), ninetyDaysAgo);

        BigDecimal ninetyDaysDeposits = BigDecimal.ZERO;
        BigDecimal ninetyDaysWithdrawals = BigDecimal.ZERO;

        for (Transaction t : recentTransactions) {
            if (t.getType() == TransactionType.DEPOSIT) {
                ninetyDaysDeposits = ninetyDaysDeposits.add(t.getAmount());
            } else {
                ninetyDaysWithdrawals = ninetyDaysWithdrawals.add(t.getAmount());
            }
        }

        // Monthly averages (Fallback to 5000 income if no data to ensure demo works nicely)
        BigDecimal monthlyIncome = ninetyDaysDeposits.compareTo(BigDecimal.ZERO) > 0
                ? ninetyDaysDeposits.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP)
                : BigDecimal.valueOf(5200.0);
                
        BigDecimal monthlySpending = ninetyDaysWithdrawals.compareTo(BigDecimal.ZERO) > 0
                ? ninetyDaysWithdrawals.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP)
                : BigDecimal.valueOf(1850.0);

        // Active Debt Calculation
        List<LoanApplication> activeLoans = loanApplicationRepository.findByUserId(user.getId()).stream()
                .filter(l -> l.getStatus() == LoanStatus.APPROVED || l.getStatus() == LoanStatus.PENDING)
                .toList();
        BigDecimal monthlyDebt = activeLoans.stream()
                .map(l -> l.getMonthlyInstallmentEstimate() != null ? l.getMonthlyInstallmentEstimate() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<LeasingRequest> activeLeases = leasingRequestRepository.findByUserId(user.getId()).stream()
                .filter(l -> "APPROVED".equals(l.getStatus()) || "PENDING".equals(l.getStatus()))
                .toList();
        BigDecimal leaseDebt = activeLeases.stream()
                .map(l -> l.getMonthlyPayment() != null ? l.getMonthlyPayment() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
                
        BigDecimal totalMonthlyDebt = monthlyDebt.add(leaseDebt);

        // Affordability metrics
        BigDecimal disposableIncome = monthlyIncome.subtract(monthlySpending).subtract(totalMonthlyDebt);
        
        // DTI = Total Debt / Gross Monthly Income
        double dtiRatio = monthlyIncome.compareTo(BigDecimal.ZERO) > 0
                ? totalMonthlyDebt.divide(monthlyIncome, 4, RoundingMode.HALF_UP).doubleValue()
                : 0.0;

        // Savings Rate = (Income - Spending - Debt) / Income
        double savingsRate = monthlyIncome.compareTo(BigDecimal.ZERO) > 0
                ? disposableIncome.divide(monthlyIncome, 4, RoundingMode.HALF_UP).doubleValue()
                : 0.0;

        int stabilityScore = calculateStabilityScore(dtiRatio, savingsRate, totalBalance, accounts.size());

        return new FinancialProfile(
                totalBalance,
                monthlyIncome,
                monthlySpending,
                totalMonthlyDebt,
                disposableIncome,
                dtiRatio,
                savingsRate,
                stabilityScore
        );
    }

    private int calculateStabilityScore(double dtiRatio, double savingsRate, BigDecimal totalBalance, int accountCount) {
        int score = 50; // base score

        // DTI Impact
        if (dtiRatio < 0.20) score += 20;
        else if (dtiRatio < 0.35) score += 10;
        else if (dtiRatio > 0.50) score -= 20;

        // Savings Rate Impact
        if (savingsRate > 0.20) score += 15;
        else if (savingsRate > 0.10) score += 5;
        else if (savingsRate < 0.05) score -= 15;

        // Cash Buffer Impact (Assume 5000 is a good buffer)
        if (totalBalance.compareTo(BigDecimal.valueOf(10000)) > 0) score += 15;
        else if (totalBalance.compareTo(BigDecimal.valueOf(5000)) > 0) score += 5;
        else if (totalBalance.compareTo(BigDecimal.valueOf(500)) < 0) score -= 10;
        
        if (accountCount > 1) score += 5;

        return Math.min(Math.max(score, 0), 100);
    }

    public record FinancialProfile(
            BigDecimal totalAvailableBalance,
            BigDecimal averageMonthlyIncome,
            BigDecimal averageMonthlySpending,
            BigDecimal activeMonthlyDebt,
            BigDecimal disposableIncome,
            double debtToIncomeRatio,
            double savingsRate,
            int stabilityScore
    ) {}
}
