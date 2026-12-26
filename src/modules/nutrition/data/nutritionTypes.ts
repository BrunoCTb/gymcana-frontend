
export type FoodUnit = 'g' | 'ml' | 'un'

export type MealStatus = 'draft' | 'confirmed'

export type FoodSource = | 'manual' | 'external' | 'generic'

export type FoodNutrients = {
	calories: number
	protein: number
	carbohydrates: number
	fats: number
	fiber?: number
}

export type FoodKind = 'simple' | 'composite'

export type FoodIngredient = {
  id: string
  foodId: string
  foodName: string
  brand?: string

  referenceAmount: number
  referenceUnit: FoodUnit
  nutrients: FoodNutrients

  // Quantidade utilizada na receita
  quantity: number
}

export type Food = {
  id: string
  name: string
  brand?: string
  category?: string

  // Quantidade à qual os valores nutricionais correspondem
  referenceAmount: number
  referenceUnit: FoodUnit
  nutrients: FoodNutrients

  source: FoodSource
  createdAt: string
  updatedAt: string

  // Campos opcionais para manter compatibilidade com alimentos existentes
  kind?: FoodKind
  ingredients?: FoodIngredient[]
}

export type MealFood = {
	id: string
	foodId: string

	// Cópia dos dados do alimento no momento do registro
	foodName: string
	brand?: string
	referenceAmount: number
	referenceUnit: FoodUnit
	nutrients: FoodNutrients

	// Quantidade efetivamente consumida
	quantity: number
}

export type MealTemplate = {
  id: string
  name: string
  time?: string
  foods?: MealFood[]
}

export type Meal = {
  id: string
  templateId?: string
  name: string
  time?: string
  status?: MealStatus
  foods: MealFood[]
  customized?: boolean
}

export type DailyNutrition = {
  date: string
  meals: Meal[]
  excludedTemplateIds?: string[]
}
export type NutritionGoals = {
	calories: number
	protein: number
	carbohydrates: number
	fats: number
}
