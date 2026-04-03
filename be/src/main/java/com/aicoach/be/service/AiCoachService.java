package com.aicoach.be.service;

import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class AiCoachService {

    private static final String API_KEY = "AIzaSyANMwmeUj3qpp-Fs9fGIhXPsrNeT3VOcZI";
    private static final String API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key="
            + API_KEY;

    public String generateSmartActionPlan(String currentSkills, String desiredGoal) throws Exception {

        String systemPrompt = "You are an AI Career Coach. Generate a SMART action plan based on user's current skills and desired goal. Return the result in pure JSON format.";
        String userMessage = String.format("Current skills: %s. Goal: %s.", currentSkills, desiredGoal);

        String requestBody = String.format(
                "{\"contents\": [{\"role\": \"user\", \"parts\": [{\"text\": \"%s %s\"}]}]}",
                systemPrompt, userMessage);

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(API_URL))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

        return response.body();
    }
}
