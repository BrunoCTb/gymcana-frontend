
import type {
  DailyNutrition,
  FoodNutrients,
  Meal,
  NutritionGoals,
} from './nutritionTypes'

export type NutritionSummary = FoodNutrients

export type NutritionProgress = {
  consumed: NutritionSummary
  remaining: NutritionGoals
  percentages: NutritionGoals
}

// Calcula os nutrientes de acordo com a quantidade consumida
export function calculateFoodNutrition(
  referenceAmount: number,
  nutrients: FoodNutrients,
  quantity: number,
): NutritionSummary {
  if (referenceAmount <= 0 || quantity <= 0) {
    return {
      calories: 0,
      protein: 0,
      carbohydrates: 0,
      fats: 0,
      fiber: 0,
    }
  }

  const factor = quantity / referenceAmount

  return {
    calories: nutrients.calories * factor,
    protein: nutrients.protein * factor,
    carbohydrates: nutrients.carbohydrates * factor,
    fats: nutrients.fats * factor,
    fiber: (nutrients.fiber ?? 0) * factor,
  }
}

// Soma os nutrientes de todos os alimentos de uma refeição
export function calculateMealNutrition(
  meal: Meal,
): NutritionSummary {
  return meal.foods.reduce(
    (total, food) => {
      const nutrients = calculateFoodNutrition(
        food.referenceAmount,
        food.nutrients,
        food.quantity,
      )

      return {
        calories: total.calories + nutrients.calories,
        protein: total.protein + nutrients.protein,
        carbohydrates: total.carbohydrates + nutrients.carbohydrates,
        fats: total.fats + nutrients.fats,
        fiber: (total.fiber ?? 0) + (nutrients.fiber ?? 0),
      }
    },
    {
      calories: 0,
      protein: 0,
      carbohydrates: 0,
      fats: 0,
      fiber: 0,
    },
  )
}

// Soma apenas as refeições confirmadas do dia

function calculateMealsNutrition(meals: Meal[]): NutritionSummary {
  return meals.reduce(
    (total, meal) => {
      const nutrients = calculateMealNutrition(meal)

      return {
        calories: total.calories + nutrients.calories,
        protein: total.protein + nutrients.protein,
        carbohydrates: total.carbohydrates + nutrients.carbohydrates,
        fats: total.fats + nutrients.fats,
        fiber: (total.fiber ?? 0) + (nutrients.fiber ?? 0),
      }
    },
    {
      calories: 0,
      protein: 0,
      carbohydrates: 0,
      fats: 0,
      fiber: 0,
    },
  )
}

// Soma apenas as refeições confirmadas.
export function calculateDailyNutrition(
  day: DailyNutrition,
): NutritionSummary {
  return calculateMealsNutrition(
    day.meals.filter((meal) => meal.status !== 'draft'),
  )
}

// Soma todas as refeições, incluindo as que ainda estão em montagem.
export function calculatePlannedDailyNutrition(
  day: DailyNutrition,
): NutritionSummary {
  return calculateMealsNutrition(day.meals)
}


// Calcula quanto falta para atingir cada meta
export function calculateNutritionProgress(
  consumed: NutritionSummary,
  goals: NutritionGoals,
): NutritionProgress {
  return {
    consumed,
    remaining: {
      calories: goals.calories - consumed.calories,
      protein: goals.protein - consumed.protein,
      carbohydrates: goals.carbohydrates - consumed.carbohydrates,
      fats: goals.fats - consumed.fats,
    },
    percentages: {
      calories: goals.calories > 0
        ? (consumed.calories / goals.calories) * 100
        : 0,
      protein: goals.protein > 0
        ? (consumed.protein / goals.protein) * 100
        : 0,
      carbohydrates: goals.carbohydrates > 0
        ? (consumed.carbohydrates / goals.carbohydrates) * 100
        : 0,
      fats: goals.fats > 0
        ? (consumed.fats / goals.fats) * 100
        : 0,
    },
  }
}
