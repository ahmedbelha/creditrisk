package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.Vehicle;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByCategoryIgnoreCase(String category);
    List<Vehicle> findByBrandIgnoreCase(String brand);
    Page<Vehicle> findByCategoryIgnoreCase(String category, Pageable pageable);
    Page<Vehicle> findByBrandIgnoreCase(String brand, Pageable pageable);
    Page<Vehicle> findByBrandIgnoreCaseAndCategoryIgnoreCase(String brand, String category, Pageable pageable);
}
