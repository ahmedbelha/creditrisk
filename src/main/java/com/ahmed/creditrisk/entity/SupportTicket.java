package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "support_tickets", indexes = {
        @Index(name = "idx_ticket_user_status", columnList = "user_id,status"),
        @Index(name = "idx_ticket_identifier", columnList = "ticket_identifier", unique = true)
})
public class SupportTicket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ticket_identifier", nullable = false, unique = true, length = 32)
    private String ticketIdentifier;

    @ManyToOne(optional = false) @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, length = 2000)
    private String message;

    @Column(nullable = false)
    private String status = "OPEN";

    @Column(nullable = false)
    private String category = "GENERAL";

    @Column(length = 120)
    private String assignedAdvisor;

    @ManyToOne
    @JoinColumn(name = "loan_application_id")
    private LoanApplication loanApplication;

    @ManyToOne
    @JoinColumn(name = "leasing_request_id")
    private LeasingRequest leasingRequest;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PrePersist
    public void prePersist() {
        if (ticketIdentifier == null || ticketIdentifier.isBlank()) {
            ticketIdentifier = "TCK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public String getTicketIdentifier() { return ticketIdentifier; }
    public void setTicketIdentifier(String ticketIdentifier) { this.ticketIdentifier = ticketIdentifier; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getAssignedAdvisor() { return assignedAdvisor; }
    public void setAssignedAdvisor(String assignedAdvisor) { this.assignedAdvisor = assignedAdvisor; }
    public LoanApplication getLoanApplication() { return loanApplication; }
    public void setLoanApplication(LoanApplication loanApplication) { this.loanApplication = loanApplication; }
    public LeasingRequest getLeasingRequest() { return leasingRequest; }
    public void setLeasingRequest(LeasingRequest leasingRequest) { this.leasingRequest = leasingRequest; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
