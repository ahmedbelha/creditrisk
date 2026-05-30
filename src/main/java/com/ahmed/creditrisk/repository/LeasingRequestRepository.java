package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.LeasingRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LeasingRequestRepository extends JpaRepository<LeasingRequest, Long> {
    List<LeasingRequest> findByUserId(Long userId);
}
