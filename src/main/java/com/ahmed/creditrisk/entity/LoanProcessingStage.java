package com.ahmed.creditrisk.entity;

public enum LoanProcessingStage {
    APPLICATION_RECEIVED,
    DOCUMENT_VERIFICATION,
    RISK_REVIEW,
    OFFER_PREPARED,
    CONTRACT_SIGNATURE,
    FUNDS_RELEASED,
    REJECTED
}
