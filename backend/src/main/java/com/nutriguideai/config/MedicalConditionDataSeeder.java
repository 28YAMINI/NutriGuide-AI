package com.nutriguideai.config;

import com.nutriguideai.entity.MedicalCondition;
import com.nutriguideai.repository.MedicalConditionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class MedicalConditionDataSeeder implements CommandLineRunner {

    private final MedicalConditionRepository repository;

    @Override
    public void run(String... args) {
        List<MedicalCondition> defaults = List.of(
                condition("DIABETES", "Personalize carbohydrate quality, portions and meal balance."),
                condition("HYPERTENSION", "Favor balanced, lower-sodium food choices."),
                condition("PCOD", "Support balanced meals without making hormonal treatment claims."),
                condition("THYROID", "Provide balanced nutrition and avoid unsupported treatment claims."),
                condition("HIGH_CHOLESTEROL", "Favor fiber-rich whole foods and balanced fat choices."),
                condition("FATTY_LIVER", "Favor balanced meals and limit heavily processed foods."),
                condition("KIDNEY_DISEASE", "Nutrition restrictions can vary; clinician guidance may be needed."),
                condition("ANEMIA", "Consider iron-rich foods alongside appropriate medical guidance."),
                condition("NONE", "No known medical condition reported.")
        );

        for (MedicalCondition incoming : defaults) {
            repository.findByNameIgnoreCase(incoming.getName()).ifPresentOrElse(
                    existing -> {
                        if (!Boolean.TRUE.equals(existing.getActive())) {
                            existing.setActive(true);
                            repository.save(existing);
                        }
                    },
                    () -> repository.save(incoming)
            );
        }
    }

    private MedicalCondition condition(String name, String description) {
        return MedicalCondition.builder().name(name).description(description).active(true).build();
    }
}
