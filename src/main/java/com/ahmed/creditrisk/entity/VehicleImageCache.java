package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Cache for vehicle images to reduce API calls and improve performance.
 * Stores the image URL for a given brand/model/year combination.
 * Caches expire after 30 days to refresh stale images.
 */
@Entity
@Table(name = "vehicle_image_cache", indexes = {
        @Index(name = "idx_cache_brand_model_year", columnList = "brand,model,modelYear"),
        @Index(name = "idx_cache_created", columnList = "createdAt")
})
public class VehicleImageCache {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String brand;

    @Column(nullable = false)
    private String model;

    @Column(nullable = false)
    private Integer modelYear;

    @Column(length = 1000)
    private String imageUrl;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    @Column(nullable = false)
    private String source; // "PEXELS", "UNSPLASH", "FALLBACK"

    // Constructors
    public VehicleImageCache() {
    }

    public VehicleImageCache(String brand, String model, Integer modelYear, 
                            String imageUrl, String source) {
        this.brand = brand;
        this.model = model;
        this.modelYear = modelYear;
        this.imageUrl = imageUrl;
        this.source = source;
        this.createdAt = LocalDateTime.now();
        // Expire cache after 30 days
        this.expiresAt = LocalDateTime.now().plusDays(30);
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public Integer getModelYear() {
        return modelYear;
    }

    public void setModelYear(Integer modelYear) {
        this.modelYear = modelYear;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    /**
     * Check if cache is still valid (not expired)
     */
    public boolean isValid() {
        return LocalDateTime.now().isBefore(expiresAt);
    }
}
