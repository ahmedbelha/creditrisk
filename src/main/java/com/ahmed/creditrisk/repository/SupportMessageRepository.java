package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.SupportMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupportMessageRepository extends JpaRepository<SupportMessage, Long> {
    List<SupportMessage> findByTicketIdOrderBySentAtAsc(Long ticketId);
}
