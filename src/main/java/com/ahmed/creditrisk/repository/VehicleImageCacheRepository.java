package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.VehicleImageCache;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface VehicleImageCacheRepository extends JpaRepository<VehicleImageCache, Long> {
    
    /**
     * Find a valid (non-expired) cache entry for a vehicle
     */
    @Query("SELECT c FROM VehicleImageCache c WHERE c.brand = :brand AND c.model = :model " +
           "AND c.modelYear = :modelYear AND c.expiresAt > CURRENT_TIMESTAMP")
    Optional<VehicleImageCache> findValidCache(@Param("brand") String brand, 
                                               @Param("model") String model,
                                               @Param("modelYear") Integer modelYear);
    
    /**
     * Delete expired cache entries
     */
    @Modifying
    @Transactional
    @Query("DELETE FROM VehicleImageCache c WHERE c.expiresAt <= CURRENT_TIMESTAMP")
    int deleteExpiredCache();
}
