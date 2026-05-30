package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.LoanApplication;
import com.ahmed.creditrisk.entity.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {
    List<LoanApplication> findByUserId(Long userId);
    List<LoanApplication> findByUserIdAndStatus(Long userId, LoanStatus status);
    List<LoanApplication> findByStatus(LoanStatus status);
    long countByStatus(LoanStatus status);
}
