package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.LoanApplication;
import com.ahmed.creditrisk.entity.LoanPurpose;
import com.ahmed.creditrisk.repository.LoanApplicationRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.service.LoanApprovalService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanApplicationController {

    private final LoanApplicationRepository loanApplicationRepository;
    private final UserRepository userRepository;
    private final LoanApprovalService loanApprovalService;

    public LoanApplicationController(LoanApplicationRepository loanApplicationRepository, UserRepository userRepository,
                                     LoanApprovalService loanApprovalService) {
        this.loanApplicationRepository = loanApplicationRepository;
        this.userRepository = userRepository;
        this.loanApprovalService = loanApprovalService;
    }

    @GetMapping
    public List<LoanApplication> getAllLoans() {
        return loanApplicationRepository.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LoanApplication createLoan(@Valid @RequestBody @NonNull CreateLoanRequest request) {
        var user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        LoanApplication loanApplication = loanApprovalService.evaluate(
                user,
                request.amount(),
                request.durationMonths(),
                request.monthlyIncome(),
                request.purpose(),
                request.applicantAge(),
                request.jobTitle(),
                request.clientSinceYears(),
                request.downPaymentBudget()
        );

        return loanApplicationRepository.save(loanApplication);
    }

    @GetMapping("/{id}")
    public LoanApplication getLoanById(@PathVariable @NonNull Long id) {
        var result = loanApplicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan application not found"));
        return result;
    }

    public record CreateLoanRequest(
            @NotNull(message = "User id is required") Long userId,
            @NotNull(message = "Amount is required")
            @DecimalMin(value = "1.0", message = "Amount must be greater than 0") BigDecimal amount,
            @NotNull(message = "Duration is required")
            @Positive(message = "Duration must be positive") Integer durationMonths,
            @NotNull(message = "Monthly income is required")
            @DecimalMin(value = "1.0", message = "Monthly income must be greater than 0") Double monthlyIncome,
            LoanPurpose purpose,
            Integer applicantAge,
            String jobTitle,
            Integer clientSinceYears,
            BigDecimal downPaymentBudget
    ) {
    }
}
