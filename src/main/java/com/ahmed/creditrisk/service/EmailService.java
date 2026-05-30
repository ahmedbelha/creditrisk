package com.ahmed.creditrisk.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final String from;

    public EmailService(JavaMailSender mailSender, @Value("${app.mail.from:${spring.mail.username:no-reply@compassbank.local}}") String from) {
        this.mailSender = mailSender;
        this.from = from;
    }

    public void sendVerificationEmail(String to, String customerName, String verificationLink) {
        String subject = "Verify your Compass Bank email";
        String safeName = customerName == null || customerName.isBlank() ? "Customer" : customerName;
        String html = """
                <!DOCTYPE html>
                <html lang=\"en\">
                <body style=\"margin:0;padding:0;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a;\">
                  <table role=\"presentation\" width=\"100%%\" cellspacing=\"0\" cellpadding=\"0\" style=\"padding:24px 0;\">
                    <tr>
                      <td align=\"center\">
                        <table role=\"presentation\" width=\"620\" cellspacing=\"0\" cellpadding=\"0\" style=\"max-width:620px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;\">
                          <tr>
                            <td style=\"background:linear-gradient(90deg,#2563eb,#0ea5e9);padding:24px 32px;color:#fff;\">
                              <h1 style=\"margin:0;font-size:22px;\">Compass Bank</h1>
                              <p style=\"margin:8px 0 0 0;font-size:14px;opacity:.95;\">Secure Banking Verification</p>
                            </td>
                          </tr>
                          <tr>
                            <td style=\"padding:32px;\">
                              <p style=\"margin:0 0 16px 0;font-size:16px;\">Hello %s,</p>
                              <p style=\"margin:0 0 18px 0;line-height:1.6;color:#334155;\">Thanks for creating your Compass Bank account. Please confirm your email address to activate full access to your banking features.</p>
                              <p style=\"margin:24px 0;\">
                                <a href=\"%s\" style=\"display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;\">Verify My Email</a>
                              </p>
                              <p style=\"margin:0 0 8px 0;line-height:1.6;color:#475569;\">If the button does not work, copy and paste this link into your browser:</p>
                              <p style=\"margin:0;word-break:break-all;color:#1d4ed8;\">%s</p>
                              <p style=\"margin:24px 0 0 0;color:#64748b;font-size:13px;\">This verification link expires in 24 hours. If you did not create this account, you can safely ignore this email.</p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </body>
                </html>
                """.formatted(escapeHtml(safeName), verificationLink, verificationLink);

        sendHtmlEmail(to, subject, html);
    }

    private void sendHtmlEmail(String to, String subject, String html) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(message);
        } catch (MessagingException ex) {
            throw new IllegalStateException("Failed to send email", ex);
        }
    }

    private String escapeHtml(String value) {
        return value.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
