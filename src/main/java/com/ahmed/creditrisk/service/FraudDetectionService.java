package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.FraudAlert;
import com.ahmed.creditrisk.entity.FraudAlertStatus;
import com.ahmed.creditrisk.entity.Transaction;
import com.ahmed.creditrisk.repository.FraudAlertRepository;
import com.ahmed.creditrisk.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class FraudDetectionService {

    private final FraudAlertRepository fraudAlertRepository;
    private final TransactionRepository transactionRepository;

    public FraudDetectionService(FraudAlertRepository fraudAlertRepository, TransactionRepository transactionRepository) {
        this.fraudAlertRepository = fraudAlertRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<FraudAlert> analyzeTransaction(Transaction transaction) {
        List<FraudAlert> alerts = new ArrayList<>();

        if (transaction.getAmount().doubleValue() > 10000) {
            alerts.add(createAlert(transaction, "High transaction amount detected"));
        }

        List<Transaction> recentTransactions = transactionRepository.findByAccountIdAndTransactionDateAfter(
                transaction.getAccount().getId(),
                transaction.getTransactionDate().minusMinutes(5)
        );
        if (recentTransactions.size() >= 3) {
            alerts.add(createAlert(transaction, "Too many transactions in a short period"));
        }

        if (!transaction.isTrustedBeneficiary()) {
            alerts.add(createAlert(transaction, "Transfer to untrusted beneficiary"));
        }

        return alerts;
    }

    private FraudAlert createAlert(Transaction transaction, String reason) {
        FraudAlert alert = new FraudAlert(transaction, reason, FraudAlertStatus.OPEN, LocalDateTime.now());
        return fraudAlertRepository.save(alert);
    }
}
