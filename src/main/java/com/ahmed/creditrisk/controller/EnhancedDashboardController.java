package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.*;
import com.ahmed.creditrisk.repository.*;
import com.ahmed.creditrisk.security.AuthUtils;
import com.ahmed.creditrisk.service.TransactionAnalysisService;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
public class EnhancedDashboardController {

    private final UserRepository userRepository;
    private final BankAccountRepository bankAccountRepository;
    private final TransactionRepository transactionRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final CardRepository cardRepository;
    private final FraudAlertRepository fraudAlertRepository;
    private final AuthUtils authUtils;
    private final TransactionAnalysisService transactionAnalysisService;

    public EnhancedDashboardController(
            UserRepository userRepository,
            BankAccountRepository bankAccountRepository,
            TransactionRepository transactionRepository,
            LoanApplicationRepository loanApplicationRepository,
            CardRepository cardRepository,
            FraudAlertRepository fraudAlertRepository,
            AuthUtils authUtils,
            TransactionAnalysisService transactionAnalysisService) {
        this.userRepository = userRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.transactionRepository = transactionRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.cardRepository = cardRepository;
        this.fraudAlertRepository = fraudAlertRepository;
        this.authUtils = authUtils;
        this.transactionAnalysisService = transactionAnalysisService;
    }

    /**
     * Get client dashboard data with real metrics
     */
    @GetMapping("/client")
    public ClientDashboardResponse getClientDashboard() {
        User user = authUtils.getCurrentUser()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));

        // Get all accounts for user
        List<BankAccount> accounts = bankAccountRepository.findByUserId(user.getId());
        
        TransactionAnalysisService.FinancialProfile profile = transactionAnalysisService.analyzeClientProfile(user);

        // Get recent transactions
        List<Transaction> recentTransactions = transactionRepository.findByAccountUserIdOrderByTransactionDateDesc(user.getId(), PageRequest.of(0, 10))
                .getContent();

        // Get active loans
        List<LoanApplication> activeLoans = loanApplicationRepository.findByUserIdAndStatus(user.getId(), LoanStatus.APPROVED);

        int creditScore = calculateCreditScore(user);
        List<Card> cards = cardRepository.findByAccountUserId(user.getId());
        List<FraudAlert> openAlerts = fraudAlertRepository.findByTransactionAccountUserIdAndStatus(user.getId(), FraudAlertStatus.OPEN);

        return new ClientDashboardResponse(
                user.getName(),
                user.getEmail(),
                profile.totalAvailableBalance(),
                profile.averageMonthlySpending(),
                creditScore,
                accounts.size(),
                activeLoans.size(),
                cards.size(),
                openAlerts.size(),
                accounts.stream().map(AccountSummary::new).collect(Collectors.toList()),
                recentTransactions.stream().map(TransactionSummary::new).collect(Collectors.toList()),
                activeLoans.stream().map(LoanSummary::new).collect(Collectors.toList()),
                calculateRiskLevel(creditScore),
                LocalDateTime.now(),
                profile.debtToIncomeRatio(),
                profile.savingsRate(),
                profile.stabilityScore(),
                buildMockChartData(profile.averageMonthlySpending(), profile.averageMonthlyIncome())
        );
    }

    /**
     * Get admin dashboard with platform metrics
     */
    @GetMapping("/admin")
    public AdminDashboardResponse getAdminDashboard() {
        // Verify admin role
        User user = authUtils.getCurrentUser()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));
        
        if (!"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }

        long totalUsers = userRepository.count();
        long totalAccounts = bankAccountRepository.count();
        long totalLoans = loanApplicationRepository.count();
        long totalTransactions = transactionRepository.count();
        long pendingLoans = loanApplicationRepository.countByStatus(LoanStatus.PENDING);
        List<FraudAlert> openFraudAlerts = fraudAlertRepository.findByStatus(FraudAlertStatus.OPEN);

        BigDecimal totalAssets = bankAccountRepository.findAll().stream()
                .map(BankAccount::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Transaction> recentTransactions = transactionRepository.findAll(PageRequest.of(0, 20)).getContent();
        List<LoanApplication> activeLoans = loanApplicationRepository.findByStatus(LoanStatus.APPROVED);

        return new AdminDashboardResponse(
                totalUsers,
                totalAccounts,
                totalLoans,
                totalTransactions,
                totalAssets,
                pendingLoans,
                openFraudAlerts.size(),
                activeLoans.stream().map(loan -> new LoanStatistic(loan.getId(), loan.getAmount(), loan.getStatus().toString())).collect(Collectors.toList()),
                recentTransactions.stream().map(TransactionSummary::new).collect(Collectors.toList()),
                openFraudAlerts.stream().map(alert -> new FraudAlertSummary(alert.getId(), alert.getReason(), alert.getCreatedAt())).collect(Collectors.toList()),
                LocalDateTime.now()
        );
    }

    private int calculateCreditScore(User user) {
        int score = 700;
        List<BankAccount> accounts = bankAccountRepository.findByUserId(user.getId());
        if (accounts.size() >= 2) score += 20;
        long transactionCount = transactionRepository.findByAccountUserId(user.getId()).size();
        if (transactionCount > 50) score += 30;
        List<LoanApplication> loans = loanApplicationRepository.findByUserId(user.getId());
        long completedLoans = loans.stream().filter(l -> "COMPLETED".equals(l.getStatus().toString())).count();
        score += (completedLoans * 5);
        return Math.min(score, 850);
    }

    private String calculateRiskLevel(int creditScore) {
        if (creditScore >= 750) return "Low";
        if (creditScore >= 650) return "Medium";
        return "High";
    }

    private List<ChartDataPoint> buildMockChartData(BigDecimal avgSpending, BigDecimal avgIncome) {
        List<ChartDataPoint> data = new ArrayList<>();
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun"};
        double baseSpend = avgSpending.doubleValue();
        double baseIncome = avgIncome.doubleValue();

        for (int i = 0; i < 6; i++) {
            double varSpend = baseSpend * (0.8 + Math.random() * 0.4); // +/- 20% variance
            double varIncome = baseIncome * (0.95 + Math.random() * 0.1); // +/- 5% variance
            data.add(new ChartDataPoint(months[i], BigDecimal.valueOf(varSpend), BigDecimal.valueOf(varIncome)));
        }
        return data;
    }

    // Response DTOs
    public record ClientDashboardResponse(
            String userName,
            String email,
            BigDecimal totalBalance,
            BigDecimal monthlySpending,
            int creditScore,
            int accountCount,
            int loanCount,
            int cardCount,
            int fraudAlertCount,
            List<AccountSummary> accounts,
            List<TransactionSummary> recentTransactions,
            List<LoanSummary> activeLoans,
            String riskLevel,
            LocalDateTime lastUpdated,
            double debtToIncomeRatio,
            double savingsRate,
            int stabilityScore,
            List<ChartDataPoint> spendingTrend
    ) {}

    public record ChartDataPoint(String name, BigDecimal spending, BigDecimal income) {}

    public record AccountSummary(Long id, String accountNumber, String accountType, BigDecimal balance, String status) {
        public AccountSummary(BankAccount account) {
            this(account.getId(), account.getAccountNumber(), account.getAccountType().toString(), account.getBalance(), "ACTIVE");
        }
    }

    public record TransactionSummary(Long id, String type, BigDecimal amount, String description, LocalDateTime date, String status) {
        public TransactionSummary(Transaction transaction) {
            this(transaction.getId(), transaction.getType().toString(), transaction.getAmount(), transaction.getBeneficiaryName(), transaction.getTransactionDate(), "COMPLETED");
        }
    }

    public record LoanSummary(Long id, BigDecimal amount, String purpose, String status, BigDecimal monthlyPayment, int remaningTerm) {
        public LoanSummary(LoanApplication loan) {
            this(loan.getId(), loan.getAmount(), loan.getPurpose() != null ? loan.getPurpose().toString() : "OTHER", loan.getStatus().toString(), loan.getMonthlyInstallmentEstimate() != null ? loan.getMonthlyInstallmentEstimate() : BigDecimal.valueOf(500), loan.getDurationMonths() != null ? loan.getDurationMonths() : 12);
        }
    }

    public record AdminDashboardResponse(long totalUsers, long totalAccounts, long totalLoans, long totalTransactions, BigDecimal totalAssets, long pendingLoans, int fraudAlerts, List<LoanStatistic> loanStatistics, List<TransactionSummary> recentTransactions, List<FraudAlertSummary> openAlerts, LocalDateTime lastUpdated) {}
    public record LoanStatistic(Long id, BigDecimal amount, String status) {}
    public record FraudAlertSummary(Long id, String reason, LocalDateTime createdAt) {}
}
