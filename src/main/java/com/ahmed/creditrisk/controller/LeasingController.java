package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.dto.BrandDTO;
import com.ahmed.creditrisk.entity.LeasingRequest;
import com.ahmed.creditrisk.entity.Vehicle;
import com.ahmed.creditrisk.service.LeasingService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/leasing")
public class LeasingController {
    private final LeasingService leasingService;

    public LeasingController(LeasingService leasingService) {
        this.leasingService = leasingService;
    }

    @GetMapping("/vehicles")
    public Page<Vehicle> vehicles(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) int size,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand) {
        return leasingService.findVehicles(category, brand, page, size);
    }

    @GetMapping("/vehicles-by-brand")
    public List<BrandDTO> vehiclesByBrand() {
        return leasingService.findVehiclesByBrand();
    }


    @PostMapping("/simulate")
    public LeasingService.LeasingSimulation simulate(@Valid @RequestBody SimulationRequest request) {
        return leasingService.simulate(request.vehicleId(), request.downPayment(), request.termMonths(), request.userId());
    }

    @PostMapping("/apply")
    public LeasingRequest apply(@Valid @RequestBody ApplyRequest request) {
        return leasingService.apply(request.userId(), request.vehicleId(), request.downPayment(), request.termMonths());
    }

    public record SimulationRequest(@NotNull Long vehicleId,
                                    @NotNull @DecimalMin("0") BigDecimal downPayment,
                                    @NotNull @Positive Integer termMonths,
                                    Long userId) {}
    public record ApplyRequest(@NotNull Long userId, @NotNull Long vehicleId,
                               @NotNull @DecimalMin("0") BigDecimal downPayment,
                               @NotNull @Positive Integer termMonths) {}
}
