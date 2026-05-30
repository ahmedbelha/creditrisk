package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.*;
import com.ahmed.creditrisk.repository.*;
import com.ahmed.creditrisk.service.LoanApprovalService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDashboardController {

    private final UserRepository userRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final BankAccountRepository bankAccountRepository;
    private final TransactionRepository transactionRepository;
    private final FraudAlertRepository fraudAlertRepository;
    private final LeasingRequestRepository leasingRequestRepository;
    private final LoanApprovalService loanApprovalService;

    public AdminDashboardController(UserRepository userRepository, LoanApplicationRepository loanApplicationRepository,
                                   BankAccountRepository bankAccountRepository, TransactionRepository transactionRepository,
                                   FraudAlertRepository fraudAlertRepository, LeasingRequestRepository leasingRequestRepository,
                                   LoanApprovalService loanApprovalService) {
        this.userRepository = userRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.transactionRepository = transactionRepository;
        this.fraudAlertRepository = fraudAlertRepository;
        this.leasingRequestRepository = leasingRequestRepository;
        this.loanApprovalService = loanApprovalService;
    }

    @GetMapping("/dashboard")
    public String adminDashboard(Model model, Authentication authentication) {
        model.addAttribute("adminName", authentication.getName());
        
        // Statistics
        model.addAttribute("totalUsers", userRepository.count());
        model.addAttribute("totalLoans", loanApplicationRepository.count());
        model.addAttribute("totalAccounts", bankAccountRepository.count());
        model.addAttribute("totalTransactions", transactionRepository.count());
        
        // Pending loans
        model.addAttribute("pendingLoans", 
            loanApplicationRepository.findAll().stream()
                .filter(l -> l.getStatus() == LoanStatus.PENDING)
                .toList());
        
        // Recent fraud alerts
        model.addAttribute("recentAlerts", 
            fraudAlertRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5)
                .toList());
        
        // Verification pending users
        model.addAttribute("unverifiedUsers", 
            userRepository.findAll().stream()
                .filter(u -> !u.isEmailVerified())
                .toList());
        
        return "admin/dashboard";
    }

    @GetMapping("/users")
    public String manageUsers(Model model) {
        model.addAttribute("users", userRepository.findAll());
        return "admin/users";
    }

    @GetMapping("/loans")
    public String manageLoans(Model model) {
        model.addAttribute("loans", loanApplicationRepository.findAll());
        return "admin/loans";
    }

    @GetMapping("/loans/{id}")
    public String loanDetails(@PathVariable Long id, Model model) {
        LoanApplication loan = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Loan not found"));
        model.addAttribute("loan", loan);
        model.addAttribute("applicant", loan.getUser());
        return "admin/loan-detail";
    }

    @PostMapping("/loans/{id}/approve")
    public String approveLoan(@PathVariable Long id) {
        LoanApplication loan = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Loan not found"));
        loan.setStatus(LoanStatus.APPROVED);
        loanApplicationRepository.save(loan);
        return "redirect:/admin/loans";
    }

    @PostMapping("/loans/{id}/reject")
    public String rejectLoan(@PathVariable Long id) {
        LoanApplication loan = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Loan not found"));
        loan.setStatus(LoanStatus.REJECTED);
        loanApplicationRepository.save(loan);
        return "redirect:/admin/loans";
    }

    @PostMapping("/users/{id}/verify")
    public String verifyUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setEmailVerified(true);
        userRepository.save(user);
        return "redirect:/admin/users";
    }

    @GetMapping("/alerts")
    public String viewAlerts(Model model) {
        model.addAttribute("alerts", 
            fraudAlertRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .toList());
        return "admin/alerts";
    }

    @GetMapping("/reports")
    public String viewReports(Model model) {
        model.addAttribute("totalUsers", userRepository.count());
        model.addAttribute("totalLoans", loanApplicationRepository.count());
        model.addAttribute("totalAccounts", bankAccountRepository.count());
        model.addAttribute("approvedLoans", 
            loanApplicationRepository.findAll().stream()
                .filter(l -> l.getStatus() == LoanStatus.APPROVED)
                .count());
        model.addAttribute("rejectedLoans", 
            loanApplicationRepository.findAll().stream()
                .filter(l -> l.getStatus() == LoanStatus.REJECTED)
                .count());
        return "admin/reports";
    }
}
