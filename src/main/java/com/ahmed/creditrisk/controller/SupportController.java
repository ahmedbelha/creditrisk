package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.*;
import com.ahmed.creditrisk.repository.*;
import com.ahmed.creditrisk.security.AuthUtils;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/support")
public class SupportController {
    private final SupportTicketRepository supportTicketRepository;
    private final SupportMessageRepository supportMessageRepository;
    private final UserRepository userRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final LeasingRequestRepository leasingRequestRepository;
    private final AuthUtils authUtils;

    public SupportController(
            SupportTicketRepository supportTicketRepository,
            SupportMessageRepository supportMessageRepository,
            UserRepository userRepository,
            LoanApplicationRepository loanApplicationRepository,
            LeasingRequestRepository leasingRequestRepository,
            AuthUtils authUtils
    ) {
        this.supportTicketRepository = supportTicketRepository;
        this.supportMessageRepository = supportMessageRepository;
        this.userRepository = userRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.leasingRequestRepository = leasingRequestRepository;
        this.authUtils = authUtils;
    }

    @GetMapping("/user/{userId}")
    public List<TicketDto> tickets(@PathVariable Long userId) {
        enforceUserOrSupport(userId);
        return supportTicketRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toTicketDto).toList();
    }

    @GetMapping("/tickets")
    public List<TicketDto> allTickets() {
        if (hasSupportAccess()) {
            return supportTicketRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toTicketDto).toList();
        }
        Long currentUserId = authUtils.getCurrentUserId()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));
        return supportTicketRepository.findByUserIdOrderByCreatedAtDesc(currentUserId).stream().map(this::toTicketDto).toList();
    }

    @GetMapping("/tickets/{ticketId}/messages")
    public List<MessageDto> messages(@PathVariable Long ticketId) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
        enforceTicketAccess(ticket);
        return supportMessageRepository.findByTicketIdOrderBySentAtAsc(ticketId).stream().map(this::toMessageDto).toList();
    }

    @PostMapping("/tickets")
    public TicketDto create(@Valid @RequestBody @NonNull CreateTicketRequest request) {
        enforceUserOrSupport(request.userId());
        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        SupportTicket ticket = new SupportTicket();
        ticket.setUser(user);
        ticket.setSubject(request.subject());
        ticket.setMessage(request.message());
        ticket.setCategory(request.category() == null || request.category().isBlank() ? "GENERAL" : request.category());
        ticket.setStatus("OPEN");
        ticket.setAssignedAdvisor(request.assignedAdvisor() == null || request.assignedAdvisor().isBlank() ? "Unassigned" : request.assignedAdvisor());

        if (request.loanApplicationId() != null) {
            LoanApplication loan = loanApplicationRepository.findById(request.loanApplicationId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loan application not found"));
            ticket.setLoanApplication(loan);
        }
        if (request.leasingRequestId() != null) {
            LeasingRequest leasing = leasingRequestRepository.findById(request.leasingRequestId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Leasing request not found"));
            ticket.setLeasingRequest(leasing);
        }

        SupportTicket saved = supportTicketRepository.save(ticket);
        SupportMessage openingMessage = new SupportMessage();
        openingMessage.setTicket(saved);
        openingMessage.setSender(user);
        openingMessage.setSenderType("CLIENT");
        openingMessage.setContent(request.message());
        supportMessageRepository.save(openingMessage);
        return toTicketDto(saved);
    }

    @PostMapping("/tickets/{ticketId}/messages")
    public MessageDto addMessage(@PathVariable Long ticketId, @Valid @RequestBody AddMessageRequest request) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
        enforceTicketAccess(ticket);
        User sender = userRepository.findById(request.senderUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sender not found"));
        enforceMessageSender(sender);

        SupportMessage message = new SupportMessage();
        message.setTicket(ticket);
        message.setSender(sender);
        message.setSenderType(request.senderType() == null || request.senderType().isBlank() ? "CLIENT" : request.senderType());
        message.setContent(request.content());

        ticket.setUpdatedAt(LocalDateTime.now());
        supportTicketRepository.save(ticket);

        return toMessageDto(supportMessageRepository.save(message));
    }

    @PatchMapping("/tickets/{ticketId}/status")
    public TicketDto updateStatus(@PathVariable Long ticketId, @Valid @RequestBody UpdateStatusRequest request) {
        enforceSupportAccess();
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
        ticket.setStatus(request.status());
        ticket.setUpdatedAt(LocalDateTime.now());
        if (request.assignedAdvisor() != null && !request.assignedAdvisor().isBlank()) {
            ticket.setAssignedAdvisor(request.assignedAdvisor());
        }
        return toTicketDto(supportTicketRepository.save(ticket));
    }

    private void enforceSupportAccess() {
        if (!hasSupportAccess()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Support access required");
        }
    }

    private boolean hasSupportAccess() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        boolean hasSupportAuthority = authentication != null
                && authentication.getAuthorities() != null
                && authentication.getAuthorities().stream().anyMatch(authority -> {
                    String role = authority.getAuthority() == null ? "" : authority.getAuthority().trim().toUpperCase();
                    return role.equals("ROLE_ADMIN") || role.equals("ROLE_MANAGER") || role.equals("ROLE_SUPPORT");
                });

        boolean hasSupportRoleInUser = authUtils.getCurrentUser()
                .map(user -> {
                    String role = user.getRole() == null ? "" : user.getRole().trim().toUpperCase();
                    if (role.startsWith("ROLE_")) {
                        role = role.substring("ROLE_".length());
                    }
                    return role.equals("ADMIN") || role.equals("MANAGER") || role.equals("SUPPORT");
                })
                .orElse(false);

        return hasSupportAuthority || hasSupportRoleInUser;
    }

    private void enforceUserOrSupport(Long requestedUserId) {
        boolean isOwner = authUtils.isCurrentUserOwner(requestedUserId);
        if (!isOwner) {
            enforceSupportAccess();
        }
    }

    private void enforceTicketAccess(SupportTicket ticket) {
        boolean isOwner = authUtils.isCurrentUserOwner(ticket.getUser().getId());
        if (!isOwner) {
            enforceSupportAccess();
        }
    }

    private void enforceMessageSender(User sender) {
        boolean isOwner = authUtils.isCurrentUserOwner(sender.getId());
        if (!isOwner) {
            enforceSupportAccess();
        }
    }

    private TicketDto toTicketDto(SupportTicket ticket) {
        return new TicketDto(
                ticket.getId(),
                ticket.getTicketIdentifier(),
                ticket.getUser().getId(),
                ticket.getSubject(),
                ticket.getStatus(),
                ticket.getCategory(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt(),
                ticket.getAssignedAdvisor(),
                ticket.getLoanApplication() != null ? ticket.getLoanApplication().getId() : null,
                ticket.getLeasingRequest() != null ? ticket.getLeasingRequest().getId() : null
                ,
                ticket.getUser().getName(),
                ticket.getUser().getEmail()
        );
    }

    private MessageDto toMessageDto(SupportMessage message) {
        return new MessageDto(
                message.getId(),
                message.getTicket().getId(),
                message.getSender().getId(),
                message.getSender().getName(),
                message.getSenderType(),
                message.getContent(),
                message.getSentAt()
        );
    }

    public record CreateTicketRequest(
            @NotNull Long userId,
            @NotBlank String subject,
            @NotBlank String message,
            String category,
            String assignedAdvisor,
            Long loanApplicationId,
            Long leasingRequestId
    ) {}

    public record AddMessageRequest(@NotNull Long senderUserId, @NotBlank String content, String senderType) {}
    public record UpdateStatusRequest(@NotBlank String status, String assignedAdvisor) {}
    public record TicketDto(
            Long id,
            String ticketIdentifier,
            Long userId,
            String subject,
            String status,
            String category,
            LocalDateTime createdAt,
            LocalDateTime updatedAt,
            String assignedAdvisor,
            Long loanApplicationId,
            Long leasingRequestId,
            String userName,
            String userEmail
    ) {}
    public record MessageDto(
            Long id,
            Long ticketId,
            Long senderUserId,
            String senderName,
            String senderType,
            String content,
            LocalDateTime sentAt
    ) {}
}
