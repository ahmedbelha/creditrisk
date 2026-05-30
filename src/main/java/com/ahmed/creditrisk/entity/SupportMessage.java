package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "support_messages", indexes = {
        @Index(name = "idx_support_message_ticket", columnList = "ticket_id,sent_at")
})
public class SupportMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "ticket_id")
    private SupportTicket ticket;

    @ManyToOne(optional = false)
    @JoinColumn(name = "sender_user_id")
    private User sender;

    @Column(nullable = false, length = 2000)
    private String content;

    @Column(name = "sender_type", nullable = false)
    private String senderType = "CLIENT";

    @Column(name = "sent_at", nullable = false)
    private LocalDateTime sentAt = LocalDateTime.now();

    public Long getId() { return id; }
    public SupportTicket getTicket() { return ticket; }
    public void setTicket(SupportTicket ticket) { this.ticket = ticket; }
    public User getSender() { return sender; }
    public void setSender(User sender) { this.sender = sender; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getSenderType() { return senderType; }
    public void setSenderType(String senderType) { this.senderType = senderType; }
    public LocalDateTime getSentAt() { return sentAt; }
}
