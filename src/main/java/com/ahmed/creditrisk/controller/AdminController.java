package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.LeasingRequest;
import com.ahmed.creditrisk.entity.LoanApplication;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.repository.LeasingRequestRepository;
import com.ahmed.creditrisk.repository.LoanApplicationRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.service.LeasingService;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final UserRepository userRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final LeasingRequestRepository leasingRequestRepository;
    private final LeasingService leasingService;

    public AdminController(UserRepository userRepository, LoanApplicationRepository loanApplicationRepository,
                           LeasingRequestRepository leasingRequestRepository, LeasingService leasingService) {
        this.userRepository = userRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.leasingRequestRepository = leasingRequestRepository;
        this.leasingService = leasingService;
    }

    @GetMapping("/users")
    public List<User> users() { return userRepository.findAll(); }

    @PostMapping("/users/{id}/kyc")
    public User kyc(@PathVariable @NonNull Long id, @RequestParam boolean approved) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setEmailVerified(approved);
        return userRepository.save(user);
    }

    @PostMapping("/loans/{id}/decision")
    public LoanApplication loanDecision(@PathVariable @NonNull Long id, @RequestParam @NonNull String status) {
        LoanApplication loan = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan not found"));
        loan.setStatus(com.ahmed.creditrisk.entity.LoanStatus.valueOf(status));
        return loanApplicationRepository.save(loan);
    }

    @GetMapping("/leasing")
    public List<LeasingRequest> leasingRequests() { return leasingRequestRepository.findAll(); }

    @PostMapping("/leasing/{id}/decision")
    public LeasingRequest leasingDecision(@PathVariable Long id, @RequestParam String status) {
        return leasingService.decision(id, status);
    }
}
