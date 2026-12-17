
import { useState } from 'react'
import { Link } from 'react-router'
import Card from '../../../components/ui/Card'
import SectionHeader from '../../../components/ui/SectionHeader'
import {
  getDailyNutrition,
  getNutritionGoals,
} from '../data/nutritionStorage'
import {
  calculateDailyNutrition,
  calculateNutritionProgress,
} from '../data/nutritionCalculations'
import type { DailyNutrition } from '../data/nutritionTypes'
import styles from './NutritionPage.module.css'

function getLocalDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getWeekDays() {
  const today = new Date()
  const monday = new Date(today)

  const dayOfWeek = today.getDay()
  const difference = dayOfWeek === 0 ? -6 : 1 - dayOfWeek

  monday.setDate(today.getDate() + difference)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)

    return {
      date: getLocalDate(date),
      day: date.toLocaleDateString('pt-BR', { weekday: 'short' })
        .replace('.', '')
        .toUpperCase(),
      number: date.getDate(),
    }
  })
}

function NutritionPage() {
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDate(new Date()),
  )

  const [dailyNutrition, setDailyNutrition] = useState<DailyNutrition>(() =>
    getDailyNutrition(getLocalDate(new Date())),
  )

  const goals = getNutritionGoals()
  const consumed = calculateDailyNutrition(dailyNutrition)
  const progress = calculateNutritionProgress(consumed, goals)

  const weekdays = getWeekDays()

  function selectDay(date: string) {
    setSelectedDate(date)
    setDailyNutrition(getDailyNutrition(date))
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
          {weekdays.map((item) => (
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
        <SectionHeader title="Refeições" />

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
