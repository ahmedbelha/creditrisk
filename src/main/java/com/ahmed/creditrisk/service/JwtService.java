package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class JwtService {

    private final byte[] secret;

    public JwtService(@Value("${app.jwt.secret:change-this-secret-before-production}") String secret) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
    }

    public String createToken(User user) {
        long expiresAt = Instant.now().plusSeconds(60 * 60 * 8).getEpochSecond();
        String header = base64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
        String payload = base64Url("""
                {"sub":"%s","name":"%s","role":"%s","uid":%d,"exp":%d}
                """.formatted(escape(user.getEmail()), escape(user.getName()), escape(user.getRole()), user.getId(), expiresAt).trim());
        return header + "." + payload + "." + sign(header + "." + payload);
    }

    public boolean isValid(String token) {
        if (token == null || token.split("\\.").length != 3) {
            return false;
        }
        String[] parts = token.split("\\.");
        String expected = sign(parts[0] + "." + parts[1]);
        return java.security.MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), parts[2].getBytes(StandardCharsets.UTF_8))
                && extractLong(token, "exp").map(exp -> exp > Instant.now().getEpochSecond()).orElse(false);
    }

    public Optional<String> extractSubject(String token) {
        return extractString(token, "sub");
    }

    private String sign(String input) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(input.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("Could not sign token", ex);
        }
    }

    private String base64Url(String value) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private Optional<String> extractString(String token, String field) {
        try {
            String payload = new String(Base64.getUrlDecoder().decode(token.split("\\.")[1]), StandardCharsets.UTF_8);
            Matcher matcher = Pattern.compile("\"" + field + "\"\\s*:\\s*\"([^\"]+)\"").matcher(payload);
            return matcher.find() ? Optional.of(matcher.group(1)) : Optional.empty();
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    private Optional<Long> extractLong(String token, String field) {
        try {
            String payload = new String(Base64.getUrlDecoder().decode(token.split("\\.")[1]), StandardCharsets.UTF_8);
            Matcher matcher = Pattern.compile("\"" + field + "\"\\s*:\\s*(\\d+)").matcher(payload);
            return matcher.find() ? Optional.of(Long.parseLong(matcher.group(1))) : Optional.empty();
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    private String escape(String value) {
        return value == null ? "" : value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
