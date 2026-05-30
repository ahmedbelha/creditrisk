package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByAccountIdAndTransactionDateAfter(Long accountId, LocalDateTime dateTime);
    Page<Transaction> findByAccountUserIdOrderByTransactionDateDesc(Long userId, Pageable pageable);
    List<Transaction> findByAccountUserId(Long userId);
    List<Transaction> findByAccountUserIdAndTransactionDateAfter(Long userId, LocalDateTime dateTime);
}
