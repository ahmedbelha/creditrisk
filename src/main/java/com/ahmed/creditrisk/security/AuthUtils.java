package com.ahmed.creditrisk.security;

import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class AuthUtils {

    private final UserRepository userRepository;

    public AuthUtils(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Get the currently authenticated user
     */
    public Optional<User> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            return Optional.empty();
        }

        String email = authentication.getName();
        return userRepository.findByEmail(email);
    }

    /**
     * Get the current user's ID
     */
    public Optional<Long> getCurrentUserId() {
        return getCurrentUser().map(User::getId);
    }

    /**
     * Check if current user is admin
     */
    public boolean isCurrentUserAdmin() {
        return getCurrentUser()
                .map(user -> "ADMIN".equals(user.getRole()))
                .orElse(false);
    }

    /**
     * Check if current user is client
     */
    public boolean isCurrentUserClient() {
        return getCurrentUser()
                .map(user -> "CLIENT".equals(user.getRole()))
                .orElse(false);
    }

    /**
     * Verify current user owns the given user ID
     */
    public boolean isCurrentUserOwner(Long userId) {
        return getCurrentUserId()
                .map(id -> id.equals(userId))
                .orElse(false);
    }
}
