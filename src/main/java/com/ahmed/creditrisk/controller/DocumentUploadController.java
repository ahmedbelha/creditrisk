package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.Document;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.repository.DocumentRepository;
import com.ahmed.creditrisk.security.AuthUtils;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
public class DocumentUploadController {

    private final DocumentRepository documentRepository;
    private final AuthUtils authUtils;
    private static final String UPLOAD_DIR = "uploads/documents/";
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final String[] ALLOWED_EXTENSIONS = {"pdf", "jpg", "jpeg", "png", "doc", "docx"};

    public DocumentUploadController(DocumentRepository documentRepository, AuthUtils authUtils) {
        this.documentRepository = documentRepository;
        this.authUtils = authUtils;
        // Ensure upload directory exists
        try {
            Files.createDirectories(Paths.get(UPLOAD_DIR));
        } catch (IOException e) {
            // Directory creation attempted but may fail in some environments
        }
    }

    /**
     * Upload a document with validation
     */
    @PostMapping("/upload")
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentResponse uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("documentType") String documentType,
            @RequestParam(value = "description", required = false) String description) {
        
        // Validate file
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File is empty");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File size exceeds 10MB limit");
        }

        String filename = file.getOriginalFilename();
        String fileExtension = getFileExtension(filename);
        if (!isAllowedExtension(fileExtension)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File type not allowed. Allowed types: PDF, JPG, PNG, DOC, DOCX");
        }

        // Get current user
        User user = authUtils.getCurrentUser()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));

        try {
            // Generate secure filename
            String secureFilename = UUID.randomUUID() + "." + fileExtension;
            Path filepath = Paths.get(UPLOAD_DIR, secureFilename);

            // Save file
            Files.write(filepath, file.getBytes());

            // Save document metadata
            Document document = new Document();
            document.setUser(user);
            document.setFileName(filename);
            document.setSecureFileName(secureFilename);
            document.setDocumentType(documentType);
            document.setDescription(description);
            document.setFileSize(file.getSize());
            document.setMimeType(file.getContentType());
            document.setUploadedAt(LocalDateTime.now());
            document.setVerificationStatus("PENDING");

            Document saved = documentRepository.save(document);
            return new DocumentResponse(saved);

        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save document: " + e.getMessage());
        }
    }

    /**
     * Get all documents for current user (paginated)
     */
    @GetMapping
    public Page<DocumentResponse> getDocuments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        User user = authUtils.getCurrentUser()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));

        Pageable pageable = PageRequest.of(page, size);
        Page<Document> documents = documentRepository.findByUserId(user.getId(), pageable);
        return documents.map(DocumentResponse::new);
    }

    /**
     * Get document by ID
     */
    @GetMapping("/{id}")
    public DocumentResponse getDocument(@PathVariable Long id) {
        User user = authUtils.getCurrentUser()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));

        Document document = documentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));

        // Verify ownership
        if (!document.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        return new DocumentResponse(document);
    }

    /**
     * Download document
     */
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadDocument(@PathVariable Long id) {
        User user = authUtils.getCurrentUser()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));

        Document document = documentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));

        // Verify ownership
        if (!document.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        try {
            Path filepath = Paths.get(UPLOAD_DIR, document.getSecureFileName());
            Resource resource = new UrlResource(filepath.toUri());

            if (!resource.exists()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found on disk");
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(document.getMimeType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + document.getFileName() + "\"")
                    .body(resource);

        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to download document");
        }
    }

    /**
     * Delete document
     */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDocument(@PathVariable Long id) {
        User user = authUtils.getCurrentUser()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));

        Document document = documentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));

        // Verify ownership
        if (!document.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        try {
            // Delete file from disk
            Path filepath = Paths.get(UPLOAD_DIR, document.getSecureFileName());
            Files.deleteIfExists(filepath);

            // Delete database record
            documentRepository.delete(document);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to delete document");
        }
    }

    /**
     * Verify document (admin only)
     */
    @PostMapping("/{id}/verify")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void verifyDocument(
            @PathVariable Long id,
            @RequestBody VerifyDocumentRequest request) {
        
        Document document = documentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found"));

        document.setVerificationStatus(request.status());
        document.setVerificationComment(request.comment());
        document.setVerifiedAt(LocalDateTime.now());
        documentRepository.save(document);
    }

    /**
     * Get documents by type
     */
    @GetMapping("/type/{type}")
    public Page<DocumentResponse> getDocumentsByType(
            @PathVariable String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        User user = authUtils.getCurrentUser()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated"));

        Pageable pageable = PageRequest.of(page, size);
        Page<Document> documents = documentRepository.findByUserIdAndDocumentType(user.getId(), type, pageable);
        return documents.map(DocumentResponse::new);
    }

    // Helper methods
    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }

    private boolean isAllowedExtension(String extension) {
        for (String allowed : ALLOWED_EXTENSIONS) {
            if (allowed.equalsIgnoreCase(extension)) {
                return true;
            }
        }
        return false;
    }

    // DTOs
    public record DocumentResponse(
            Long id,
            String fileName,
            String documentType,
            String description,
            long fileSize,
            String mimeType,
            LocalDateTime uploadedAt,
            String verificationStatus) {
        
        public DocumentResponse(Document document) {
            this(
                    document.getId(),
                    document.getFileName(),
                    document.getDocumentType(),
                    document.getDescription(),
                    document.getFileSize(),
                    document.getMimeType(),
                    document.getUploadedAt(),
                    document.getVerificationStatus()
            );
        }
    }

    public record VerifyDocumentRequest(String status, String comment) {}
}
