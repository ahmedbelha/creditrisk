package com.ahmed.creditrisk.dto;

import java.math.BigDecimal;

public record VehicleDTO(
        Long id,
        String trimName,
        String fuelType,
        String transmission,
        BigDecimal price,
        String stockStatus,
        String imageUrl) {}
