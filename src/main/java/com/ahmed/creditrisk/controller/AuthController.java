package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.entity.RefreshToken;
import com.ahmed.creditrisk.entity.AuditLog;
import com.ahmed.creditrisk.repository.AuditLogRepository;
import com.ahmed.creditrisk.repository.RefreshTokenRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.service.JwtService;
import com.ahmed.creditrisk.service.EmailVerificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuditLogRepository auditLogRepository;
    private final EmailVerificationService emailVerificationService;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService,
                          RefreshTokenRepository refreshTokenRepository, AuditLogRepository auditLogRepository,
                          EmailVerificationService emailVerificationService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokenRepository = refreshTokenRepository;
        this.auditLogRepository = auditLogRepository;
        this.emailVerificationService = emailVerificationService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegisterResponse register(@Valid @RequestBody RegisterRequest request, HttpServletRequest httpRequest) {
        userRepository.findByEmail(request.email()).ifPresent(user -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        });
        User user = userRepository.save(new User(
                request.name(),
                request.email(),
                request.role() == null || request.role().isBlank() ? "CLIENT" : request.role().toUpperCase(),
                request.nationalId(),
                passwordEncoder.encode(request.password())
        ));
        user.setEmailVerified(false);
        userRepository.save(user);
        emailVerificationService.createAndSendVerificationToken(user);
        audit(request.email(), "REGISTER", "EMAIL_VERIFICATION_REQUIRED", httpRequest);
        return new RegisterResponse("Registration successful. Verification email sent to " + user.getEmail());
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (user.isAccountLocked()) {
            audit(request.email(), "LOGIN", "LOCKED", httpRequest);
            throw new ResponseStatusException(HttpStatus.LOCKED, "Account locked");
        }
        if (!user.isEmailVerified()) {
            audit(request.email(), "LOGIN", "EMAIL_NOT_VERIFIED", httpRequest);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Please verify your email before logging in");
        }
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
            if (user.getFailedLoginAttempts() >= 5) {
                user.setAccountLocked(true);
            }
            userRepository.save(user);
            audit(request.email(), "LOGIN", "FAILED", httpRequest);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        user.setFailedLoginAttempts(0);
        userRepository.save(user);
        audit(request.email(), "LOGIN", "SUCCESS", httpRequest);
        return toResponse(user, httpRequest);
    }

    @PostMapping("/refresh")
    public AuthResponse refresh(@Valid @RequestBody RefreshRequest request, HttpServletRequest httpRequest) {
        RefreshToken refreshToken = refreshTokenRepository.findByTokenHashAndRevokedFalse(hashToken(request.refreshToken()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));
        if (refreshToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            refreshToken.setRevoked(true);
            refreshTokenRepository.save(refreshToken);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token expired");
        }
        audit(refreshToken.getUser().getEmail(), "REFRESH_TOKEN", "SUCCESS", httpRequest);
        return toResponse(refreshToken.getUser(), httpRequest);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@Valid @RequestBody RefreshRequest request, HttpServletRequest httpRequest) {
        refreshTokenRepository.findByTokenHashAndRevokedFalse(hashToken(request.refreshToken())).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
            audit(token.getUser().getEmail(), "LOGOUT", "SUCCESS", httpRequest);
        });
    }

    @PostMapping("/forgot-password")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void forgotPassword(@Valid @RequestBody ForgotPasswordRequest request, HttpServletRequest httpRequest) {
        userRepository.findByEmail(request.email())
                .ifPresent(user -> audit(user.getEmail(), "PASSWORD_RESET_REQUEST", "EMAIL_TOKEN_QUEUED", httpRequest));
    }

    @PostMapping("/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@Valid @RequestBody ResetPasswordRequest request, HttpServletRequest httpRequest) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reset token invalid"));
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setAccountLocked(false);
        user.setFailedLoginAttempts(0);
        userRepository.save(user);
        audit(user.getEmail(), "PASSWORD_RESET", "SUCCESS", httpRequest);
    }

    private AuthResponse toResponse(User user, HttpServletRequest request) {
        String rawRefreshToken = UUID.randomUUID().toString() + UUID.randomUUID();
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(hashToken(rawRefreshToken));
        refreshToken.setExpiresAt(LocalDateTime.now().plusDays(14));
        refreshToken.setIpAddress(request.getRemoteAddr());
        refreshToken.setDevice(request.getHeader("User-Agent"));
        refreshTokenRepository.save(refreshToken);
        return new AuthResponse(jwtService.createToken(user), rawRefreshToken, user.getId(), user.getName(), user.getEmail(), user.getRole());
    }

    private void audit(String actorEmail, String action, String result, HttpServletRequest request) {
        auditLogRepository.save(new AuditLog(actorEmail, action, result, request.getRemoteAddr(), request.getHeader("User-Agent")));
    }

    private String hashToken(String token) {
        try {
            return Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("Could not hash token", ex);
        }
    }

    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank String password,
            String role,
            @NotBlank String nationalId
    ) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record ForgotPasswordRequest(@NotBlank @Email String email) {}
    public record ResetPasswordRequest(@NotBlank @Email String email, @NotBlank String token, @NotBlank String newPassword) {}

    public record RegisterResponse(String message) {}
    public record AuthResponse(String token, String refreshToken, Long id, String name, String email, String role) {}
}
