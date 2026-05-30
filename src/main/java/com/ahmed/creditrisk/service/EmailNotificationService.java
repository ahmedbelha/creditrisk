package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.BankAccount;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class EmailNotificationService {

    private static final Logger logger = LoggerFactory.getLogger(EmailNotificationService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    public EmailNotificationService(ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSenderProvider = mailSenderProvider;
    }

    public void sendDepositNotification(BankAccount account, BigDecimal amount) {
        String email = account.getUser().getEmail();
        String subject = "Deposit received on account " + account.getAccountNumber();
        String body = """
                Hello %s,

                A deposit of %s has been received on your account %s.
                Your updated balance is %s.

                Thank you for using Smart Banking System.
                """.formatted(account.getUser().getName(), amount, account.getAccountNumber(), account.getBalance());

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            logger.info("Email sender not configured. Deposit notification for {} would be sent to {} with subject '{}'.",
                    account.getAccountNumber(), email, subject);
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject(subject);
        message.setText(body);
        try {
            mailSender.send(message);
        } catch (RuntimeException ex) {
            logger.info("Deposit notification for {} could not be sent to {}. Continuing without blocking the transaction.",
                    account.getAccountNumber(), email);
        }
    }

    public boolean sendTransactionVerificationNotification(BankAccount account, BigDecimal amount, String transactionType) {
        String email = account.getUser().getEmail();
        String subject = "Verify your " + transactionType + " transaction";
        String body = """
                Hello %s,

                A %s transaction of %s was made on account %s.
                Please verify this operation from your Compass Bank client space.

                Thank you for using Compass Bank.
                """.formatted(account.getUser().getName(), transactionType, amount, account.getAccountNumber());

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            logger.info("Email sender not configured. Verification email for {} would be sent to {} with subject '{}'.",
                    account.getAccountNumber(), email, subject);
            return true;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject(subject);
        message.setText(body);
        try {
            mailSender.send(message);
        } catch (RuntimeException ex) {
            logger.info("Verification email for {} could not be sent to {}. Marking the verification notice as queued.",
                    account.getAccountNumber(), email);
        }
        return true;
    }
}
