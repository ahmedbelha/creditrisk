package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.repository.*;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {
    private final UserRepository userRepository;
    private final BankAccountRepository bankAccountRepository;
    private final TransactionRepository transactionRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final LeasingRequestRepository leasingRequestRepository;
    private final VehicleRepository vehicleRepository;

    public AnalyticsController(UserRepository userRepository, BankAccountRepository bankAccountRepository,
                               TransactionRepository transactionRepository,
                               LoanApplicationRepository loanApplicationRepository,
                               LeasingRequestRepository leasingRequestRepository, VehicleRepository vehicleRepository) {
        this.userRepository = userRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.transactionRepository = transactionRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.leasingRequestRepository = leasingRequestRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @GetMapping("/overview")
    public Overview overview() {
        return new Overview(
                userRepository.count(),
                bankAccountRepository.count(),
                transactionRepository.count(),
                loanApplicationRepository.count(),
                leasingRequestRepository.count(),
                vehicleRepository.count()
        );
    }

    public record Overview(long users, long accounts, long transactions, long loans, long leasingRequests, long vehicles) {}
}
