package com.ahmed.creditrisk.repository;

import com.ahmed.creditrisk.entity.Card;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CardRepository extends JpaRepository<Card, Long> {
    List<Card> findByAccountUserId(Long userId);
}
