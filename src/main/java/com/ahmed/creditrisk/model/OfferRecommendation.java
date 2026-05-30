package com.ahmed.creditrisk.model;

public record OfferRecommendation(
        OfferCategory category,
        String title,
        String description,
        String eligibilityNote
) {
}
