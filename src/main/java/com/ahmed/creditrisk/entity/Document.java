package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "documents", indexes = @Index(name = "idx_documents_user", columnList = "user_id"))
public class Document {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false) @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private String documentType; // e.g., CIN, PASSPORT, SALARY_PROOF, BANK_STATEMENT, INSURANCE, CONTRACT

    @Column(nullable = false)
    private String fileName; // Original filename

    @Column(nullable = false)
    private String secureFileName; // UUID-based secure filename

    @Column(nullable = false)
    private String description; // Optional description

    @Column(nullable = false)
    private long fileSize; // File size in bytes

    @Column(nullable = false)
    private String mimeType; // MIME type (application/pdf, image/jpeg, etc.)

    @Column(nullable = false)
    private String verificationStatus = "PENDING"; // PENDING, APPROVED, REJECTED

    @Column(length = 500)
    private String verificationComment; // Admin comment on verification

    @Column(nullable = false, updatable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();

    @Column
    private LocalDateTime verifiedAt; // When verified

    // Getters and Setters
    public Long getId() { return id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getSecureFileName() { return secureFileName; }
    public void setSecureFileName(String secureFileName) { this.secureFileName = secureFileName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public long getFileSize() { return fileSize; }
    public void setFileSize(long fileSize) { this.fileSize = fileSize; }

    public String getMimeType() { return mimeType; }
    public void setMimeType(String mimeType) { this.mimeType = mimeType; }

    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }

    public String getVerificationComment() { return verificationComment; }
    public void setVerificationComment(String verificationComment) { this.verificationComment = verificationComment; }

    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }

    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }
}
