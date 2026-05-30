package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.entity.Card;
import com.ahmed.creditrisk.repository.CardRepository;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/cards")
public class CardController {
    private final CardRepository cardRepository;

    public CardController(CardRepository cardRepository) {
        this.cardRepository = cardRepository;
    }

    @GetMapping("/user/{userId}")
    public List<Card> cards(@PathVariable Long userId) {
        return cardRepository.findByAccountUserId(userId);
    }

    @PostMapping("/{id}/freeze")
    public Card freeze(@PathVariable Long id) {
        return updateFrozen(id, true);
    }

    @PostMapping("/{id}/unfreeze")
    public Card unfreeze(@PathVariable Long id) {
        return updateFrozen(id, false);
    }

    private Card updateFrozen(@NonNull Long id, boolean frozen) {
        Card card = cardRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Card not found"));
        card.setFrozen(frozen);
        return cardRepository.save(card);
    }
}
