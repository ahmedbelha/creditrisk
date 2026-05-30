package com.ahmed.creditrisk.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "account_id")
    private BankAccount account;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false)
    private LocalDateTime transactionDate;

    @Column(nullable = false)
    private String beneficiaryName;

    @Column(nullable = false)
    private boolean trustedBeneficiary;

    @Column(nullable = false)
    private boolean verificationEmailSent;

    public Transaction() {}

    public Transaction(BankAccount account, TransactionType type, BigDecimal amount, LocalDateTime transactionDate,
                       String beneficiaryName, boolean trustedBeneficiary) {
        this.account = account;
        this.type = type;
        this.amount = amount;
        this.transactionDate = transactionDate;
        this.beneficiaryName = beneficiaryName;
        this.trustedBeneficiary = trustedBeneficiary;
    }

    public Long getId() {
        return id;
    }

    public BankAccount getAccount() {
        return account;
    }

    public void setAccount(BankAccount account) {
        this.account = account;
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

    public LocalDateTime getTransactionDate() {
        return transactionDate;
    }

    public void setTransactionDate(LocalDateTime transactionDate) {
        this.transactionDate = transactionDate;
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

    public boolean isVerificationEmailSent() {
        return verificationEmailSent;
    }

    public void setVerificationEmailSent(boolean verificationEmailSent) {
        this.verificationEmailSent = verificationEmailSent;
    }
}
