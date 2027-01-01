package com.nutriguideai.ai.impl;

import com.nutriguideai.ai.AiProperties;
import com.nutriguideai.ai.AiProvider;
import com.nutriguideai.ai.GeminiResponse;
import com.nutriguideai.exception.AiProviderException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * Gemini REST provider (plain HTTP, no SDK).
 * Endpoint: POST {baseUrl}/models/{model}:generateContent
 */
@Component
@RequiredArgsConstructor
@Primary
@Slf4j
public class GeminiAiProvider implements AiProvider {

    private final RestClient geminiRestClient;
    private final AiProperties aiProperties;

    @Override
    public String generateChat(String systemPrompt, String userPrompt) {
        if (aiProperties.getApiKey() == null || aiProperties.getApiKey().isBlank()) {
            throw new AiProviderException(
                    "AI API key is not configured. Set the GCP_API_KEY environment variable.");
        }

        Map<String, Object> generationConfig = new LinkedHashMap<>();
        generationConfig.put("temperature", aiProperties.getTemperature());
        generationConfig.put("maxOutputTokens", aiProperties.getMaxOutputTokens());
        String level = aiProperties.getThinkingLevel();
        if (level != null && !level.isBlank()) {
            generationConfig.put("thinkingConfig", Map.of("thinkingLevel", level));
        }

        Map<String, Object> requestBody = Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", systemPrompt))),
                "contents", List.of(Map.of("parts", List.of(Map.of("text", userPrompt)))),
                "generationConfig", generationConfig
        );

        GeminiResponse response;
        try {
            response = geminiRestClient.post()
                    .uri("/models/{model}:generateContent", aiProperties.getModel())
                    .body(requestBody)
                    .retrieve()
                    .body(GeminiResponse.class);
        } catch (RestClientException e) {
            log.error("Gemini API call failed. Type: {}, Message: {}",
                    e.getClass().getName(), e.getMessage(), e);
            throw new AiProviderException("Gemini API call failed: " + e.getMessage(), e);
        }

        if (response == null || response.error() != null) {
            String msg = response == null ? "empty response" : response.error().message();
            throw new AiProviderException("AI provider error: " + msg);
        }
        if (response.candidates() == null || response.candidates().isEmpty()
                || response.candidates().get(0).content() == null
                || response.candidates().get(0).content().parts() == null
                || response.candidates().get(0).content().parts().isEmpty()) {
            throw new AiProviderException("AI provider returned no content (request may have been blocked)");
        }

        // Join ALL text parts; Gemini may split one answer across several parts.
        String text = response.candidates().get(0).content().parts().stream()
                .map(p -> p.text())
                .filter(Objects::nonNull)
                .collect(Collectors.joining());

        if (text.isBlank()) {
            throw new AiProviderException("AI provider returned empty content");
        }
        return text.trim();
    }

    @Override
    public String chat(String prompt) {
        return generateChat("You are NutriGuide AI, an evidence-informed nutrition assistant.", prompt);
    }
}