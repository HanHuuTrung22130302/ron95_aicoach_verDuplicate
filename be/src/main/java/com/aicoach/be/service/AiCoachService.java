package com.aicoach.be.service;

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

    @Value("${app.ai.gemini.api-key}")
    private String apiKey;

    private static final String API_URL_TEMPLATE = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=%s";
    private static final int TIMEOUT_SECONDS = 30;

    public String suggestSmartGoals(String currentSkills, String desiredGoal) {
        try {
            validateInputs(currentSkills, "Current skills");
            validateInputs(desiredGoal, "Desired goal");

            String systemPrompt = "You are an AI Career Coach. Based on the user's current skills and desired goal, suggest 3-5 SMART goals that are achievable and sustainable. " +
                    "For each goal, provide: title, specific description, measurable criteria, why it's achievable given their skills, relevance to their career, and realistic timeline. " +
                    "Return ONLY a valid JSON array with this structure: " +
                    "[{\"title\": \"...\", \"specific\": \"...\", \"measurable\": \"...\", \"achievable\": \"...\", \"relevant\": \"...\", \"timeBound\": \"...\", \"targetDate\": \"YYYY-MM-DD\"}]";
            
            String userMessage = String.format("Current skills: %s. Desired goal: %s.", currentSkills, desiredGoal);

            return callGeminiApi(systemPrompt, userMessage);
        } catch (Exception e) {
            logger.error("Error suggesting SMART goals: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate goal suggestions: " + e.getMessage(), e);
        }
    }

    public String suggestActionPlans(String currentSkills, String goalTitle, String goalDescription) {
        try {
            validateInputs(currentSkills, "Current skills");
            validateInputs(goalTitle, "Goal title");

            String systemPrompt = "You are an AI Career Coach. Based on the user's current skills and their SMART goal, suggest 5-8 specific action items to achieve this goal. " +
                    "Each action should be concrete, time-bound, and prioritized. " +
                    "Return ONLY a valid JSON array with this structure: " +
                    "[{\"task\": \"...\", \"priority\": \"HIGH|MEDIUM|LOW\", \"dueDate\": \"YYYY-MM-DD\", \"estimatedHours\": 10}]";
            
            String description = (goalDescription != null && !goalDescription.trim().isEmpty()) 
                    ? goalDescription 
                    : "No additional description";
            String userMessage = String.format("Current skills: %s. Goal: %s - %s.", currentSkills, goalTitle, description);

            return callGeminiApi(systemPrompt, userMessage);
        } catch (Exception e) {
            logger.error("Error suggesting action plans: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate action plan: " + e.getMessage(), e);
        }
    }

    public String validateGoalAchievability(String currentSkills, String goalTitle, String targetDate) {
        try {
            validateInputs(currentSkills, "Current skills");
            validateInputs(goalTitle, "Goal title");

            String systemPrompt = "You are an AI Career Coach. Analyze if the proposed goal is achievable and sustainable given the user's current skills and timeline. " +
                    "Provide honest feedback and suggestions for adjustment if needed. " +
                    "Return ONLY a valid JSON object with this structure: " +
                    "{\"isAchievable\": true, \"confidenceScore\": 75, \"feedback\": \"...\", \"suggestions\": [\"...\"], \"adjustedTimeline\": \"YYYY-MM-DD\"}";
            
            String timeline = (targetDate != null && !targetDate.trim().isEmpty()) 
                    ? targetDate 
                    : "No specific timeline";
            String userMessage = String.format("Current skills: %s. Proposed goal: %s. Target date: %s.", currentSkills, goalTitle, timeline);

            return callGeminiApi(systemPrompt, userMessage);
        } catch (Exception e) {
            logger.error("Error validating goal: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to validate goal: " + e.getMessage(), e);
        }
    }

    public String analyzeDashboard(String currentSkills, int activeGoals, int completedGoals, int pendingActions) {
        try {
            validateInputs(currentSkills, "Current skills");

            String systemPrompt = "You are an AI Career Coach. Provide personalized insights and recommendations based on the user's current progress. " +
                    "Be encouraging but realistic. Suggest next steps. " +
                    "Return ONLY a valid JSON object with this structure: " +
                    "{\"summary\": \"...\", \"strengths\": [\"...\"], \"areasToFocus\": [\"...\"], \"nextSteps\": [\"...\"]}";
            
            String userMessage = String.format("Current skills: %s. Active goals: %d. Completed goals: %d. Pending actions: %d.", 
                    currentSkills, activeGoals, completedGoals, pendingActions);

            return callGeminiApi(systemPrompt, userMessage);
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
            if (apiKey == null || apiKey.trim().isEmpty() || apiKey.equals("your-api-key-here")) {
                throw new IllegalStateException("Gemini API key is not configured. Please set GEMINI_API_KEY environment variable.");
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

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(String.format(API_URL_TEMPLATE, apiKey)))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(TIMEOUT_SECONDS))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            logger.debug("Gemini API response status: {}", response.statusCode());

            if (response.statusCode() == 400) {
                logger.error("Gemini API bad request: {}", response.body());
                throw new RuntimeException("Invalid request to Gemini API. Please check your input.");
            } else if (response.statusCode() == 401 || response.statusCode() == 403) {
                logger.error("Gemini API authentication error: {}", response.body());
                throw new RuntimeException("Gemini API authentication failed. Please check your API key.");
            } else if (response.statusCode() == 429) {
                logger.error("Gemini API rate limit exceeded: {}", response.body());
                throw new RuntimeException("Gemini API rate limit exceeded. Please try again later.");
            } else if (response.statusCode() == 500) {
                logger.error("Gemini API server error: {}", response.body());
                throw new RuntimeException("Gemini API is experiencing issues. Please try again later.");
            } else if (response.statusCode() != 200) {
                logger.error("Gemini API error ({}): {}", response.statusCode(), response.body());
                throw new RuntimeException("Gemini API error: " + response.body());
            }

            String responseBody = response.body();
            if (responseBody == null || responseBody.trim().isEmpty()) {
                throw new RuntimeException("Gemini API returned empty response");
            }

            logger.debug("Gemini API response received successfully");
            return responseBody;

        } catch (java.net.http.HttpTimeoutException e) {
            logger.error("Gemini API timeout: {}", e.getMessage());
            throw new RuntimeException("Request to Gemini API timed out. Please try again.", e);
        } catch (java.io.IOException e) {
            logger.error("Network error calling Gemini API: {}", e.getMessage(), e);
            throw new RuntimeException("Network error connecting to Gemini API. Please check your internet connection.", e);
        } catch (InterruptedException e) {
            logger.error("Request interrupted: {}", e.getMessage(), e);
            Thread.currentThread().interrupt();
            throw new RuntimeException("Request was interrupted. Please try again.", e);
        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e; // Re-throw validation errors
        } catch (Exception e) {
            logger.error("Unexpected error calling Gemini API: {}", e.getMessage(), e);
            throw new RuntimeException("Unexpected error: " + e.getMessage(), e);
        }
    }
}
