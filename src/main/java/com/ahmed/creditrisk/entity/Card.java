package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "cards", indexes = @Index(name = "idx_cards_account", columnList = "account_id"))
public class Card {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String maskedNumber;
    @Column(nullable = false)
    private String network;
    @Column(nullable = false)
    private LocalDate expiryDate;
    @Column(nullable = false)
    private boolean frozen;
    @ManyToOne(optional = false) @JoinColumn(name = "account_id")
    private BankAccount account;
    public Card() {}
    public Card(String maskedNumber, String network, LocalDate expiryDate, BankAccount account) {
        this.maskedNumber = maskedNumber; this.network = network; this.expiryDate = expiryDate; this.account = account;
    }
    public Long getId() { return id; }
    public String getMaskedNumber() { return maskedNumber; }
    public void setMaskedNumber(String maskedNumber) { this.maskedNumber = maskedNumber; }
    public String getNetwork() { return network; }
    public void setNetwork(String network) { this.network = network; }
    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }
    public boolean isFrozen() { return frozen; }
    public void setFrozen(boolean frozen) { this.frozen = frozen; }
    public BankAccount getAccount() { return account; }
    public void setAccount(BankAccount account) { this.account = account; }
}
