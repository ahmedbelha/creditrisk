package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.BankAccount;
import com.ahmed.creditrisk.entity.Transaction;
import com.ahmed.creditrisk.entity.TransactionType;
import com.ahmed.creditrisk.repository.BankAccountRepository;
import com.ahmed.creditrisk.repository.TransactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final BankAccountRepository bankAccountRepository;
    private final FraudDetectionService fraudDetectionService;
    private final EmailNotificationService emailNotificationService;

    public TransactionService(TransactionRepository transactionRepository, BankAccountRepository bankAccountRepository,
            FraudDetectionService fraudDetectionService,
            EmailNotificationService emailNotificationService) {
        this.transactionRepository = transactionRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.fraudDetectionService = fraudDetectionService;
        this.emailNotificationService = emailNotificationService;
    }

    public Transaction createTransaction(@NonNull Long accountId, TransactionType type, BigDecimal amount,
            String beneficiaryName, boolean trustedBeneficiary) {
        if (amount == null || amount.signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Amount must be greater than 0");
        }

        BankAccount account = bankAccountRepository.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));

        enforceTransactionLimits(type, amount, trustedBeneficiary);

        updateBalance(account, type, amount);

        Transaction transaction = new Transaction(
                account,
                type,
                amount,
                LocalDateTime.now(),
                beneficiaryName == null ? "SELF" : beneficiaryName,
                trustedBeneficiary);
        boolean verificationEmailSent = emailNotificationService.sendTransactionVerificationNotification(
                account,
                amount,
                type.name());
        transaction.setVerificationEmailSent(verificationEmailSent);

        @SuppressWarnings("unused")
        BankAccount saved = bankAccountRepository.save(account);
        Transaction savedTransaction = transactionRepository.save(transaction);
        fraudDetectionService.analyzeTransaction(savedTransaction);
        if (type == TransactionType.DEPOSIT) {
            emailNotificationService.sendDepositNotification(account, amount);
        }
        return savedTransaction;
    }

    private void updateBalance(BankAccount account, TransactionType type, BigDecimal amount) {
        BigDecimal currentBalance = account.getBalance();

        if (type == TransactionType.DEPOSIT) {
            account.setBalance(currentBalance.add(amount));
            return;
        }

        if (currentBalance.compareTo(amount) < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient balance");
        }

        account.setBalance(currentBalance.subtract(amount));
    }

    private void enforceTransactionLimits(TransactionType type, BigDecimal amount, boolean trustedBeneficiary) {
        if (type == TransactionType.DEPOSIT) {
            return;
        }
        BigDecimal singleTransferLimit = trustedBeneficiary ? new BigDecimal("25000.00") : new BigDecimal("7500.00");
        if (amount.compareTo(singleTransferLimit) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Transaction requires enhanced verification or admin approval");
        }
    }
}
