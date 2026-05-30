package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.FraudAlert;
import com.ahmed.creditrisk.entity.FraudAlertStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FraudAlertRepository extends JpaRepository<FraudAlert, Long> {
    List<FraudAlert> findByTransactionAccountUserId(Long userId);
    List<FraudAlert> findByTransactionAccountUserIdAndStatus(Long userId, FraudAlertStatus status);
    List<FraudAlert> findByStatus(FraudAlertStatus status);
}
