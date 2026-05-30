package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.Transaction;
import com.ahmed.creditrisk.entity.TransactionType;
import com.ahmed.creditrisk.repository.TransactionRepository;
import com.ahmed.creditrisk.service.TransactionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionRepository transactionRepository;
    private final TransactionService transactionService;

    public TransactionController(TransactionRepository transactionRepository, TransactionService transactionService) {
        this.transactionRepository = transactionRepository;
        this.transactionService = transactionService;
    }

    @GetMapping
    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Transaction createTransaction(@Valid @RequestBody CreateTransactionRequest request) {
        return transactionService.createTransaction(
                request.accountId(),
                request.type(),
                request.amount(),
                request.beneficiaryName(),
                request.trustedBeneficiary()
        );
    }

    public record CreateTransactionRequest(
            @NotNull(message = "Account id is required") Long accountId,
            @NotNull(message = "Transaction type is required") TransactionType type,
            @NotNull(message = "Amount is required")
            @DecimalMin(value = "0.01", message = "Amount must be greater than 0") BigDecimal amount,
            String beneficiaryName,
            boolean trustedBeneficiary
    ) {
    }
}
