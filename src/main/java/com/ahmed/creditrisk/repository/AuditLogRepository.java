package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {}
