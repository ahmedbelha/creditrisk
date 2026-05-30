package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.entity.VerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VerificationTokenRepository extends JpaRepository<VerificationToken, Long> {
    Optional<VerificationToken> findByToken(String token);
    Optional<VerificationToken> findByUserAndUsedFalse(User user);
}
