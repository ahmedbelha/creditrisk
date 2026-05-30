package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "beneficiaries", indexes = @Index(name = "idx_beneficiary_user", columnList = "user_id"))
public class Beneficiary {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "user_id")
    private User user;
    @Column(nullable = false)
    private String name;
    @Column(nullable = false)
    private String iban;
    @Column(nullable = false)
    private String bankName;
    @Column(nullable = false)
    private boolean trusted;
    public Beneficiary() {}
    public Beneficiary(User user, String name, String iban, String bankName, boolean trusted) {
        this.user = user; this.name = name; this.iban = iban; this.bankName = bankName; this.trusted = trusted;
    }
    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getIban() { return iban; }
    public void setIban(String iban) { this.iban = iban; }
    public String getBankName() { return bankName; }
    public void setBankName(String bankName) { this.bankName = bankName; }
    public boolean isTrusted() { return trusted; }
    public void setTrusted(boolean trusted) { this.trusted = trusted; }
}
