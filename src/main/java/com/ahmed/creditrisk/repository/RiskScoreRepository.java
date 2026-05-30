package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.RiskScore;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RiskScoreRepository extends JpaRepository<RiskScore, Long> {}
