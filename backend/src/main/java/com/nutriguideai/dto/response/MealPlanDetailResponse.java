
package com.nutriguideai.dto.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.nutriguideai.service.TargetCalculator.Targets;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MealPlanDetailResponse {

    private Long id;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate planDate;

    /**
     * AI-generated meal plan in markdown/text format.
     */
    private String plan;

    /**
     * Calculated daily nutrition targets.
     */
    private Targets targets;

    private double totalCalories;
    private double totalProtein;
    private double totalCarbs;
    private double totalFat;

    private double waterIntake;

    private String dietaryTips;

    private LocalDateTime generatedAt;

    @Builder.Default
    private List<MealItem> items = List.of();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MealItem {

        private Long id;

        private String mealType;

        private String foodName;

        private double servingSize;

        private String servingUnit;

        private double calories;

        private double protein;

        private double carbs;

        private double fat;
    }
}

