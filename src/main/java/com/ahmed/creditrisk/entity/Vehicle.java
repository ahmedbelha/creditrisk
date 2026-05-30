package com.ahmed.creditrisk.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "vehicles", indexes = {
        @Index(name = "idx_vehicle_brand_model", columnList = "brand,model"),
        @Index(name = "idx_vehicle_category", columnList = "category")
})
public class Vehicle {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String category;
    @Column(nullable = false)
    private String brand;
    @Column(nullable = false)
    private String model;
    @Column(nullable = false)
    private Integer modelYear = 2026;
    @Column(nullable = false)
    private String trimName;
    @Column(nullable = false)
    private String fuelType;
    @Column(nullable = false)
    private String transmission;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal insuranceEstimate;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal residualValue;
    @Column(nullable = false)
    private String stockStatus;
    @Column(name = "image_url")
    private String imageUrl;
    public Long getId() { return id; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public Integer getModelYear() { return modelYear; }
    public void setModelYear(Integer modelYear) { this.modelYear = modelYear; }
    public String getTrimName() { return trimName; }
    public void setTrimName(String trimName) { this.trimName = trimName; }
    public String getFuelType() { return fuelType; }
    public void setFuelType(String fuelType) { this.fuelType = fuelType; }
    public String getTransmission() { return transmission; }
    public void setTransmission(String transmission) { this.transmission = transmission; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public BigDecimal getInsuranceEstimate() { return insuranceEstimate; }
    public void setInsuranceEstimate(BigDecimal insuranceEstimate) { this.insuranceEstimate = insuranceEstimate; }
    public BigDecimal getResidualValue() { return residualValue; }
    public void setResidualValue(BigDecimal residualValue) { this.residualValue = residualValue; }
    public String getStockStatus() { return stockStatus; }
    public void setStockStatus(String stockStatus) { this.stockStatus = stockStatus; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}
