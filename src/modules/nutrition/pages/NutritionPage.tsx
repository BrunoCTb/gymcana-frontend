
import { useState } from 'react'
import { Link } from 'react-router'
import Card from '../../../components/ui/Card'
import SectionHeader from '../../../components/ui/SectionHeader'
import {
  addMeal,
  getDailyNutrition,
  getNutritionGoals,
} from '../data/nutritionStorage'
import {
  calculateDailyNutrition,
  calculateNutritionProgress,
} from '../data/nutritionCalculations'
import type { DailyNutrition, Meal } from '../data/nutritionTypes'
import styles from './NutritionPage.module.css'

function getLocalDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getUpcomingDays(daysCount = 7) {
  const today = new Date()

  return Array.from({ length: daysCount }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() + index)

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const dayNumber = String(date.getDate()).padStart(2, '0')

    return {
      date: `${year}-${month}-${dayNumber}`,
      day: date.toLocaleDateString('pt-BR', { weekday: 'short' })
        .replace('.', ''),
      number: date.getDate(),
    }
  })
}


function NutritionPage() {
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDate(new Date()),
  )

  const [showMealForm, setShowMealForm] = useState(false)
  const [newMealName, setNewMealName] = useState('')
  const [newMealTime, setNewMealTime] = useState('')

  const [dailyNutrition, setDailyNutrition] = useState<DailyNutrition>(() =>
    getDailyNutrition(getLocalDate(new Date())),
  )

  const goals = getNutritionGoals()
  const consumed = calculateDailyNutrition(dailyNutrition)
  const progress = calculateNutritionProgress(consumed, goals)

  const weekDays = getUpcomingDays()

  function selectDay(date: string) {
    setSelectedDate(date)
    setDailyNutrition(getDailyNutrition(date))
  }

  function handleAddMeal() {
    const name = newMealName.trim()

    if (!name) return

    const newMeal: Meal = {
      id: crypto.randomUUID(),
      name,
      time: newMealTime || undefined,
      foods: [],
    }

    addMeal(selectedDate, newMeal)

    setDailyNutrition(getDailyNutrition(selectedDate))
    setNewMealName('')
    setNewMealTime('')
    setShowMealForm(false)
  }


  function formatNumber(value: number) {
    return Math.round(value).toLocaleString('pt-BR')
  }

  function formatMacro(value: number) {
    return `${value.toFixed(1).replace('.', ',')} g`
  }

  return (
    <div className={styles.page}>
      <section className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>ACOMPANHAMENTO ALIMENTAR</span>
          <h1>Nutrição</h1>
          <p>Organize sua alimentação e acompanhe suas metas.</p>
        </div>

        <Link to="/nutrition/foods" className={styles.libraryLink}>
          Biblioteca de alimentos
        </Link>
      </section>

      <section className={styles.section}>
        <SectionHeader title="Seu consumo" />

        <Card>
          <div className={styles.calorieHeader}>
            <div>
              <span className={styles.cardLabel}>CALORIAS CONSUMIDAS</span>
              <strong className={styles.calorieValue}>
                {formatNumber(consumed.calories)}
              </strong>
              <span className={styles.calorieGoal}>
                de {formatNumber(goals.calories)} kcal
              </span>
            </div>

            <span className={styles.percentage}>
              {Math.round(progress.percentages.calories)}%
            </span>
          </div>

          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{
                width: `${Math.min(progress.percentages.calories, 100)}%`,
              }}
            />
          </div>

          <span className={styles.remaining}>
            {progress.remaining.calories >= 0
              ? `${formatNumber(progress.remaining.calories)} kcal restantes`
              : `${formatNumber(Math.abs(progress.remaining.calories))} kcal acima da meta`}
          </span>

          <div className={styles.macros}>
            {[
              {
                name: 'Proteínas',
                consumed: consumed.protein,
                goal: goals.protein,
                percentage: progress.percentages.protein,
              },
              {
                name: 'Carboidratos',
                consumed: consumed.carbohydrates,
                goal: goals.carbohydrates,
                percentage: progress.percentages.carbohydrates,
              },
              {
                name: 'Gorduras',
                consumed: consumed.fats,
                goal: goals.fats,
                percentage: progress.percentages.fats,
              },
            ].map((macro) => (
              <div key={macro.name}>
                <span className={styles.macroName}>{macro.name}</span>
                <strong>{formatMacro(macro.consumed)}</strong>
                <span>{formatMacro(macro.goal)}</span>
                <div className={styles.macroTrack}>
                  <div
                    style={{
                      width: `${Math.min(macro.percentage, 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className={styles.section}>
        <SectionHeader title="Semana" />

        <div className={styles.week}>
          {weekDays.map((item) => (
            <button
              key={item.date}
              type="button"
              className={`${styles.day} ${
                selectedDate === item.date ? styles.selectedDay : ''
              }`}
              onClick={() => selectDay(item.date)}
            >
              <span>{item.day}</span>
              <strong>{item.number}</strong>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.mealsHeader}>
          <h2>Refeições</h2>

          <Link to="/nutrition/meals" className={styles.mealsSettingsLink}>
            Editar refeições
          </Link>
        </div>

        {showMealForm && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              handleAddMeal()
            }}
          >
            <input
              type="text"
              placeholder="Nome da refeição"
              value={newMealName}
              onChange={(event) => setNewMealName(event.target.value)}
              required
            />

            <input
              type="time"
              value={newMealTime}
              onChange={(event) => setNewMealTime(event.target.value)}
            />

            <button type="submit">Salvar refeição</button>

            <button
              type="button"
              onClick={() => setShowMealForm(false)}
            >
              Cancelar
            </button>
          </form>
        )}

        <div className={styles.mealList}>
          {dailyNutrition.meals.length > 0 ? (
            dailyNutrition.meals.map((meal) => {
              const mealNutrition = meal.foods.reduce(
                (total, food) => {
                  const factor = food.referenceAmount > 0
                    ? food.quantity / food.referenceAmount
                    : 0

                  return total + food.nutrients.calories * factor
                },
                0,
              )

              return (
                <Card key={meal.id}>
                  <div className={styles.mealButton}>
                    <div className={styles.mealInfo}>
                      <strong>{meal.name}</strong>
                      <span>
                        {meal.time || 'Sem horário'} · {meal.foods.length} alimentos
                      </span>
                    </div>

                    <div className={styles.mealSummary}>
                      <strong>{formatNumber(mealNutrition)} kcal</strong>
                    </div>
                  </div>
                </Card>
              )
            })
          ) : (
            <Card>
              <div className={styles.emptyState}>
                <strong>Nenhuma refeição registrada</strong>
                <p>
                  Seu diário alimentar está vazio neste dia.
                  Em breve você poderá adicionar alimentos às refeições.
                </p>
              </div>
            </Card>
          )}
        </div>
      </section>
    </div>
  )
}

export default NutritionPage 
