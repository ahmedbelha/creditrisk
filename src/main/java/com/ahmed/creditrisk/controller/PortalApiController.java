package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.BankAccount;
import com.ahmed.creditrisk.entity.FraudAlert;
import com.ahmed.creditrisk.entity.LoanApplication;
import com.ahmed.creditrisk.entity.Transaction;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.model.OfferRecommendation;
import com.ahmed.creditrisk.repository.BankAccountRepository;
import com.ahmed.creditrisk.repository.FraudAlertRepository;
import com.ahmed.creditrisk.repository.LoanApplicationRepository;
import com.ahmed.creditrisk.repository.TransactionRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.service.OfferRecommendationService;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/portal")
public class PortalApiController {

    private final UserRepository userRepository;
    private final BankAccountRepository bankAccountRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final TransactionRepository transactionRepository;
    private final FraudAlertRepository fraudAlertRepository;
    private final OfferRecommendationService offerRecommendationService;

    public PortalApiController(UserRepository userRepository, BankAccountRepository bankAccountRepository,
                               LoanApplicationRepository loanApplicationRepository,
                               TransactionRepository transactionRepository,
                               FraudAlertRepository fraudAlertRepository,
                               OfferRecommendationService offerRecommendationService) {
        this.userRepository = userRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.transactionRepository = transactionRepository;
        this.fraudAlertRepository = fraudAlertRepository;
        this.offerRecommendationService = offerRecommendationService;
    }

    @GetMapping("/home")
    public HomeResponse getHomeData() {
        List<UserCard> clients = userRepository.findAll().stream()
                .sorted(Comparator.comparing(User::getId))
                .map(this::toUserCard)
                .toList();

        List<OfferRecommendation> featuredOffers = clients.isEmpty()
                ? List.of()
                : offerRecommendationService.recommendForUser(clients.get(0).id());

        return new HomeResponse(
                "Compass Bank",
                "Bank smarter with a digital-first platform for accounts, loan intelligence, fraud detection, and targeted customer offers.",
                new Metrics(
                        userRepository.count(),
                        bankAccountRepository.count(),
                        loanApplicationRepository.count(),
                        fraudAlertRepository.count()
                ),
                clients,
                featuredOffers
        );
    }

    @GetMapping("/workspace")
    public WorkspaceResponse getWorkspaceData() {
        return new WorkspaceResponse(
                userRepository.findAll().stream().sorted(Comparator.comparing(User::getId)).map(this::toUserCard).toList(),
                bankAccountRepository.findAll().stream().sorted(Comparator.comparing(BankAccount::getId)).map(this::toAccountCard).toList(),
                loanApplicationRepository.findAll().stream().sorted(Comparator.comparing(LoanApplication::getId).reversed()).map(this::toLoanCard).toList(),
                transactionRepository.findAll().stream().sorted(Comparator.comparing(Transaction::getTransactionDate).reversed()).map(this::toTransactionCard).toList(),
                fraudAlertRepository.findAll().stream().sorted(Comparator.comparing(FraudAlert::getCreatedAt).reversed()).map(this::toAlertCard).toList()
        );
    }

    @GetMapping("/clients/{id}")
    public ClientPortalResponse getClientPortal(@PathVariable @NonNull Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        List<AccountCard> accounts = bankAccountRepository.findByUserId(id).stream()
                .sorted(Comparator.comparing(BankAccount::getId))
                .map(this::toAccountCard)
                .toList();
        List<LoanCard> loans = loanApplicationRepository.findByUserId(id).stream().map(this::toLoanCard).toList();
        List<TransactionCard> transactions = transactionRepository.findByAccountUserId(id).stream()
                .sorted(Comparator.comparing(Transaction::getTransactionDate).reversed())
                .map(this::toTransactionCard)
                .toList();
        List<AlertCard> alerts = fraudAlertRepository.findByTransactionAccountUserId(id).stream()
                .sorted(Comparator.comparing(FraudAlert::getCreatedAt).reversed())
                .map(this::toAlertCard)
                .toList();
        List<OfferRecommendation> offers = offerRecommendationService.recommendForUser(id);

        BigDecimal totalBalance = bankAccountRepository.findByUserId(id).stream()
                .map(BankAccount::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new ClientPortalResponse(
                toUserCard(user),
                totalBalance,
                accounts,
                loans,
                transactions,
                alerts,
                offers
        );
    }

    private UserCard toUserCard(User user) {
        return new UserCard(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getNationalId());
    }

    private AccountCard toAccountCard(BankAccount account) {
        return new AccountCard(account.getId(), account.getAccountNumber(), account.getAccountType().name(),
                account.getBalance(), account.getUser().getId(), account.getUser().getName());
    }

    private LoanCard toLoanCard(LoanApplication loanApplication) {
        return new LoanCard(
                loanApplication.getId(),
                loanApplication.getAmount(),
                loanApplication.getCreditScore(),
                loanApplication.getStatus().name(),
                loanApplication.getPurpose().name(),
                loanApplication.getApplicantAge(),
                loanApplication.getJobTitle(),
                loanApplication.getClientSinceYears(),
                loanApplication.getDownPaymentBudget(),
                loanApplication.getProcessingStage().name(),
                loanApplication.getMonthlyInstallmentEstimate(),
                loanApplication.getFidelityScore(),
                loanApplication.getFidelityDiscountRate(),
                loanApplication.getDecisionComment(),
                loanApplication.getUser().getId(),
                loanApplication.getUser().getName()
        );
    }

    private TransactionCard toTransactionCard(Transaction transaction) {
        return new TransactionCard(
                transaction.getId(),
                transaction.getType().name(),
                transaction.getAmount(),
                transaction.getBeneficiaryName(),
                transaction.getTransactionDate().toString(),
                transaction.isTrustedBeneficiary(),
                transaction.isVerificationEmailSent(),
                transaction.getAccount().getId(),
                transaction.getAccount().getAccountNumber()
        );
    }

    private AlertCard toAlertCard(FraudAlert fraudAlert) {
        return new AlertCard(
                fraudAlert.getId(),
                fraudAlert.getReason(),
                fraudAlert.getStatus().name(),
                fraudAlert.getCreatedAt().toString(),
                fraudAlert.getTransaction().getId()
        );
    }

    public record HomeResponse(
            String bankName,
            String description,
            Metrics metrics,
            List<UserCard> clients,
            List<OfferRecommendation> featuredOffers
    ) {}

    public record Metrics(long totalUsers, long totalAccounts, long totalLoans, long totalAlerts) {}

    public record UserCard(Long id, String name, String email, String role, String nationalId) {}

    public record AccountCard(
            Long id, String accountNumber, String accountType, BigDecimal balance, Long userId, String ownerName
    ) {}

    public record LoanCard(
            Long id, BigDecimal amount, Integer creditScore, String status, String purpose, Integer applicantAge,
            String jobTitle, Integer clientSinceYears, BigDecimal downPaymentBudget, String processingStage,
            BigDecimal monthlyInstallmentEstimate, Integer fidelityScore, Double fidelityDiscountRate,
            String decisionComment, Long userId, String userName
    ) {}

    public record TransactionCard(
            Long id, String type, BigDecimal amount, String beneficiaryName, String transactionDate,
            boolean trustedBeneficiary, boolean verificationEmailSent, Long accountId, String accountNumber
    ) {}

    public record AlertCard(
            Long id, String reason, String status, String createdAt, Long transactionId
    ) {}

    public record WorkspaceResponse(
            List<UserCard> users,
            List<AccountCard> accounts,
            List<LoanCard> loans,
            List<TransactionCard> transactions,
            List<AlertCard> alerts
    ) {}

    public record ClientPortalResponse(
            UserCard user,
            BigDecimal totalBalance,
            List<AccountCard> accounts,
            List<LoanCard> loans,
            List<TransactionCard> transactions,
            List<AlertCard> alerts,
            List<OfferRecommendation> offers
    ) {}
}
