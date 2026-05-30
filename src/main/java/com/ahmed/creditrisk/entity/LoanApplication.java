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

@Entity
@Table(name = "loan_applications")
public class LoanApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false)
    private Integer durationMonths;

    @Column(nullable = false)
    private Double monthlyIncome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LoanPurpose purpose = LoanPurpose.PERSONAL;

    @Column(nullable = false)
    private Integer applicantAge = 30;

    @Column(nullable = false)
    private String jobTitle = "Not provided";

    @Column(nullable = false)
    private Integer clientSinceYears = 0;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal downPaymentBudget = BigDecimal.ZERO;

    @Column(nullable = false)
    private Integer creditScore;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LoanStatus status = LoanStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LoanProcessingStage processingStage = LoanProcessingStage.APPLICATION_RECEIVED;

    @Column(nullable = false)
    private String decisionComment;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyInstallmentEstimate = BigDecimal.ZERO;

    @Column(nullable = false)
    private Integer fidelityScore = 0;

    @Column(nullable = false)
    private Double fidelityDiscountRate = 0.0;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    public LoanApplication() {}

    public LoanApplication(BigDecimal amount, Integer durationMonths, Double monthlyIncome, Integer creditScore,
                           LoanStatus status, String decisionComment, User user) {
        this.amount = amount;
        this.durationMonths = durationMonths;
        this.monthlyIncome = monthlyIncome;
        this.creditScore = creditScore;
        this.status = status;
        this.decisionComment = decisionComment;
        this.user = user;
    }

    public LoanApplication(BigDecimal amount, Integer durationMonths, Double monthlyIncome, LoanPurpose purpose,
                           Integer applicantAge, String jobTitle, Integer clientSinceYears,
                           BigDecimal downPaymentBudget, Integer creditScore, LoanStatus status,
                           LoanProcessingStage processingStage, String decisionComment,
                           BigDecimal monthlyInstallmentEstimate, Integer fidelityScore,
                           Double fidelityDiscountRate, User user) {
        this.amount = amount;
        this.durationMonths = durationMonths;
        this.monthlyIncome = monthlyIncome;
        this.purpose = purpose;
        this.applicantAge = applicantAge;
        this.jobTitle = jobTitle;
        this.clientSinceYears = clientSinceYears;
        this.downPaymentBudget = downPaymentBudget;
        this.creditScore = creditScore;
        this.status = status;
        this.processingStage = processingStage;
        this.decisionComment = decisionComment;
        this.monthlyInstallmentEstimate = monthlyInstallmentEstimate;
        this.fidelityScore = fidelityScore;
        this.fidelityDiscountRate = fidelityDiscountRate;
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public Integer getDurationMonths() {
        return durationMonths;
    }

    public void setDurationMonths(Integer durationMonths) {
        this.durationMonths = durationMonths;
    }

    public Double getMonthlyIncome() {
        return monthlyIncome;
    }

    public void setMonthlyIncome(Double monthlyIncome) {
        this.monthlyIncome = monthlyIncome;
    }

    public LoanPurpose getPurpose() {
        return purpose;
    }

    public void setPurpose(LoanPurpose purpose) {
        this.purpose = purpose;
    }

    public Integer getApplicantAge() {
        return applicantAge;
    }

    public void setApplicantAge(Integer applicantAge) {
        this.applicantAge = applicantAge;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public Integer getClientSinceYears() {
        return clientSinceYears;
    }

    public void setClientSinceYears(Integer clientSinceYears) {
        this.clientSinceYears = clientSinceYears;
    }

    public BigDecimal getDownPaymentBudget() {
        return downPaymentBudget;
    }

    public void setDownPaymentBudget(BigDecimal downPaymentBudget) {
        this.downPaymentBudget = downPaymentBudget;
    }

    public Integer getCreditScore() {
        return creditScore;
    }

    public void setCreditScore(Integer creditScore) {
        this.creditScore = creditScore;
    }

    public LoanStatus getStatus() {
        return status;
    }

    public void setStatus(LoanStatus status) {
        this.status = status;
    }

    public LoanProcessingStage getProcessingStage() {
        return processingStage;
    }

    public void setProcessingStage(LoanProcessingStage processingStage) {
        this.processingStage = processingStage;
    }

    public String getDecisionComment() {
        return decisionComment;
    }

    public void setDecisionComment(String decisionComment) {
        this.decisionComment = decisionComment;
    }

    public BigDecimal getMonthlyInstallmentEstimate() {
        return monthlyInstallmentEstimate;
    }

    public void setMonthlyInstallmentEstimate(BigDecimal monthlyInstallmentEstimate) {
        this.monthlyInstallmentEstimate = monthlyInstallmentEstimate;
    }

    public Integer getFidelityScore() {
        return fidelityScore;
    }

    public void setFidelityScore(Integer fidelityScore) {
        this.fidelityScore = fidelityScore;
    }

    public Double getFidelityDiscountRate() {
        return fidelityDiscountRate;
    }

    public void setFidelityDiscountRate(Double fidelityDiscountRate) {
        this.fidelityDiscountRate = fidelityDiscountRate;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}
