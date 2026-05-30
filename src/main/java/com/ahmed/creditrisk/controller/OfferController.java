package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.model.OfferRecommendation;
import com.ahmed.creditrisk.service.OfferRecommendationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    private final OfferRecommendationService offerRecommendationService;

    public OfferController(OfferRecommendationService offerRecommendationService) {
        this.offerRecommendationService = offerRecommendationService;
    }

    @GetMapping("/{userId}")
    public List<OfferRecommendation> getOffersForUser(@PathVariable Long userId) {
        return offerRecommendationService.recommendForUser(userId);
    }
}
