package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.entity.VerificationToken;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.repository.VerificationTokenRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class EmailVerificationService {

    private final VerificationTokenRepository verificationTokenRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final String verificationBaseUrl;
    private final long expiryHours;

    public EmailVerificationService(VerificationTokenRepository verificationTokenRepository,
                                    UserRepository userRepository,
                                    EmailService emailService,
                                    @Value("${app.email-verification.base-url:http://localhost:8080/api/auth/verify-email}") String verificationBaseUrl,
                                    @Value("${app.email-verification.expiry-hours:24}") long expiryHours) {
        this.verificationTokenRepository = verificationTokenRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.verificationBaseUrl = verificationBaseUrl;
        this.expiryHours = expiryHours;
    }

    @Transactional
    public void createAndSendVerificationToken(User user) {
        verificationTokenRepository.findByUserAndUsedFalse(user).ifPresent(verificationTokenRepository::delete);
        VerificationToken token = new VerificationToken();
        token.setUser(user);
        token.setToken(UUID.randomUUID().toString() + UUID.randomUUID().toString().replace("-", ""));
        token.setUsed(false);
        token.setExpiresAt(LocalDateTime.now().plusHours(expiryHours));
        verificationTokenRepository.save(token);
        emailService.sendVerificationEmail(user.getEmail(), user.getName(), verificationBaseUrl + "?token=" + token.getToken());
    }

    @Transactional
    public String verifyToken(String token) {
        VerificationToken verificationToken = verificationTokenRepository.findByToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid verification token"));

        User user = verificationToken.getUser();
        if (user.isEmailVerified()) {
            return "Account is already verified";
        }

        if (verificationToken.isUsed() || verificationToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Verification token expired");
        }

        user.setEmailVerified(true);
        userRepository.save(user);
        verificationToken.setUsed(true);
        verificationTokenRepository.delete(verificationToken);
        return "Email verified successfully";
    }

    @Transactional
    public void resendVerification(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found with this email"));
        if (user.isEmailVerified()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Account is already verified");
        }
        createAndSendVerificationToken(user);
    }
}
