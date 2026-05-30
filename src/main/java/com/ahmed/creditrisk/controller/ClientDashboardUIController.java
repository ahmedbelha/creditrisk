package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.*;
import com.ahmed.creditrisk.repository.*;
import com.ahmed.creditrisk.service.OfferRecommendationService;
import com.ahmed.creditrisk.service.TransactionService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@Controller
@RequestMapping("/client")
@PreAuthorize("hasRole('CLIENT')")
public class ClientDashboardUIController {

    private final UserRepository userRepository;
    private final BankAccountRepository bankAccountRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    private final VehicleRepository vehicleRepository;
    private final OfferRecommendationService offerRecommendationService;
    private final TransactionService transactionService;

    public ClientDashboardUIController(UserRepository userRepository, BankAccountRepository bankAccountRepository,
                                     LoanApplicationRepository loanApplicationRepository, CardRepository cardRepository,
                                     TransactionRepository transactionRepository, VehicleRepository vehicleRepository,
                                     OfferRecommendationService offerRecommendationService, TransactionService transactionService) {
        this.userRepository = userRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.cardRepository = cardRepository;
        this.transactionRepository = transactionRepository;
        this.vehicleRepository = vehicleRepository;
        this.offerRecommendationService = offerRecommendationService;
        this.transactionService = transactionService;
    }

    @GetMapping("/dashboard")
    public String clientDashboard(Authentication authentication, Model model) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        model.addAttribute("user", user);
        model.addAttribute("accounts", bankAccountRepository.findByUserId(user.getId()));
        
        // Calculate total balance
        BigDecimal totalBalance = bankAccountRepository.findByUserId(user.getId()).stream()
                .map(BankAccount::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        model.addAttribute("totalBalance", totalBalance);
        
        // Get user's loans
        model.addAttribute("loans", loanApplicationRepository.findAll().stream()
                .filter(l -> l.getUser().equals(user))
                .toList());
        
        // Get user's cards
        model.addAttribute("cards", cardRepository.findAll().stream()
                .filter(c -> bankAccountRepository.findByUserId(user.getId()).contains(c.getAccount()))
                .toList());
        
        // Get recent transactions
        model.addAttribute("recentTransactions", transactionRepository.findAll().stream()
                .filter(t -> bankAccountRepository.findByUserId(user.getId()).contains(t.getAccount()))
                .sorted((a, b) -> b.getTransactionDate().compareTo(a.getTransactionDate()))
                .limit(5)
                .toList());
        
        // Get recommended offers (if service exists)
        // model.addAttribute("recommendedOffers", offerRecommendationService.getRecommendations(user));

        
        return "client/dashboard";
    }

    @GetMapping("/accounts")
    public String viewAccounts(Authentication authentication, Model model) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        model.addAttribute("user", user);
        model.addAttribute("accounts", bankAccountRepository.findByUserId(user.getId()));
        return "client/accounts";
    }

    @GetMapping("/accounts/{id}")
    public String accountDetails(@PathVariable Long id, Authentication authentication, Model model) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        BankAccount account = bankAccountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        if (!account.getUser().equals(user)) {
            throw new RuntimeException("Unauthorized access");
        }
        
        model.addAttribute("account", account);
        model.addAttribute("transactions", transactionRepository.findAll().stream()
                .filter(t -> t.getAccount().equals(account))
                .sorted((a, b) -> b.getTransactionDate().compareTo(a.getTransactionDate()))
                .toList());
        
        return "client/account-detail";
    }

    @GetMapping("/loans")
    public String viewLoans(Authentication authentication, Model model) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        model.addAttribute("user", user);
        model.addAttribute("loans", loanApplicationRepository.findAll().stream()
                .filter(l -> l.getUser().equals(user))
                .toList());
        return "client/loans";
    }

    @GetMapping("/loans/{id}")
    public String loanDetails(@PathVariable Long id, Authentication authentication, Model model) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        LoanApplication loan = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Loan not found"));
        
        if (!loan.getUser().equals(user)) {
            throw new RuntimeException("Unauthorized access");
        }
        
        model.addAttribute("loan", loan);
        return "client/loan-detail";
    }

    @GetMapping("/cards")
    public String viewCards(Authentication authentication, Model model) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<Card> userCards = cardRepository.findAll().stream()
                .filter(c -> bankAccountRepository.findByUserId(user.getId()).contains(c.getAccount()))
                .toList();
        
        model.addAttribute("user", user);
        model.addAttribute("cards", userCards);
        return "client/cards";
    }

    @GetMapping("/marketplace")
    public String viewMarketplace(Model model) {
        model.addAttribute("vehicles", vehicleRepository.findAll());
        return "client/marketplace";
    }

    @GetMapping("/marketplace/{id}")
    public String vehicleDetails(@PathVariable Long id, Model model) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
        model.addAttribute("vehicle", vehicle);
        return "client/vehicle-detail";
    }

    @GetMapping("/profile")
    public String viewProfile(Authentication authentication, Model model) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        model.addAttribute("user", user);
        return "client/profile";
    }

    @PostMapping("/profile/update")
    public String updateProfile(@ModelAttribute User updatedUser, Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setName(updatedUser.getName());
        user.setEmail(updatedUser.getEmail());
        userRepository.save(user);
        
        return "redirect:/client/profile";
    }
}
