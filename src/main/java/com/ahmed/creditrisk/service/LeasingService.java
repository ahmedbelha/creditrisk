package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.dto.BrandDTO;
import com.ahmed.creditrisk.dto.ModelDTO;
import com.ahmed.creditrisk.dto.VehicleDTO;
import com.ahmed.creditrisk.entity.LeasingRequest;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.entity.Vehicle;
import com.ahmed.creditrisk.repository.LeasingRequestRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.repository.VehicleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeasingService {
    private final VehicleRepository vehicleRepository;
    private final LeasingRequestRepository leasingRequestRepository;
    private final UserRepository userRepository;
    private final TransactionAnalysisService transactionAnalysisService;

    public LeasingService(VehicleRepository vehicleRepository, LeasingRequestRepository leasingRequestRepository,
                          UserRepository userRepository, TransactionAnalysisService transactionAnalysisService) {
        this.vehicleRepository = vehicleRepository;
        this.leasingRequestRepository = leasingRequestRepository;
        this.userRepository = userRepository;
        this.transactionAnalysisService = transactionAnalysisService;
    }

    public List<Vehicle> findVehicles(String category, String brand) {
        List<Vehicle> vehicles;
        if (brand != null && !brand.isBlank()) {
            vehicles = vehicleRepository.findByBrandIgnoreCase(brand);
        } else if (category != null && !category.isBlank()) {
            vehicles = vehicleRepository.findByCategoryIgnoreCase(category);
        } else {
            vehicles = vehicleRepository.findAll();
        }
        return vehicles;
    }

    public Page<Vehicle> findVehicles(String category, String brand, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.max(1, Math.min(size, 200));

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.ASC, "brand", "model", "id"));

        boolean hasBrand = brand != null && !brand.isBlank();
        boolean hasCategory = category != null && !category.isBlank();

        if (hasBrand && hasCategory) {
            return vehicleRepository.findByBrandIgnoreCaseAndCategoryIgnoreCase(brand, category, pageable);
        }
        if (hasBrand) {
            return vehicleRepository.findByBrandIgnoreCase(brand, pageable);
        }
        if (hasCategory) {
            return vehicleRepository.findByCategoryIgnoreCase(category, pageable);
        }
        return vehicleRepository.findAll(pageable);
    }

    public List<BrandDTO> findVehiclesByBrand() {
        List<Vehicle> allVehicles = vehicleRepository.findAll();
        return allVehicles.stream()
                .collect(Collectors.groupingBy(Vehicle::getBrand))
                .entrySet().stream()
                .map(brandEntry -> new BrandDTO(
                        brandEntry.getKey(),
                        brandEntry.getValue().stream()
                                .collect(Collectors.groupingBy(Vehicle::getModel))
                                .entrySet().stream()
                                .map(modelEntry -> new ModelDTO(
                                        modelEntry.getKey(),
                                        modelEntry.getValue().stream()
                                                .map(v -> new VehicleDTO(
                                                        v.getId(),
                                                        v.getTrimName(),
                                                        v.getFuelType(),
                                                        v.getTransmission(),
                                                        v.getPrice(),
                                                        v.getStockStatus(),
                                                        v.getImageUrl()
                                                ))
                                                .toList()
                                ))
                                .toList()
                ))
                .toList();
    }

    public LeasingSimulation simulate(Long vehicleId, BigDecimal downPayment, int termMonths, Long optionalUserId) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));
                
        BigDecimal interestRate = interestRateFor(vehicle);
        int eligibilityScore = 60; // Default anonymous score
        
        if (optionalUserId != null) {
            User user = userRepository.findById(optionalUserId).orElse(null);
            if (user != null) {
                TransactionAnalysisService.FinancialProfile profile = transactionAnalysisService.analyzeClientProfile(user);
                
                // Calculate comprehensive leasing eligibility score
                eligibilityScore = calculateLeasingScore(vehicle, profile, downPayment, termMonths);
                
                // Adjust interest based on stability and credit quality
                if (profile.stabilityScore() >= 80) interestRate = interestRate.subtract(BigDecimal.valueOf(1.5));
                else if (profile.stabilityScore() >= 70) interestRate = interestRate.subtract(BigDecimal.valueOf(1.0));
                else if (profile.stabilityScore() >= 60) interestRate = interestRate.subtract(BigDecimal.valueOf(0.5));
                
                // DTI-based interest adjustment
                if (profile.debtToIncomeRatio() > 0.50) interestRate = interestRate.add(BigDecimal.valueOf(1.0));
                else if (profile.debtToIncomeRatio() > 0.40) interestRate = interestRate.add(BigDecimal.valueOf(0.5));
            }
        }
        
        interestRate = interestRate.max(BigDecimal.valueOf(2.5)); // Floor rate
        
        BigDecimal principal = vehicle.getPrice().subtract(downPayment == null ? BigDecimal.ZERO : downPayment).max(BigDecimal.ZERO);
        double r = interestRate.doubleValue() / 100.0 / 12.0;
        int n = termMonths;
        double pv = principal.doubleValue();
        double fv = vehicle.getResidualValue() != null ? vehicle.getResidualValue().doubleValue() : 0.0;
        
        double pmt;
        if (r == 0) {
            pmt = (pv - fv) / n;
        } else {
            pmt = (pv - fv / Math.pow(1 + r, n)) * (r / (1 - Math.pow(1 + r, -n)));
        }
        
        BigDecimal monthly = BigDecimal.valueOf(pmt).add(vehicle.getInsuranceEstimate()).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        
        BigDecimal financeCost = monthly.multiply(BigDecimal.valueOf(n)).subtract(principal).add(BigDecimal.valueOf(fv)).max(BigDecimal.ZERO);
                
        return new LeasingSimulation(vehicle.getId(), interestRate, monthly, vehicle.getInsuranceEstimate(), vehicle.getResidualValue(), eligibilityScore, principal.add(financeCost));
    }
    
    private int calculateLeasingScore(Vehicle vehicle, TransactionAnalysisService.FinancialProfile profile, BigDecimal downPayment, int termMonths) {
        int score = 100;
        
        BigDecimal monthlyPaymentEstimate = calculateEstimatedMonthlyPayment(vehicle, downPayment, termMonths);
        BigDecimal safeIncome = profile.averageMonthlyIncome();
        double monthlyIncome = safeIncome.doubleValue();
        
        // Salary rules
        if (monthlyIncome < 3500) score -= 25;
        else if (monthlyIncome <= 7000) score -= 10;
        
        // DTI rules
        BigDecimal totalProjectedDebt = profile.activeMonthlyDebt().add(monthlyPaymentEstimate);
        double projectedDti;
        if (monthlyIncome <= 0) {
            projectedDti = 100.0;
        } else {
            projectedDti = totalProjectedDebt.divide(BigDecimal.valueOf(monthlyIncome), 4, RoundingMode.HALF_UP).doubleValue() * 100.0;
        }
        
        if (projectedDti > 40.0) score -= 30;
        else if (projectedDti >= 30.0) score -= 15;
        
        // Down payment
        BigDecimal downPaymentRatio = downPayment.divide(vehicle.getPrice().max(BigDecimal.ONE), 4, RoundingMode.HALF_UP);
        if (downPaymentRatio.compareTo(BigDecimal.valueOf(0.20)) >= 0) score += 10;
        
        // Transaction/account history
        if (profile.stabilityScore() < 40) score -= 15;
        else if (profile.stabilityScore() >= 75) score += 10;
        
        // Vehicle category risk
        if ("Luxury".equalsIgnoreCase(vehicle.getCategory())) {
            if (monthlyIncome < 8000) {
                score -= 15;
            }
        }
        
        return Math.min(Math.max(score, 0), 100);
    }
    
    private BigDecimal calculateEstimatedMonthlyPayment(Vehicle vehicle, BigDecimal downPayment, int termMonths) {
        BigDecimal principal = vehicle.getPrice().subtract(downPayment == null ? BigDecimal.ZERO : downPayment).max(BigDecimal.ZERO);
        BigDecimal baseRate = interestRateFor(vehicle);
        
        double r = baseRate.doubleValue() / 100.0 / 12.0;
        int n = termMonths;
        double pv = principal.doubleValue();
        double fv = vehicle.getResidualValue() != null ? vehicle.getResidualValue().doubleValue() : 0.0;
        
        double pmt;
        if (r == 0) {
            pmt = (pv - fv) / n;
        } else {
            pmt = (pv - fv / Math.pow(1 + r, n)) * (r / (1 - Math.pow(1 + r, -n)));
        }
        
        return BigDecimal.valueOf(pmt).add(vehicle.getInsuranceEstimate()).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    public LeasingRequest apply(@NonNull Long userId, @NonNull Long vehicleId, BigDecimal downPayment, int termMonths) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));
                
        LeasingSimulation simulation = simulate(vehicleId, downPayment, termMonths, userId);
        
        LeasingRequest request = new LeasingRequest();
        request.setUser(user);
        request.setVehicle(vehicle);
        request.setDownPayment(downPayment);
        request.setTermMonths(termMonths);
        request.setInterestRate(simulation.interestRate());
        request.setMonthlyPayment(simulation.monthlyPayment());
        
        // Instant decision engine based on simulation eligibility score
        if (simulation.eligibilityScore() >= 80) {
            request.setStatus("APPROVED");
            request.setWorkflowStage("CONTRACT_GENERATED");
        } else if (simulation.eligibilityScore() >= 60) {
            request.setStatus("UNDER_REVIEW");
            request.setWorkflowStage("ADMIN_REVIEW");
        } else {
            request.setStatus("REJECTED");
            request.setWorkflowStage("CLOSED");
        }
        
        return leasingRequestRepository.save(request);
    }

    public LeasingRequest decision(@NonNull Long id, @NonNull String status) {
        LeasingRequest request = leasingRequestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Leasing request not found"));
        request.setStatus(status);
        request.setWorkflowStage("APPROVED".equals(status) ? "CONTRACT_GENERATED" : "ADMIN_REVIEW");
        return leasingRequestRepository.save(request);
    }

    private BigDecimal interestRateFor(Vehicle vehicle) {
        if ("Electric".equalsIgnoreCase(vehicle.getFuelType())) return BigDecimal.valueOf(4.9);
        if ("Hybrid".equalsIgnoreCase(vehicle.getFuelType())) return BigDecimal.valueOf(5.6);
        return BigDecimal.valueOf(6.4);
    }

    public record LeasingSimulation(Long vehicleId, BigDecimal interestRate, BigDecimal monthlyPayment,
                                    BigDecimal insuranceEstimate, BigDecimal residualValue, int eligibilityScore, BigDecimal totalFinancedCost) {}
}
