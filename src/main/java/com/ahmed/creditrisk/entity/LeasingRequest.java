package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "leasing_requests", indexes = {
        @Index(name = "idx_leasing_user", columnList = "user_id"),
        @Index(name = "idx_leasing_status", columnList = "status")
})
public class LeasingRequest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "user_id")
    private User user;
    @ManyToOne(optional = false) @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal downPayment;
    @Column(nullable = false)
    private Integer termMonths;
    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal interestRate;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyPayment;
    @Column(nullable = false)
    private String status = "DOCUMENTS_REQUIRED";
    @Column(nullable = false)
    private String workflowStage = "APPLICATION_SUBMITTED";
    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Vehicle getVehicle() { return vehicle; }
    public void setVehicle(Vehicle vehicle) { this.vehicle = vehicle; }
    public BigDecimal getDownPayment() { return downPayment; }
    public void setDownPayment(BigDecimal downPayment) { this.downPayment = downPayment; }
    public Integer getTermMonths() { return termMonths; }
    public void setTermMonths(Integer termMonths) { this.termMonths = termMonths; }
    public BigDecimal getInterestRate() { return interestRate; }
    public void setInterestRate(BigDecimal interestRate) { this.interestRate = interestRate; }
    public BigDecimal getMonthlyPayment() { return monthlyPayment; }
    public void setMonthlyPayment(BigDecimal monthlyPayment) { this.monthlyPayment = monthlyPayment; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getWorkflowStage() { return workflowStage; }
    public void setWorkflowStage(String workflowStage) { this.workflowStage = workflowStage; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
