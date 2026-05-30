package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.FraudAlert;
import com.ahmed.creditrisk.repository.FraudAlertRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/fraud-alerts")
public class FraudAlertController {

    private final FraudAlertRepository fraudAlertRepository;

    public FraudAlertController(FraudAlertRepository fraudAlertRepository) {
        this.fraudAlertRepository = fraudAlertRepository;
    }

    @GetMapping
    public List<FraudAlert> getAllAlerts() {
        return fraudAlertRepository.findAll();
    }
}
