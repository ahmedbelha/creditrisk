package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs", indexes = @Index(name = "idx_audit_actor_action", columnList = "actorEmail,action"))
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String actorEmail;
    @Column(nullable = false)
    private String action;
    @Column(nullable = false)
    private String result;
    private String ipAddress;
    private String device;
    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public AuditLog() {
    }

    public AuditLog(String actorEmail, String action, String result, String ipAddress, String device) {
        this.actorEmail = actorEmail;
        this.action = action;
        this.result = result;
        this.ipAddress = ipAddress;
        this.device = device;
    }

    public Long getId() {
        return id;
    }

    public String getActorEmail() {
        return actorEmail;
    }

    public String getAction() {
        return action;
    }

    public String getResult() {
        return result;
    }

    public String getIpAddress() {
        return ipAddress;
    }

    public String getDevice() {
        return device;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
