package com.aicoach.be.service;

import java.util.Arrays;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Service
public class AiCoachService {

    private static final Logger logger = LoggerFactory.getLogger(AiCoachService.class);

    @Value("${app.ai.gemini.api-key:${GEMINI_API_KEY:}}")
    private String apiKey;

    @Value("${app.ai.gemini.models:gemini-2.5-flash,gemini-2.0-flash}")
    private String configuredModels;

    private static final String API_URL_TEMPLATE = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";
    private static final int TIMEOUT_SECONDS = 30;
    private static final int MAX_RETRIES = 3;
    private static final long INITIAL_RETRY_DELAY_MS = 1000;

    public String suggestSmartGoals(String currentSkills, String desiredGoal) {
        try {
            validateInputs(currentSkills, "Current skills");
            validateInputs(desiredGoal, "Desired goal");

            String systemPrompt = "You are an AI Career Coach. Based on the user's current skills and desired goal, suggest 3-5 SMART goals that are achievable and sustainable. "
                    +
                    "For each goal, provide: title, specific description, measurable criteria, why it's achievable given their skills, relevance to their career, and realistic timeline. "
                    +
                    "Return ONLY a valid JSON array with this structure: " +
                    "[{\"title\": \"...\", \"specific\": \"...\", \"measurable\": \"...\", \"achievable\": \"...\", \"relevant\": \"...\", \"timeBound\": \"...\", \"targetDate\": \"YYYY-MM-DD\"}]";

            String userMessage = String.format("Current skills: %s. Desired goal: %s.", currentSkills, desiredGoal);

            return callGeminiApi(systemPrompt, userMessage);
        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Error suggesting SMART goals: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate goal suggestions: " + e.getMessage(), e);
        }
    }

    public String suggestActionPlans(String currentSkills, String goalTitle, String goalDescription) {
        try {
            validateInputs(currentSkills, "Current skills");
            validateInputs(goalTitle, "Goal title");

            String systemPrompt = "You are an AI Career Coach. Based on the user's current skills and their SMART goal, suggest 5-8 specific action items to achieve this goal. "
                    +
                    "Each action should be concrete, time-bound, and prioritized. " +
                    "Return ONLY a valid JSON array with this structure: " +
                    "[{\"task\": \"...\", \"priority\": \"HIGH|MEDIUM|LOW\", \"dueDate\": \"YYYY-MM-DD\", \"estimatedHours\": 10}]";

            String description = (goalDescription != null && !goalDescription.trim().isEmpty())
                    ? goalDescription
                    : "No additional description";
            String userMessage = String.format("Current skills: %s. Goal: %s - %s.", currentSkills, goalTitle,
                    description);

            return callGeminiApi(systemPrompt, userMessage);
        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Error suggesting action plans: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate action plan: " + e.getMessage(), e);
        }
    }

    public String validateGoalAchievability(String currentSkills, String goalTitle, String targetDate) {
        try {
            validateInputs(currentSkills, "Current skills");
            validateInputs(goalTitle, "Goal title");

            String systemPrompt = "You are an AI Career Coach. Analyze if the proposed goal is achievable and sustainable given the user's current skills and timeline. "
                    +
                    "Provide honest feedback and suggestions for adjustment if needed. " +
                    "Return ONLY a valid JSON object with this structure: " +
                    "{\"isAchievable\": true, \"confidenceScore\": 75, \"feedback\": \"...\", \"suggestions\": [\"...\"], \"adjustedTimeline\": \"YYYY-MM-DD\"}";

            String timeline = (targetDate != null && !targetDate.trim().isEmpty())
                    ? targetDate
                    : "No specific timeline";
            String userMessage = String.format("Current skills: %s. Proposed goal: %s. Target date: %s.", currentSkills,
                    goalTitle, timeline);

            return callGeminiApi(systemPrompt, userMessage);
        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Error validating goal: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to validate goal: " + e.getMessage(), e);
        }
    }

    public String analyzeDashboard(String currentSkills, int activeGoals, int completedGoals, int pendingActions) {
        try {
            validateInputs(currentSkills, "Current skills");

            String systemPrompt = "You are an AI Career Coach. Provide personalized insights and recommendations based on the user's current progress. "
                    +
                    "Be encouraging but realistic. Suggest next steps. " +
                    "Return ONLY a valid JSON object with this structure: " +
                    "{\"summary\": \"...\", \"strengths\": [\"...\"], \"areasToFocus\": [\"...\"], \"nextSteps\": [\"...\"]}";

            String userMessage = String.format(
                    "Current skills: %s. Active goals: %d. Completed goals: %d. Pending actions: %d.",
                    currentSkills, activeGoals, completedGoals, pendingActions);

            return callGeminiApi(systemPrompt, userMessage);
        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Error analyzing dashboard: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate insights: " + e.getMessage(), e);
        }
    }

    private void validateInputs(String input, String fieldName) {
        if (input == null || input.trim().isEmpty()) {
            throw new IllegalArgumentException(fieldName + " cannot be empty");
        }
    }

    private String callGeminiApi(String systemPrompt, String userMessage) {
        try {
            // Validate API key
            if (apiKey == null || apiKey.trim().isEmpty()
                    || apiKey.equals("your-api-key-here")
                    || apiKey.equals("your-gemini-api-key-here")) {
                throw new IllegalStateException(
                        "Gemini API key is not configured. Please set GEMINI_API_KEY or app.ai.gemini.api-key.");
            }

            String fullPrompt = systemPrompt + "\n\n" + userMessage;

            // Escape quotes and newlines for JSON
            fullPrompt = fullPrompt.replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", "\\n")
                    .replace("\r", "\\r")
                    .replace("\t", "\\t");

            String requestBody = String.format(
                    "{\"contents\": [{\"role\": \"user\", \"parts\": [{\"text\": \"%s\"}]}]}",
                    fullPrompt);

            logger.debug("Calling Gemini API with prompt length: {}", fullPrompt.length());

            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(TIMEOUT_SECONDS))
                    .build();

            RuntimeException lastTransientException = null;
            boolean modelNotFoundDetected = false;
            List<String> modelsToTry = getConfiguredModels();

            for (String modelName : modelsToTry) {
                for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
                    HttpRequest request = HttpRequest.newBuilder()
                            .uri(URI.create(String.format(API_URL_TEMPLATE, modelName, apiKey)))
                            .header("Content-Type", "application/json")
                            .timeout(Duration.ofSeconds(TIMEOUT_SECONDS))
                            .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                            .build();

                    HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
                    int statusCode = response.statusCode();

                    logger.debug("Gemini API response status for model {} (attempt {}): {}", modelName, attempt,
                            statusCode);

                    if (statusCode == 200) {
                        String responseBody = response.body();
                        if (responseBody == null || responseBody.trim().isEmpty()) {
                            throw new RuntimeException("Gemini API returned empty response");
                        }

                        logger.debug("Gemini API response received successfully from model {}", modelName);
                        return responseBody;
                    }

                    if ((statusCode == 429 || statusCode == 503) && attempt < MAX_RETRIES) {
                        long delayMs = INITIAL_RETRY_DELAY_MS * (1L << (attempt - 1));
                        logger.warn("Gemini API transient error {} on model {}, retrying attempt {}/{} after {} ms",
                                statusCode, modelName, attempt, MAX_RETRIES, delayMs);
                        Thread.sleep(delayMs);
                        continue;
                    }

                    if (statusCode == 400) {
                        logger.error("Gemini API bad request on model {}: {}", modelName, response.body());
                        throw new RuntimeException("Invalid request to Gemini API. Please check your input.");
                    } else if (statusCode == 404) {
                        logger.warn(
                                "Gemini model {} is not available for this API/version, trying next model. Body: {}",
                                modelName, response.body());
                        modelNotFoundDetected = true;
                        break;
                    } else if (statusCode == 401 || statusCode == 403) {
                        logger.error("Gemini API authentication error on model {}: {}", modelName, response.body());
                        throw new RuntimeException("Gemini API authentication failed. Please check your API key.");
                    } else if (statusCode == 429 || statusCode == 500 || statusCode == 503) {
                        logger.warn("Gemini API transient/unavailable error on model {} ({}): {}", modelName,
                                statusCode, response.body());
                        lastTransientException = new RuntimeException(
                                "Gemini API is experiencing high demand. Please try again in a moment.");
                        break;
                    } else {
                        logger.error("Gemini API error on model {} ({}): {}", modelName, statusCode, response.body());
                        throw new RuntimeException("Gemini API error: " + response.body());
                    }
                }
            }

            if (lastTransientException != null) {
                throw lastTransientException;
            }
            if (modelNotFoundDetected) {
                throw new RuntimeException(
                        "No compatible Gemini model found. Please configure app.ai.gemini.models with supported models for your API key.");
            }
            throw new RuntimeException("Gemini API is currently unavailable. Please try again later.");

        } catch (java.net.http.HttpTimeoutException e) {
            logger.error("Gemini API timeout: {}", e.getMessage());
            throw new RuntimeException("Request to Gemini API timed out. Please try again.", e);
        } catch (java.io.IOException e) {
            logger.error("Network error calling Gemini API: {}", e.getMessage(), e);
            throw new RuntimeException("Network error connecting to Gemini API. Please check your internet connection.",
                    e);
        } catch (InterruptedException e) {
            logger.error("Request interrupted: {}", e.getMessage(), e);
            Thread.currentThread().interrupt();
            throw new RuntimeException("Request was interrupted. Please try again.", e);
        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e;
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Unexpected error calling Gemini API: {}", e.getMessage(), e);
            throw new RuntimeException("Unexpected error: " + e.getMessage(), e);
        }
    }

    private List<String> getConfiguredModels() {
        if (configuredModels == null || configuredModels.trim().isEmpty()) {
            return List.of("gemini-2.5-flash", "gemini-2.0-flash");
        }

        List<String> models = Arrays.stream(configuredModels.split(","))
                .map(String::trim)
                .filter(model -> !model.isEmpty())
                .toList();

        if (models.isEmpty()) {
            return List.of("gemini-2.5-flash", "gemini-2.0-flash");
        }
        return models;
    }
}
