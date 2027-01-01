package com.nutriguideai.config;

import com.nutriguideai.entity.FoodItem;
import com.nutriguideai.enums.FoodCategory;
import com.nutriguideai.repository.FoodItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class BudgetFriendlyFoodSeeder implements CommandLineRunner {

    private final FoodItemRepository repository;

    @Override
    public void run(String... args) {
        List<FoodItem> foods = List.of(
                food("Jowar", "Whole jowar grain; an affordable regional staple for rotis and porridge.", FoodCategory.GRAIN, 329, 10.4, 72.6, 1.9, 6.7, "100 g", "/images/foods/jowar.jpg"),
                food("Bajra", "Pearl millet, a budget-friendly whole grain for rotis and porridge.", FoodCategory.GRAIN, 361, 11.6, 67.5, 5.0, 11.0, "100 g", "/images/foods/bajra.jpg"),
                food("Ragi", "Finger millet commonly used for dosa, roti and porridge.", FoodCategory.GRAIN, 336, 7.3, 72.0, 1.3, 11.5, "100 g", "/images/foods/ragi.jpg"),
                food("Foxtail Millet", "Versatile millet for rice-style meals, upma and pongal.", FoodCategory.GRAIN, 331, 12.5, 60.9, 4.3, 8.0, "100 g", "/images/foods/foxtail-millet.jpg"),
                food("Little Millet", "Small millet that works well in rice-style home meals.", FoodCategory.GRAIN, 329, 9.7, 60.0, 4.7, 7.6, "100 g", "/images/foods/little-millet.jpg"),
                food("Toor Dal", "Everyday split pigeon peas for affordable dal and sambar.", FoodCategory.LEGUME, 343, 22.3, 62.8, 1.7, 15.0, "100 g", "/images/foods/toor-dal.jpg"),
                food("Moong Dal", "Split green gram for dal, khichdi and light home meals.", FoodCategory.LEGUME, 347, 23.9, 62.6, 1.2, 16.3, "100 g", "/images/foods/moong-dal.jpg"),
                food("Masoor Dal", "Red lentils that cook quickly and suit budget-friendly meals.", FoodCategory.LEGUME, 352, 24.6, 63.4, 1.1, 10.7, "100 g", "/images/foods/masoor-dal.jpg"),
                food("Chana Dal", "Split chickpeas for dal, curries and savory dishes.", FoodCategory.LEGUME, 364, 20.8, 60.7, 5.6, 17.4, "100 g", "/images/foods/chana-dal.jpg"),
                food("Black Chana", "Whole Bengal gram for salads, curries and snacks.", FoodCategory.LEGUME, 364, 20.8, 60.6, 5.6, 17.4, "100 g", "/images/foods/black-chana.jpg"),
                food("Soy Chunks", "Affordable plant protein that works in curries and pulao.", FoodCategory.PROTEIN, 345, 52.0, 33.0, 0.5, 13.0, "100 g", "/images/foods/soy-chunks.jpg"),
                food("Seasonal Guava", "Locally available fruit that can be a practical snack option.", FoodCategory.FRUIT, 68, 2.6, 14.3, 1.0, 5.4, "100 g", "/images/foods/guava.jpg")
        );

        foods.stream()
                .filter(food -> !repository.existsByNameIgnoreCase(food.getName()))
                .forEach(repository::save);
    }

    private FoodItem food(String name, String description, FoodCategory category, double calories, double protein, double carbs, double fat, double fiber, String servingSize, String imageUrl) {
        return FoodItem.builder()
                .name(name).description(description).category(category)
                .calories(calories).protein(protein).carbohydrates(carbs).fat(fat).fiber(fiber)
                .servingSize(servingSize).imageUrl(imageUrl).vegetarian(true).build();
    }
}
