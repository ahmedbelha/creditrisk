package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.AccountType;
import com.ahmed.creditrisk.entity.BankAccount;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.repository.BankAccountRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/accounts")
public class BankAccountController {

    private final BankAccountRepository bankAccountRepository;
    private final UserRepository userRepository;

    public BankAccountController(BankAccountRepository bankAccountRepository, UserRepository userRepository) {
        this.bankAccountRepository = bankAccountRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<BankAccount> getAllAccounts() {
        return bankAccountRepository.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BankAccount createAccount(@Valid @RequestBody @NonNull CreateBankAccountRequest request) {
        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        BankAccount account = new BankAccount(
                generateAccountNumber(),
                request.accountType(),
                request.initialBalance(),
                user
        );

        return bankAccountRepository.save(account);
    }

    private String generateAccountNumber() {
        return "ACC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    public record CreateBankAccountRequest(
            @NotNull(message = "User id is required") Long userId,
            @NotNull(message = "Account type is required") AccountType accountType,
            @NotNull(message = "Initial balance is required")
            @DecimalMin(value = "0.0", message = "Initial balance must be positive") BigDecimal initialBalance
    ) {
    }
}
