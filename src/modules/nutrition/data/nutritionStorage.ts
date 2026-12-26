import type {
  DailyNutrition,
  Food,
  Meal,
  MealFood,
  MealTemplate,
  NutritionGoals,
} from './nutritionTypes'

import { initialFoods } from './nutritionInitialFoods'


const FOOD_KEY = 'gymcana-foods'
const DAILY_KEY = 'gymcana-daily-nutrition'
const GOALS_KEY = 'gymcana-nutrition-goals'
const FOOD_SEED_KEY = 'gymcana-foods-seed-v1'
const MEAL_TEMPLATES_KEY = 'gymcana-meal-templates'

const defaultMealTemplates: MealTemplate[] = [
  { id: 'default-breakfast', name: 'Café da manhã', time: '08:00' },
  { id: 'default-lunch', name: 'Almoço', time: '12:00' },
  { id: 'default-snack', name: 'Lanche da tarde', time: '16:00' },
  { id: 'default-dinner', name: 'Jantar', time: '20:00' },
]

export function generateId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

function cloneTemplateFoods(foods: MealFood[] = []): MealFood[] {
  return foods.map((food) => ({
    ...food,
    id: generateId(),
    nutrients: { ...food.nutrients },
  }))
}

// modelos de refeições
export function getMealTemplates(): MealTemplate[] {
  const saved = localStorage.getItem(MEAL_TEMPLATES_KEY)

  if (saved !== null) {
    return JSON.parse(saved)
  }

  localStorage.setItem(
    MEAL_TEMPLATES_KEY,
    JSON.stringify(defaultMealTemplates),
  )

  return defaultMealTemplates
}

export function saveMealTemplates(templates: MealTemplate[]) {
  localStorage.setItem(
    MEAL_TEMPLATES_KEY,
    JSON.stringify(templates),
  )

  const days: DailyNutrition[] = JSON.parse(
    localStorage.getItem(DAILY_KEY) ?? '[]',
  )

  const today = getLocalDate()

  const updatedDays = days.map((day) => {
    if (day.date < today) {
      return day
    }

    return synchronizeDay(day, templates)
  })

  localStorage.setItem(DAILY_KEY, JSON.stringify(updatedDays))
}

export function addMealTemplate(template: MealTemplate) {
  saveMealTemplates([...getMealTemplates(), template])
}

export function updateMealTemplate(updatedTemplate: MealTemplate) {
  const templates = getMealTemplates().map((template) =>
    template.id === updatedTemplate.id ? updatedTemplate : template,
  )

  saveMealTemplates(templates)
}

export function addMealFood(
  date: string,
  mealId: string,
  food: Food,
  quantity: number,
) {
  if (!Number.isFinite(quantity) || quantity <= 0) return

  const day = getDailyNutrition(date)
  const meal = day.meals.find((item) => item.id === mealId)

  if (!meal) return

  const mealFood: MealFood = {
    id: generateId(),
    foodId: food.id,
    foodName: food.name,
    brand: food.brand,
    referenceAmount: food.referenceAmount,
    referenceUnit: food.referenceUnit,
    nutrients: { ...food.nutrients },
    quantity,
  }

  updateMeal(date, {
  ...meal,
  status:
    meal.status ??
    (meal.foods.length > 0 ? 'confirmed' : 'draft'),
  foods: [...meal.foods, mealFood],
})
}

export function updateMealFoodQuantity(
  date: string,
  mealId: string,
  mealFoodId: string,
  quantity: number,
) {
  if (!Number.isFinite(quantity) || quantity <= 0) return

  const day = getDailyNutrition(date)
  const meal = day.meals.find((item) => item.id === mealId)

  if (!meal) return

  updateMeal(date, {
    ...meal,
    foods: meal.foods.map((food) =>
      food.id === mealFoodId
        ? { ...food, quantity }
        : food,
    ),
  })
}

export function deleteMealFood(
  date: string,
  mealId: string,
  mealFoodId: string,
) {
  const day = getDailyNutrition(date)
  const meal = day.meals.find((item) => item.id === mealId)

  if (!meal) return

  updateMeal(date, {
    ...meal,
    foods: meal.foods.filter((food) => food.id !== mealFoodId),
  })
}

export function deleteMealTemplate(templateId: string) {
  saveMealTemplates(
    getMealTemplates().filter((template) => template.id !== templateId),
  )
}

// Alimentos

export function getFoods(): Food[] {
  const savedFoods: Food[] = JSON.parse(
    localStorage.getItem(FOOD_KEY) ?? '[]',
  )

  const seedInitialized = localStorage.getItem(FOOD_SEED_KEY)

  if (seedInitialized) {
    return savedFoods
  }

  const existingIds = new Set(savedFoods.map((food) => food.id))

  const newFoods = initialFoods.filter(
    (food) => !existingIds.has(food.id),
  )

  const updatedFoods = [...savedFoods, ...newFoods]

  saveFoods(updatedFoods)
  localStorage.setItem(FOOD_SEED_KEY, 'true')

  return updatedFoods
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

  const existingDay = days.find((day) => day.date === date)
  const today = getLocalDate()

  // Dias anteriores são somente leitura.
  if (date < today) {
    return existingDay ?? { date, meals: [] }
  }

  const templates = getMealTemplates()

  const day = synchronizeDay(
    existingDay ?? { date, meals: [] },
    templates,
  )

  saveDailyNutrition(day)

  return day
}

export function getNutritionHistory(): DailyNutrition[] {
  const days: DailyNutrition[] = JSON.parse(
    localStorage.getItem(DAILY_KEY) ?? '[]',
  )

  const today = getLocalDate()

  return days
    .filter((day) => day.date <= today)
    .map((day) => ({
      ...day,
      meals: day.meals.filter(
        (meal) => meal.status !== 'draft',
      ),
    }))
    .filter((day) => day.meals.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function saveDailyNutrition(updatedDay: DailyNutrition) {
  // Impede alterações em registros de dias anteriores.
  if (updatedDay.date < getLocalDate()) return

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
    meals: [
      ...day.meals,
      {
        ...meal,
        status: 'draft',
      },
    ],
  })
}

export function updateMeal(date: string, updatedMeal: Meal) {
  const day = getDailyNutrition(date)

  const meals = day.meals.map((meal) => {
    if (meal.id !== updatedMeal.id) {
      return meal
    }

    const changedNameOrTime =
      meal.name !== updatedMeal.name ||
      meal.time !== updatedMeal.time

    const changedFoods = meal.foods !== updatedMeal.foods

    return {
      ...updatedMeal,
      customized: meal.customized || changedNameOrTime || changedFoods,
    }
  })

  saveDailyNutrition({
    ...day,
    meals,
  })
}
export function deleteMeal(date: string, mealId: string) {
  const day = getDailyNutrition(date)

  const mealToDelete = day.meals.find(
    (meal) => meal.id === mealId,
  )

  const excludedTemplateIds = mealToDelete?.templateId
    ? [
        ...new Set([
          ...(day.excludedTemplateIds ?? []),
          mealToDelete.templateId,
        ]),
      ]
    : day.excludedTemplateIds

  saveDailyNutrition({
    ...day,
    meals: day.meals.filter((meal) => meal.id !== mealId),
    excludedTemplateIds,
  })
}

export function confirmMeal(date: string, mealId: string) {
  const day = getDailyNutrition(date)

  const meal = day.meals.find((item) => item.id === mealId)

  if (!meal || meal.foods.length === 0) return

  updateMeal(date, {
    ...meal,
    status: 'confirmed',
  })
}

function getLocalDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function synchronizeDay(
  day: DailyNutrition,
  templates: MealTemplate[],
): DailyNutrition {
  const excludedIds = new Set(day.excludedTemplateIds ?? [])
  const templatesById = new Map(
    templates.map((template) => [template.id, template]),
  )

  const meals = day.meals.flatMap((meal) => {
    if (!meal.templateId) {
      return [meal]
    }

    const template = templatesById.get(meal.templateId)

    // O modelo foi excluído.
    if (!template) {
      // Preserva refeições personalizadas ou que já possuem alimentos.
      return meal.customized || meal.foods.length > 0
        ? [{ ...meal, templateId: undefined }]
        : []
    }

    // Preserva alterações feitas diretamente na refeição.
    if (meal.customized) {
      return [meal]
    }

    // Atualiza nome e horário sem perder os alimentos registrados.
    return [{
        ...meal,
        name: template.name,
        time: template.time,
        foods:
          day.date > getLocalDate() &&
          meal.status === 'draft' &&
          !meal.customized
            ? cloneTemplateFoods(template.foods)
            : meal.foods,
    }]
  })

  const normalizedMeals = meals.map((meal) => ({
    ...meal,
    status: meal.status ?? (
      meal.foods.length > 0 ? 'confirmed' : 'draft'
    ),
  }))

  const existingTemplateIds = new Set(
    normalizedMeals
      .map((meal) => meal.templateId)
      .filter((id): id is string => Boolean(id)),
  )

  const newMeals: Meal[] = templates
    .filter(
      (template) =>
        !existingTemplateIds.has(template.id) &&
        !excludedIds.has(template.id),
    )
    .map((template) => ({
      id: generateId(),
      templateId: template.id,
      name: template.name,
      time: template.time,
      status: 'draft',
      foods: cloneTemplateFoods(template.foods),
    }))

  return {
    ...day,
      meals: [...normalizedMeals, ...newMeals],
  }
}
