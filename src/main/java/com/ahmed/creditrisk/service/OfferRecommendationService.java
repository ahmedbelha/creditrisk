package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.BankAccount;
import com.ahmed.creditrisk.entity.Transaction;
import com.ahmed.creditrisk.entity.TransactionType;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.model.OfferCategory;
import com.ahmed.creditrisk.model.OfferRecommendation;
import com.ahmed.creditrisk.repository.BankAccountRepository;
import com.ahmed.creditrisk.repository.TransactionRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class OfferRecommendationService {

    private final UserRepository userRepository;
    private final BankAccountRepository bankAccountRepository;
    private final TransactionRepository transactionRepository;

    public OfferRecommendationService(UserRepository userRepository, BankAccountRepository bankAccountRepository,
                                      TransactionRepository transactionRepository) {
        this.userRepository = userRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<OfferRecommendation> recommendForUser(@NonNull Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return recommendForUser(user);
    }

    public List<OfferRecommendation> recommendForUser(User user) {
        List<BankAccount> accounts = bankAccountRepository.findByUserId(user.getId());
        List<Transaction> transactions = transactionRepository.findByAccountUserId(user.getId());

        BigDecimal totalBalance = accounts.stream()
                .map(BankAccount::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long depositCount = transactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.DEPOSIT)
                .count();

        List<OfferRecommendation> offers = new ArrayList<>();

        if (depositCount >= 1 || totalBalance.compareTo(new BigDecimal("3000")) >= 0) {
            offers.add(new OfferRecommendation(
                    OfferCategory.STUDY_LOAN,
                    "Student Success Loan",
                    "Flexible financing for tuition fees, laptops, training certificates, and study expenses.",
                    "Recommended because this profile shows regular incoming money or sufficient account balance."
            ));
        }

        if (totalBalance.compareTo(new BigDecimal("6000")) >= 0 || depositCount >= 2) {
            offers.add(new OfferRecommendation(
                    OfferCategory.CAR_LEASE,
                    "Smart Car Lease",
                    "Low-entry vehicle leasing with monthly installments adapted to the client income profile.",
                    "Recommended for customers with stable account funding and medium-to-strong balance capacity."
            ));
        }

        offers.add(new OfferRecommendation(
                OfferCategory.SAVINGS_PLUS,
                "Savings Plus Upgrade",
                "Higher-yield savings account with personalized alerts and monthly growth follow-up.",
                "Available for every client and useful as a cross-sell banking product."
        ));

        offers.sort(Comparator.comparing(OfferRecommendation::category));
        return offers;
    }
}
