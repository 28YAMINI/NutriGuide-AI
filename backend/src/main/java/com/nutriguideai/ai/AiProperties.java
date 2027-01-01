package com.nutriguideai.ai;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "ai.gemini")
public class AiProperties {

    private String baseUrl = "https://generativelanguage.googleapis.com/v1beta";
    private String model = "gemini-3.5-flash";
    /** Bound from ai.gemini.api-key (env var GCP_API_KEY). Never commit a real key. */
    private String apiKey;
    private double temperature = 0.4;
    private int maxOutputTokens = 16384;
    /** Gemini 3.x thinking effort: minimal, low, medium or high. Leave empty to omit (needed for 2.5 models). */
    private String thinkingLevel = "low";
}