package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.AccountType;
import com.ahmed.creditrisk.entity.BankAccount;
import com.ahmed.creditrisk.entity.LoanApplication;
import com.ahmed.creditrisk.entity.Transaction;
import com.ahmed.creditrisk.entity.TransactionType;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.model.OfferRecommendation;
import com.ahmed.creditrisk.model.OfferCategory;
import com.ahmed.creditrisk.repository.BankAccountRepository;
import com.ahmed.creditrisk.repository.FraudAlertRepository;
import com.ahmed.creditrisk.repository.LoanApplicationRepository;
import com.ahmed.creditrisk.repository.TransactionRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.service.LoanApprovalService;
import com.ahmed.creditrisk.service.OfferRecommendationService;
import com.ahmed.creditrisk.service.TransactionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Controller;
import org.springframework.validation.BindingResult;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Controller
public class DashboardController {

    private final UserRepository userRepository;
    private final BankAccountRepository bankAccountRepository;
    private final TransactionRepository transactionRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final FraudAlertRepository fraudAlertRepository;
    private final TransactionService transactionService;
    private final LoanApprovalService loanApprovalService;
    private final OfferRecommendationService offerRecommendationService;

    public DashboardController(UserRepository userRepository, BankAccountRepository bankAccountRepository,
                               TransactionRepository transactionRepository,
                               LoanApplicationRepository loanApplicationRepository,
                               FraudAlertRepository fraudAlertRepository,
                               TransactionService transactionService,
                               LoanApprovalService loanApprovalService,
                               OfferRecommendationService offerRecommendationService) {
        this.userRepository = userRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.transactionRepository = transactionRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.fraudAlertRepository = fraudAlertRepository;
        this.transactionService = transactionService;
        this.loanApprovalService = loanApprovalService;
        this.offerRecommendationService = offerRecommendationService;
    }

    // Root "/" mapping removed - React SPA (index.html) is served from /static/ instead
    // The REST API endpoints (/api/*) handle all backend communication with the React frontend
    /*
    @GetMapping("/")
    public String home(Model model) {
        List<User> users = userRepository.findAll();
        model.addAttribute("users", users);
        model.addAttribute("totalUsers", userRepository.count());
        model.addAttribute("totalAccounts", bankAccountRepository.count());
        model.addAttribute("totalLoans", loanApplicationRepository.count());
        model.addAttribute("totalAlerts", fraudAlertRepository.count());
        model.addAttribute("featuredOffers", buildFeaturedOffers());
        model.addAttribute("platformTagline", "A smart digital bank for client onboarding, account visibility, loan analysis, alerts, and targeted product offers.");
        return "home";
    }
    */

    @GetMapping("/platform")
    public String dashboard(Model model) {
        populateDashboard(model);
        return "dashboard";
    }

    @GetMapping("/clients/{id}")
    public String clientPortal(@PathVariable @NonNull Long id, Model model) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "User not found"));

        List<BankAccount> accounts = bankAccountRepository.findByUserId(id);
        List<LoanApplication> loans = loanApplicationRepository.findByUserId(id);
        List<Transaction> transactions = transactionRepository.findByAccountUserId(id);
        List<com.ahmed.creditrisk.entity.FraudAlert> alerts = fraudAlertRepository.findByTransactionAccountUserId(id);
        List<OfferRecommendation> offers = offerRecommendationService.recommendForUser(user);

        BigDecimal totalBalance = accounts.stream()
                .map(BankAccount::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        model.addAttribute("user", user);
        model.addAttribute("accounts", accounts);
        model.addAttribute("loans", loans);
        model.addAttribute("transactions", transactions);
        model.addAttribute("alerts", alerts);
        model.addAttribute("offers", offers);
        model.addAttribute("totalBalance", totalBalance);
        model.addAttribute("primaryOffer", offers.stream().findFirst().orElse(
                new OfferRecommendation(
                        OfferCategory.SAVINGS_PLUS,
                        "Savings Plus Upgrade",
                        "This client can activate a smarter savings package with monthly monitoring.",
                        "Available immediately."
                )
        ));
        return "client-portal";
    }

    @PostMapping("/users")
    public String createUser(@Valid @ModelAttribute("userForm") UserForm form, BindingResult bindingResult,
                             Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateDashboard(model);
            return "dashboard";
        }
        User user = new User(form.getName(), form.getEmail(), form.getRole(), form.getNationalId());
        userRepository.save(user);
        redirectAttributes.addFlashAttribute("message", "User created successfully.");
        return "redirect:/platform";
    }

    @PostMapping("/accounts")
    public String createAccount(@Valid @ModelAttribute("accountForm") AccountForm form, BindingResult bindingResult,
                                Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateDashboard(model);
            return "dashboard";
        }

        User user = userRepository.findById(form.getUserId())
                .orElseThrow(() -> new ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "User not found"));
        BankAccount account = new BankAccount(
                "ACC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                form.getAccountType(),
                form.getInitialBalance(),
                user
        );
        bankAccountRepository.save(account);
        redirectAttributes.addFlashAttribute("message", "Account created successfully.");
        return "redirect:/platform";
    }

    @PostMapping("/loans")
    public String createLoan(@Valid @ModelAttribute("loanForm") @NonNull LoanForm form, BindingResult bindingResult,
                             Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateDashboard(model);
            return "dashboard";
        }

        User user = userRepository.findById(form.getUserId())
                .orElseThrow(() -> new ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "User not found"));
        LoanApplication loanApplication = loanApprovalService.evaluate(
                user,
                form.getAmount(),
                form.getDurationMonths(),
                form.getMonthlyIncome()
        );
        loanApplicationRepository.save(loanApplication);
        redirectAttributes.addFlashAttribute("message", "Loan request evaluated successfully.");
        return "redirect:/platform";
    }

    @PostMapping("/transactions")
    public String createTransaction(@Valid @ModelAttribute("transactionForm") TransactionForm form, BindingResult bindingResult,
                                    Model model, RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            populateDashboard(model);
            return "dashboard";
        }

        try {
            Transaction transaction = transactionService.createTransaction(
                    form.getAccountId(),
                    form.getType(),
                    form.getAmount(),
                    form.getBeneficiaryName(),
                    form.isTrustedBeneficiary()
            );
            redirectAttributes.addFlashAttribute("message", "Transaction saved with id " + transaction.getId() + ".");
            return "redirect:/platform";
        } catch (ResponseStatusException exception) {
            populateDashboard(model);
            model.addAttribute("message", exception.getReason());
            return "dashboard";
        }
    }

    private void populateDashboard(Model model) {
        model.addAttribute("users", userRepository.findAll());
        model.addAttribute("accounts", bankAccountRepository.findAll());
        model.addAttribute("transactions", transactionRepository.findAll());
        model.addAttribute("loans", loanApplicationRepository.findAll());
        model.addAttribute("alerts", fraudAlertRepository.findAll());
        model.addAttribute("totalUsers", userRepository.count());
        model.addAttribute("totalAccounts", bankAccountRepository.count());
        model.addAttribute("totalLoans", loanApplicationRepository.count());
        model.addAttribute("totalAlerts", fraudAlertRepository.count());
        model.addAttribute("accountTypes", AccountType.values());
        model.addAttribute("transactionTypes", TransactionType.values());
        model.addAttribute("featuredOffers", buildFeaturedOffers());
        model.addAttribute("platformTagline", "Operations workspace for account creation, loan evaluation, notifications, and fraud review.");
        if (!model.containsAttribute("userForm")) {
            model.addAttribute("userForm", new UserForm());
        }
        if (!model.containsAttribute("accountForm")) {
            model.addAttribute("accountForm", new AccountForm());
        }
        if (!model.containsAttribute("loanForm")) {
            model.addAttribute("loanForm", new LoanForm());
        }
        if (!model.containsAttribute("transactionForm")) {
            model.addAttribute("transactionForm", new TransactionForm());
        }
    }

    private List<OfferRecommendation> buildFeaturedOffers() {
        return userRepository.findAll().stream()
                .findFirst()
                .map(offerRecommendationService::recommendForUser)
                .map(offers -> offers.stream().sorted(Comparator.comparing(OfferRecommendation::category)).toList())
                .orElseGet(() -> List.of(
                        new OfferRecommendation(
                                OfferCategory.STUDY_LOAN,
                                "Student Success Loan",
                                "Support for tuition, certifications, and education expenses.",
                                "Visible once a client profile exists."
                        ),
                        new OfferRecommendation(
                                OfferCategory.CAR_LEASE,
                                "Smart Car Lease",
                                "Vehicle leasing offer for clients with regular account funding.",
                                "Visible once a client profile exists."
                        )
                ));
    }

    public static class UserForm {
        @NotBlank(message = "Name is required")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        private String email;

        @NotBlank(message = "Role is required")
        private String role = "CLIENT";

        @NotBlank(message = "National ID is required")
        private String nationalId;

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getNationalId() {
            return nationalId;
        }

        public void setNationalId(String nationalId) {
            this.nationalId = nationalId;
        }
    }

    public static class AccountForm {
        @NotNull(message = "User is required")
        private Long userId;

        @NotNull(message = "Account type is required")
        private AccountType accountType = AccountType.SAVINGS;

        @NotNull(message = "Initial balance is required")
        @DecimalMin(value = "0.0", message = "Initial balance must be positive")
        private BigDecimal initialBalance = BigDecimal.ZERO;

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public AccountType getAccountType() {
            return accountType;
        }

        public void setAccountType(AccountType accountType) {
            this.accountType = accountType;
        }

        public BigDecimal getInitialBalance() {
            return initialBalance;
        }

        public void setInitialBalance(BigDecimal initialBalance) {
            this.initialBalance = initialBalance;
        }
    }

    public static class LoanForm {
        @NotNull(message = "User is required")
        private Long userId;

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "1.0", message = "Amount must be greater than 0")
        private BigDecimal amount = BigDecimal.ZERO;

        @NotNull(message = "Duration is required")
        @Positive(message = "Duration must be positive")
        private Integer durationMonths = 12;

        @NotNull(message = "Monthly income is required")
        @DecimalMin(value = "1.0", message = "Monthly income must be greater than 0")
        private Double monthlyIncome = 0.0;

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public void setAmount(BigDecimal amount) {
            this.amount = amount;
        }

        public Integer getDurationMonths() {
            return durationMonths;
        }

        public void setDurationMonths(Integer durationMonths) {
            this.durationMonths = durationMonths;
        }

        public Double getMonthlyIncome() {
            return monthlyIncome;
        }

        public void setMonthlyIncome(Double monthlyIncome) {
            this.monthlyIncome = monthlyIncome;
        }
    }

    public static class TransactionForm {
        @NotNull(message = "Account is required")
        private Long accountId;

        @NotNull(message = "Transaction type is required")
        private TransactionType type = TransactionType.DEPOSIT;

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
        private BigDecimal amount = BigDecimal.ZERO;

        private String beneficiaryName = "";
        private boolean trustedBeneficiary;

        public Long getAccountId() {
            return accountId;
        }

        public void setAccountId(Long accountId) {
            this.accountId = accountId;
        }

        public TransactionType getType() {
            return type;
        }

        public void setType(TransactionType type) {
            this.type = type;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public void setAmount(BigDecimal amount) {
            this.amount = amount;
        }

        public String getBeneficiaryName() {
            return beneficiaryName;
        }

        public void setBeneficiaryName(String beneficiaryName) {
            this.beneficiaryName = beneficiaryName;
        }

        public boolean isTrustedBeneficiary() {
            return trustedBeneficiary;
        }

        public void setTrustedBeneficiary(boolean trustedBeneficiary) {
            this.trustedBeneficiary = trustedBeneficiary;
        }
    }
}
