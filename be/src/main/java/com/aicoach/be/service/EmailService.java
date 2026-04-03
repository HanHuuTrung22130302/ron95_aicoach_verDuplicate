package com.aicoach.be.service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.aicoach.be.exception.ApiException;
import com.aicoach.be.model.User;

@Service
public class EmailService {

    private static final String RESEND_API_URL = "https://api.resend.com/emails";

    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Value("${app.mail.from}")
    private String mailFrom;

    @Value("${app.mail.resend.api-key}")
    private String resendApiKey;

    @Value("${app.frontend.reset-password-url:http://localhost:5173/auth}")
    private String resetPasswordUrl;

    public void sendPasswordResetEmail(User user, String otp) {
        String recipient = user.getEmail();
        String resetLink = resetPasswordUrl;

        String textBody = String.format(
                "Hello %s,%n%n"
                + "You requested to reset your password for AI Coach Vision.%n"
                + "Your OTP code:%n"
                + "%s%n%n"
                + "Or open this link:%n"
                + "%s%n%n"
                + "This OTP expires in 10 minutes. If you did not request this, please ignore this email.%n",
                Objects.requireNonNullElse(user.getFullName(), "there"),
                otp,
                resetLink);

        if (resendApiKey == null || resendApiKey.isBlank()) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Resend API key is not configured");
        }

        String jsonPayload = "{"
                + "\"from\":\"" + escapeJson(mailFrom) + "\","
                + "\"to\":[\"" + escapeJson(recipient) + "\"],"
                + "\"subject\":\"AI Coach Vision - Password Reset OTP\","
                + "\"text\":\"" + escapeJson(textBody) + "\""
                + "}";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(RESEND_API_URL))
                .header("Authorization", "Bearer " + resendApiKey)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String responseBody = response.body();
                String message = "Failed to send password reset email: " + response.statusCode();
                if (responseBody != null && !responseBody.isBlank()) {
                    message = message + " " + responseBody;
                }

                throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, message);
            }
        } catch (ApiException exception) {
            throw exception;
        } catch (IOException | InterruptedException exception) {
            if (exception instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to send password reset email: " + exception.getMessage());
        }
    }

    private String escapeJson(String value) {
        if (value == null) {
            return "";
        }

        StringBuilder escaped = new StringBuilder();
        for (int i = 0; i < value.length(); i++) {
            char ch = value.charAt(i);
            switch (ch) {
                case '"' ->
                    escaped.append("\\\"");
                case '\\' ->
                    escaped.append("\\\\");
                case '\n' ->
                    escaped.append("\\n");
                case '\r' ->
                    escaped.append("\\r");
                case '\t' ->
                    escaped.append("\\t");
                default ->
                    escaped.append(ch);
            }
        }
        return escaped.toString();
    }
}
