package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.ClientOffer;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.repository.ClientOfferRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.security.AuthUtils;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/client-offers")
public class ClientOfferController {

    private final ClientOfferRepository clientOfferRepository;
    private final UserRepository userRepository;
    private final AuthUtils authUtils;

    public ClientOfferController(ClientOfferRepository clientOfferRepository, UserRepository userRepository, AuthUtils authUtils) {
        this.clientOfferRepository = clientOfferRepository;
        this.userRepository = userRepository;
        this.authUtils = authUtils;
    }

    @PostMapping
    public ClientOfferDto submitOffer(@Valid @RequestBody SubmitOfferRequest request) {
        enforceUserOrAdmin(request.userId());
        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        ClientOffer offer = new ClientOffer(user, request.category(), request.description());
        return toDto(clientOfferRepository.save(offer));
    }

    @GetMapping("/user/{userId}")
    public List<ClientOfferDto> getClientOffers(@PathVariable Long userId) {
        enforceUserOrAdmin(userId);
        return clientOfferRepository.findByUserIdOrderBySubmittedAtDesc(userId)
                .stream().map(this::toDto).toList();
    }

    @GetMapping("/admin")
    public List<ClientOfferDto> getAllOffers() {
        enforceAdminAccess();
        return clientOfferRepository.findAllByOrderBySubmittedAtDesc()
                .stream().map(this::toDto).toList();
    }

    @PatchMapping("/{offerId}/status")
    public ClientOfferDto updateStatus(@PathVariable Long offerId, @Valid @RequestBody UpdateOfferStatusRequest request) {
        enforceAdminAccess();
        ClientOffer offer = clientOfferRepository.findById(offerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offer not found"));

        offer.setStatus(request.status());
        offer.setUpdatedAt(LocalDateTime.now());
        return toDto(clientOfferRepository.save(offer));
    }

    private void enforceUserOrAdmin(Long requestedUserId) {
        boolean isOwner = authUtils.isCurrentUserOwner(requestedUserId);
        if (!isOwner) {
            enforceAdminAccess();
        }
    }

    private void enforceAdminAccess() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        boolean hasAdminAuthority = authentication != null
                && authentication.getAuthorities() != null
                && authentication.getAuthorities().stream().anyMatch(authority -> {
            String role = authority.getAuthority() == null ? "" : authority.getAuthority().trim().toUpperCase();
            return role.equals("ROLE_ADMIN") || role.equals("ROLE_MANAGER");
        });

        boolean hasAdminRoleInUser = authUtils.getCurrentUser()
                .map(user -> {
                    String role = user.getRole() == null ? "" : user.getRole().trim().toUpperCase();
                    if (role.startsWith("ROLE_")) role = role.substring("ROLE_".length());
                    return role.equals("ADMIN") || role.equals("MANAGER");
                }).orElse(false);

        if (!hasAdminAuthority && !hasAdminRoleInUser) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private ClientOfferDto toDto(ClientOffer offer) {
        return new ClientOfferDto(
                offer.getId(),
                offer.getUser().getId(),
                offer.getUser().getName(),
                offer.getCategory(),
                offer.getDescription(),
                offer.getStatus(),
                offer.getSubmittedAt(),
                offer.getUpdatedAt()
        );
    }

    public record SubmitOfferRequest(@NotNull Long userId, @NotBlank String category, @NotBlank String description) {}
    public record UpdateOfferStatusRequest(@NotBlank String status) {}
    public record ClientOfferDto(Long id, Long userId, String userName, String category, String description, String status, LocalDateTime submittedAt, LocalDateTime updatedAt) {}
}
