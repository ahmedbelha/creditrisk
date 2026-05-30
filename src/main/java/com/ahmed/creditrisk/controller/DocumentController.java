package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.Document;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.repository.DocumentRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
class LegacyDocumentMetadataController {
    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;

    public LegacyDocumentMetadataController(DocumentRepository documentRepository, UserRepository userRepository) {
        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/user/{userId}")
    public List<Document> userDocuments(@PathVariable Long userId) {
        return documentRepository.findByUserId(userId);
    }

    @PostMapping
    public Document uploadMetadata(@Valid @RequestBody @NonNull UploadDocumentRequest request) {
        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        Document document = new Document();
        document.setUser(user);
        document.setDocumentType(request.documentType());
        document.setFileName(request.fileName());
        document.setSecureFileName(request.fileName());
        document.setDescription("");
        document.setFileSize(0);
        document.setMimeType("application/octet-stream");
        return documentRepository.save(document);
    }

    public record UploadDocumentRequest(@NotNull Long userId, @NotBlank String documentType, @NotBlank String fileName) {}
}
