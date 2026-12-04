import type {
  DailyNutrition,
  Food,
  Meal,
  NutritionGoals,
} from './nutritionTypes'

const FOOD_KEY = 'gymcana-foods'
const DAILY_KEY = 'gymcana-daily-nutrition'
const GOALS_KEY = 'gymcana-nutrition-goals'

// Alimentos

export function getFoods(): Food[] {
  return JSON.parse(localStorage.getItem(FOOD_KEY) ?? '[]')
}

export function saveFoods(foods: Food[]) {
  localStorage.setItem(FOOD_KEY, JSON.stringify(foods))
}

export function addFood(food: Food) {
  const foods = getFoods()
  saveFoods([...foods, food])
}

export function updateFood(updatedFood: Food) {
  const foods = getFoods().map((food) =>
    food.id === updatedFood.id ? updatedFood : food,
  )

  saveFoods(foods)
}

export function deleteFood(foodId: string) {
  saveFoods(getFoods().filter((food) => food.id !== foodId))
}

// Metas nutricionais

const defaultGoals: NutritionGoals = {
  calories: 2600,
  protein: 150,
  carbohydrates: 300,
  fats: 75,
}

export function getNutritionGoals(): NutritionGoals {
  const saved = localStorage.getItem(GOALS_KEY)

  return saved ? JSON.parse(saved) : defaultGoals
}

export function saveNutritionGoals(goals: NutritionGoals) {
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals))
}

// Diário alimentar

export function getDailyNutrition(date: string): DailyNutrition {
  const days: DailyNutrition[] = JSON.parse(
    localStorage.getItem(DAILY_KEY) ?? '[]',
  )

  return (
    days.find((day) => day.date === date) ?? {
      date,
      meals: [],
    }
  )
}

export function saveDailyNutrition(updatedDay: DailyNutrition) {
  const days: DailyNutrition[] = JSON.parse(
    localStorage.getItem(DAILY_KEY) ?? '[]',
  )

  const existingIndex = days.findIndex(
    (day) => day.date === updatedDay.date,
  )

  if (existingIndex >= 0) {
    days[existingIndex] = updatedDay
  } else {
    days.push(updatedDay)
  }

  localStorage.setItem(DAILY_KEY, JSON.stringify(days))
}

// Refeições

export function addMeal(date: string, meal: Meal) {
  const day = getDailyNutrition(date)

  saveDailyNutrition({
    ...day,
    meals: [...day.meals, meal],
  })
}

export function updateMeal(date: string, updatedMeal: Meal) {
  const day = getDailyNutrition(date)

  saveDailyNutrition({
    ...day,
    meals: day.meals.map((meal) =>
      meal.id === updatedMeal.id ? updatedMeal : meal,
    ),
  })
}

export function deleteMeal(date: string, mealId: string) {
  const day = getDailyNutrition(date)

  saveDailyNutrition({
    ...day,
    meals: day.meals.filter((meal) => meal.id !== mealId),
  })
}
