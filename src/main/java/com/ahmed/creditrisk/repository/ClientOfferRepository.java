package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.ClientOffer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClientOfferRepository extends JpaRepository<ClientOffer, Long> {
    List<ClientOffer> findByUserIdOrderBySubmittedAtDesc(Long userId);
    List<ClientOffer> findAllByOrderBySubmittedAtDesc();
}
