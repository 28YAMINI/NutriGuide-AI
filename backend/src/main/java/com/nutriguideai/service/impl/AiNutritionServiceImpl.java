package com.nutriguideai.service.impl;

import com.nutriguideai.ai.AiProvider;
import com.nutriguideai.dto.request.AiChatRequest;
import com.nutriguideai.dto.request.MealPlanRequest;
import com.nutriguideai.dto.response.AiChatResponse;
import com.nutriguideai.dto.response.MealPlanDetailResponse;
import com.nutriguideai.entity.FoodPreference;
import com.nutriguideai.entity.User;
import com.nutriguideai.entity.UserGoal;
import com.nutriguideai.exception.ResourceNotFoundException;
import com.nutriguideai.exception.UnauthorizedException;
import com.nutriguideai.repository.FoodPreferenceRepository;
import com.nutriguideai.repository.UserMedicalConditionRepository;
import com.nutriguideai.repository.UserGoalRepository;
import com.nutriguideai.repository.UserRepository;
import com.nutriguideai.service.AiNutritionService;
import com.nutriguideai.service.TargetCalculator;
import com.nutriguideai.service.TargetCalculator.Targets;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiNutritionServiceImpl implements AiNutritionService {

    private final UserRepository userRepository;
    private final UserGoalRepository userGoalRepository;
    private final FoodPreferenceRepository foodPreferenceRepository;
    private final AiProvider aiProvider;
    private final UserMedicalConditionRepository userMedicalConditionRepository;

    @Override
    public AiChatResponse chat(AiChatRequest request) {
        String prompt = request.getMessage();

        String reply = aiProvider.chat(prompt);

        return AiChatResponse.builder()
                .reply(reply)
                .build();
    }

    @Override
    public MealPlanDetailResponse generateMealPlan(MealPlanRequest request) {

        User user = currentUser();

        UserGoal goal = userGoalRepository
                .findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "UserGoal",
                        "userId",
                        user.getId()
                ));

        FoodPreference preference = foodPreferenceRepository
                .findByUserId(user.getId())
                .orElse(null);

        Targets targets = TargetCalculator.calculateTargets(
                user,
                goal.getPrimaryGoal(),
                goal.getActivityLevel()
        );

        if (targets == null) {
            throw new IllegalStateException(
                    "Complete your profile (age, height, weight) before generating a meal plan."
            );
        }

        String focus = request.getFocus() == null
                ? "DAILY"
                : request.getFocus().name();

        String dietType = preference == null
                || preference.getDietType() == null
                ? "Not specified"
                : preference.getDietType().name();

        String budgetLevel = preference == null
                || preference.getBudgetLevel() == null
                ? "Not specified"
                : preference.getBudgetLevel().name();

        String region = preference == null
                || preference.getRegion() == null
                || preference.getRegion().isBlank()
                ? "Not specified"
                : preference.getRegion();

        String allergies = preference == null
                || preference.getAllergies() == null
                || preference.getAllergies().isBlank()
                ? "None"
                : preference.getAllergies();

        String excludedFoods = preference == null
                || preference.getExcludedFoods() == null
                || preference.getExcludedFoods().isBlank()
                ? "None"
                : preference.getExcludedFoods();

        String medicalConditions = userMedicalConditionRepository
                .findByUser(user)
                .stream()
                .map(link -> link.getMedicalCondition().getName())
                .filter(name -> name != null && !name.isBlank())
                .map(String::toUpperCase)
                .sorted()
                .reduce((a, b) -> a + ", " + b)
                .orElse("NONE");

        String systemPrompt = """
                You are NutriGuide AI, an evidence-informed nutrition assistant.

                Create practical, realistic and budget-aware meal plans using locally
                available ingredients.

                This is educational guidance, not medical advice.

                Respect the user's dietary restrictions, allergies, excluded foods and medical conditions.
                Never recommend an ingredient listed as an allergy or excluded food.
                Treat medical conditions as personalization constraints, not diagnoses.
                Do not claim that food cures, reverses or replaces medical treatment.

                For diabetes, favor higher-fiber minimally processed carbohydrate choices
                and sensible portions.

                For hypertension, favor lower-sodium whole-food choices and avoid relying
                on salty packaged foods.

                For PCOD/PCOS and thyroid-related requests, keep recommendations balanced
                and evidence-informed without promising hormonal treatment.

                For kidney disease, do not invent protein, potassium, phosphorus or fluid
                restrictions; recommend clinician guidance when those limits are unknown.

                Provide clear meal names, ingredients, serving sizes and estimated
                calories and macronutrients.

                Keep the total daily intake as close as practical to the supplied
                calorie and macro targets.
                """;

        String userPrompt = String.format("""
                Create a personalized %s meal plan.

                USER PROFILE
                Age: %d years
                Gender: %s
                Height: %.1f cm
                Weight: %.1f kg
                BMI: %.1f
                Goal: %s
                Activity level: %s
                Sleep: %.1f hours/day
                Water intake: %d ml/day

                DAILY NUTRITION TARGETS
                Calories: %.0f kcal
                Protein: %.0f g
                Carbohydrates: %.0f g
                Fat: %.0f g

                HEALTH CONDITIONS
                Medical conditions: %s

                FOOD PREFERENCES
                Diet type: %s
                Budget level: %s
                Region: %s
                Allergies: %s
                Excluded foods: %s

                PLAN REQUIREMENTS
                - Create exactly %d meals per day.
                - Respect the diet type.
                - Never use listed allergens.
                - Never use excluded foods.
                - Prefer affordable ingredients appropriate for the region.
                - When budget level is LOW, actively favor inexpensive staples such as
                  millets, jowar, bajra, wheat, rice, oats, moong dal, masoor dal,
                  toor dal, chana, chickpeas, peanuts, eggs and seasonal local vegetables
                  when compatible with the profile.
                - Prefer pulses/legumes and locally available whole grains over expensive
                  specialty foods when nutritionally appropriate.
                - Provide practical serving sizes.
                - Give estimated calories, protein, carbohydrates and fat for every meal.
                - Include a daily nutrition summary.
                - Keep meals simple enough for normal home preparation.
                - After the very last line of the plan, write exactly: [END OF PLAN]
                """,
                focus,
                user.getAge(),
                user.getGender(),
                user.getHeight(),
                user.getWeight(),
                targets.bmi(),
                goal.getPrimaryGoal(),
                goal.getActivityLevel(),
                goal.getSleepHours() == null
                        ? 0.0
                        : goal.getSleepHours(),
                goal.getWaterIntakeMl() == null
                        ? 0
                        : goal.getWaterIntakeMl(),
                targets.dailyCalories(),
                targets.proteinGrams(),
                targets.carbsGrams(),
                targets.fatGrams(),
                medicalConditions,
                dietType,
                budgetLevel,
                region,
                allergies,
                excludedFoods,
                request.getMealsPerDay()
        );

        String reply = aiProvider.generateChat(
                systemPrompt,
                userPrompt
        );

        log.info(
                "Meal plan generated for {} with focus {} and {} meals/day",
                user.getEmail(),
                focus,
                request.getMealsPerDay()
        );

        return MealPlanDetailResponse.builder()
                .plan(reply)
                .targets(targets)
                .planDate(LocalDate.now())
                .generatedAt(LocalDateTime.now())
                .totalCalories(targets.dailyCalories())
                .totalProtein(targets.proteinGrams())
                .totalCarbs(targets.carbsGrams())
                .totalFat(targets.fatGrams())
                .waterIntake(
                        goal.getWaterIntakeMl() == null
                                ? 0
                                : goal.getWaterIntakeMl()
                )
                .items(java.util.List.of())
                .build();
    }

    private User currentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || authentication.getName() == null) {

            throw new UnauthorizedException(
                    "User is not authenticated"
            );
        }

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User",
                        "email",
                        authentication.getName()
                ));
    }
}

