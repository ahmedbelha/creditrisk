package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.Document;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByUserId(Long userId);
    Page<Document> findByUserId(Long userId, Pageable pageable);
    Page<Document> findByUserIdAndDocumentType(Long userId, String documentType, Pageable pageable);
}
