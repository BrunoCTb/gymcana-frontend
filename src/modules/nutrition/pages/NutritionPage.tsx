import { useState } from 'react'
import { Link } from 'react-router'
import Card from '../../../components/ui/Card'
import SectionHeader from '../../../components/ui/SectionHeader'
import {
  addMeal,
  addMealFood,
  confirmMeal,
  deleteMealFood,
  generateId,
  getDailyNutrition,
  getFoods,
  getNutritionGoals,
  getNutritionHistory,
  updateMealFoodQuantity,
} from '../data/nutritionStorage'
import type {
  DailyNutrition,
  Food,
  Meal,
  MealFood,
} from '../data/nutritionTypes'
import {
  calculateDailyNutrition,
  calculateNutritionProgress,
  calculatePlannedDailyNutrition,
} from '../data/nutritionCalculations'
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

    return {
      date: getLocalDate(date),
      day: date.toLocaleDateString('pt-BR', { weekday: 'short' })
        .replace('.', ''),
      number: date.getDate(),
    }
  })
}


function getFoodNutrients(food: MealFood) {
  if (food.referenceAmount <= 0) {
    return {
      calories: 0,
      protein: 0,
      carbohydrates: 0,
      fats: 0,
    }
  }

  const factor = food.quantity / food.referenceAmount

  return {
    calories: food.nutrients.calories * factor,
    protein: food.nutrients.protein * factor,
    carbohydrates: food.nutrients.carbohydrates * factor,
    fats: food.nutrients.fats * factor,
  }
}

function getFoodCalories(food: MealFood) {
  return getFoodNutrients(food).calories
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

  const [foods, setFoods] = useState<Food[]>(() => getFoods())
  const [addingFoodMealId, setAddingFoodMealId] = useState<string | null>(null)
  const [foodSearch, setFoodSearch] = useState('')
  const [selectedFoodId, setSelectedFoodId] = useState('')
  const [newFoodQuantity, setNewFoodQuantity] = useState('')
  const [correctionMealId, setCorrectionMealId] = useState<string | null>(null)

  const [editingFoodId, setEditingFoodId] = useState<string | null>(null)
  const [editedQuantity, setEditedQuantity] = useState('')

  const [showHistory, setShowHistory] = useState(false)
  const [historyDays, setHistoryDays] = useState<DailyNutrition[]>(() => getNutritionHistory(),)
  const [selectedHistoryDate, setSelectedHistoryDate] = useState<string | null>(null,)
  const selectedHistoryDay = historyDays.find((day) => day.date === selectedHistoryDate,)

  const goals = getNutritionGoals()
  const consumed = calculateDailyNutrition(dailyNutrition)
  const planned = calculatePlannedDailyNutrition(dailyNutrition)
  const progress = calculateNutritionProgress(consumed, goals)
  const weekDays = getUpcomingDays()

const isFutureDate = selectedDate > getLocalDate(new Date())

  const filteredFoods = foods.filter((food) => {
    const term = foodSearch.trim().toLowerCase()

    return (
      food.name.toLowerCase().includes(term) ||
      food.brand?.toLowerCase().includes(term)
    )
  })

  const selectedFood = foods.find((food) => food.id === selectedFoodId)

  function refreshDay() {
    setDailyNutrition(getDailyNutrition(selectedDate))
  }

  function selectDay(date: string) {
    setSelectedDate(date)
    setDailyNutrition(getDailyNutrition(date))
    setAddingFoodMealId(null)
    setEditingFoodId(null)
    setCorrectionMealId(null)
  }

  function handleAddMeal() {
    const name = newMealName.trim()

    if (!name) return

    const newMeal: Meal = {
      id: generateId(),
      name,
      time: newMealTime || undefined,
      foods: [],
    }

    addMeal(selectedDate, newMeal)
    refreshDay()
    setNewMealName('')
    setNewMealTime('')
    setShowMealForm(false)
  }

  function openAddFood(mealId: string) {
    setFoods(getFoods())
    setAddingFoodMealId(mealId)
    setFoodSearch('')
    setSelectedFoodId('')
    setNewFoodQuantity('')
    setEditingFoodId(null)
  }

  function closeAddFood() {
    setAddingFoodMealId(null)
    setFoodSearch('')
    setSelectedFoodId('')
    setNewFoodQuantity('')
  }

  function handleSelectFood(foodId: string) {
    const food = foods.find((item) => item.id === foodId)

    setSelectedFoodId(foodId)
    setNewFoodQuantity(food ? String(food.referenceAmount) : '')
  }

  function handleAddFood(mealId: string) {
    if (!selectedFood) return

    const quantity = Number(newFoodQuantity)

    if (!Number.isFinite(quantity) || quantity <= 0) return

    addMealFood(selectedDate, mealId, selectedFood, quantity)
    refreshDay()
    closeAddFood()
  }

  function handleSaveQuantity(mealId: string, foodId: string) {
    const quantity = Number(editedQuantity)

    if (!Number.isFinite(quantity) || quantity <= 0) return

    updateMealFoodQuantity(selectedDate, mealId, foodId, quantity)
    refreshDay()
    setEditingFoodId(null)
    setEditedQuantity('')
  }

  function handleDeleteFood(mealId: string, foodId: string) {
    deleteMealFood(selectedDate, mealId, foodId)
    refreshDay()
  }

  function handleConfirmMeal(mealId: string) {
    confirmMeal(selectedDate, mealId)
    refreshDay()
  }

  function handleFinishCorrection() {
    setCorrectionMealId(null)
    setEditingFoodId(null)
    setAddingFoodMealId(null)
    refreshDay()
  }

  function formatNumber(value: number) {
    return Math.round(value).toLocaleString('pt-BR')
  }

  function formatDecimal(value: number) {
    return value.toLocaleString('pt-BR', {
      maximumFractionDigits: 1,
    })
  }

  function formatMacro(value: number) {
    return `${value.toFixed(1).replace('.', ',')} g`
  }

  function openHistory() {
    const history = getNutritionHistory()

    setHistoryDays(history)
    setSelectedHistoryDate(history[0]?.date ?? null)
    setShowHistory(true)
  }

  function formatHistoryDate(date: string) {
    return new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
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

          <div className={styles.plannedSummary}>
            <div className={styles.plannedHeader}>
              <span>PREVISTO NO DIA</span>
              <strong>{formatNumber(planned.calories)} kcal</strong>
            </div>

            <span className={styles.plannedDescription}>
              Aqui você verá a previsão antes de confirmar (inclui refeições em montagem com alimentos).
            </span>

            <div className={styles.plannedMacros}>
              <span>Proteínas: {formatMacro(planned.protein)}</span>
              <span>Carboidratos: {formatMacro(planned.carbohydrates)}</span>
              <span>Gorduras: {formatMacro(planned.fats)}</span>
            </div>
          </div>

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
            className={styles.mealForm}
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

            <button type="button" onClick={() => setShowMealForm(false)}>
              Cancelar
            </button>
          </form>
        )}

        <div className={styles.mealList}>
          {dailyNutrition.meals.length > 0 ? (
            dailyNutrition.meals.map((meal) => {
              const mealNutrition = meal.foods.reduce(
                (total, food) => {
                  const nutrients = getFoodNutrients(food)

                  return {
                    calories: total.calories + nutrients.calories,
                    protein: total.protein + nutrients.protein,
                    carbohydrates: total.carbohydrates + nutrients.carbohydrates,
                    fats: total.fats + nutrients.fats,
                  }
                },
                {
                  calories: 0,
                  protein: 0,
                  carbohydrates: 0,
                  fats: 0,
                },
              )

              const isConfirmed = meal.status !== 'draft'
              const isCorrecting = correctionMealId === meal.id
              const canEdit = !isConfirmed || isCorrecting

              return (
                <Card key={meal.id}>
                  <div className={styles.mealButton}>
                    <div className={styles.mealInfo}>
                      <strong>{meal.name}</strong>
                      <span>
                        {meal.time || 'Sem horário'} · {meal.foods.length}{' '}
                        {meal.foods.length === 1 ? 'alimento' : 'alimentos'}
                      </span>
                      <span
                        className={
                          isConfirmed
                            ? styles.confirmedStatus
                            : styles.draftStatus
                        }
                      >
                        {isConfirmed
                          ? 'Consumo confirmado'
                          : isFutureDate
                            ? 'Prévia planejada'
                            : 'Em montagem'}
                      </span>
                    </div>

                  
                    <div className={styles.mealSummary}>
                      <strong>{formatNumber(mealNutrition.calories)} kcal</strong>
                      <span className={styles.mealMacros}>
                        Prot. {formatDecimal(mealNutrition.protein)} g
                        {' · '}
                        Carb. {formatDecimal(mealNutrition.carbohydrates)} g
                        {' · '}
                        Gord. {formatDecimal(mealNutrition.fats)} g
                      </span>
                    </div>

                  </div>

                  {meal.foods.length > 0 && (
                    <div className={styles.foodList}>
                      {meal.foods.map((food) => {
                        const calories = getFoodCalories(food)
                        const isEditing = editingFoodId === food.id

                        return (
                          <div className={styles.mealFood} key={food.id}>
                            <div className={styles.mealFoodInfo}>
                              <strong>{food.foodName}</strong>
                              <span>
                                {formatDecimal(food.quantity)} {food.referenceUnit}
                                {' · '}
                                {formatNumber(calories)} kcal
                              </span>
                              <small>
                                Prot. {formatDecimal(food.nutrients.protein * food.quantity / food.referenceAmount)} g
                                {' · '}
                                Carb. {formatDecimal(food.nutrients.carbohydrates * food.quantity / food.referenceAmount)} g
                                {' · '}
                                Gord. {formatDecimal(food.nutrients.fats * food.quantity / food.referenceAmount)} g
                              </small>
                            </div>

                            <div className={styles.mealFoodActions}>
                              {isEditing ? (
                                <div className={styles.quantityEditor}>
                                  <input
                                    type="number"
                                    min="0.01"
                                    step="any"
                                    value={editedQuantity}
                                    onChange={(event) =>
                                      setEditedQuantity(event.target.value)
                                    }
                                    aria-label={`Quantidade de ${food.foodName}`}
                                  />
                                  <span>{food.referenceUnit}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSaveQuantity(meal.id, food.id)
                                    }
                                  >
                                    Salvar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingFoodId(null)}
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              ) : (
                                <>
                                  {canEdit && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingFoodId(food.id)
                                          setEditedQuantity(String(food.quantity))
                                          setAddingFoodMealId(null)
                                        }}
                                      >
                                        Editar
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleDeleteFood(meal.id, food.id)}
                                      >
                                        Remover
                                      </button>
                                    </>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {canEdit && addingFoodMealId === meal.id ? (
                    <div className={styles.addFoodPanel}>
                      <h3>Adicionar alimento</h3>

                      <label htmlFor={`food-search-${meal.id}`}>
                        Buscar na biblioteca
                      </label>
                      <input
                        id={`food-search-${meal.id}`}
                        type="search"
                        value={foodSearch}
                        onChange={(event) => setFoodSearch(event.target.value)}
                        placeholder="Nome do alimento ou marca"
                      />

                      <label htmlFor={`food-select-${meal.id}`}>
                        Alimento
                      </label>
                      <select
                        id={`food-select-${meal.id}`}
                        value={selectedFoodId}
                        onChange={(event) => handleSelectFood(event.target.value)}
                      >
                        <option value="">Selecione um alimento</option>
                        {filteredFoods.map((food) => (
                          <option key={food.id} value={food.id}>
                            {food.name}
                            {food.brand ? ` — ${food.brand}` : ''}
                            {' · '}
                            {food.referenceAmount} {food.referenceUnit}
                          </option>
                        ))}
                      </select>

                      {selectedFood && (
                        <div className={styles.selectedFoodInfo}>
                          <strong>{selectedFood.name}</strong>
                          <span>
                            Referência: {selectedFood.referenceAmount}{' '}
                            {selectedFood.referenceUnit} ·{' '}
                            {formatNumber(selectedFood.nutrients.calories)} kcal
                          </span>
                          {selectedFood.kind === 'composite' && (
                            <small>
                              Receita cadastrada como uma unidade de referência.
                            </small>
                          )}
                        </div>
                      )}

                      <label htmlFor={`food-quantity-${meal.id}`}>
                        Quantidade ({selectedFood?.referenceUnit ?? 'unidade'})
                      </label>
                      <input
                        id={`food-quantity-${meal.id}`}
                        type="number"
                        min="0.01"
                        step="any"
                        value={newFoodQuantity}
                        onChange={(event) =>
                          setNewFoodQuantity(event.target.value)
                        }
                        placeholder="Informe a quantidade"
                        disabled={!selectedFood}
                      />

                      {selectedFood && Number(newFoodQuantity) > 0 && (
                        <p className={styles.foodPreview}>
                          Total: {formatNumber(
                            selectedFood.nutrients.calories *
                            Number(newFoodQuantity) /
                            selectedFood.referenceAmount,
                          )} kcal
                        </p>
                      )}

                      <div className={styles.addFoodActions}>
                        <button
                          type="button"
                          onClick={() => handleAddFood(meal.id)}
                          disabled={
                            !selectedFood ||
                            !Number.isFinite(Number(newFoodQuantity)) ||
                            Number(newFoodQuantity) <= 0
                          }
                        >
                          Adicionar à refeição
                        </button>

                        <button type="button" onClick={closeAddFood}>
                          Cancelar
                        </button>
                      </div>
                      </div>
                      ) : (
                        canEdit && (
                          <button
                            type="button"
                            className={styles.addFoodButton}
                            onClick={() => openAddFood(meal.id)}
                          >
                            + Adicionar alimento
                          </button>
                        )
                      )}
                      {!isConfirmed && !isFutureDate ? (
                        <div className={styles.mealActions}>
                          <button
                            type="button"
                            className={styles.confirmMealButton}
                            onClick={() => handleConfirmMeal(meal.id)}
                            disabled={meal.foods.length === 0}
                          >
                            Confirmar refeição
                          </button>
                          <span>
                            Os alimentos só entram no consumo após a confirmação.
                          </span>
                        </div>
                      ) : !isConfirmed && isFutureDate ? (
                            <div className={styles.mealActions}>
                              <span>
                                Esta é uma prévia. A confirmação estará disponível na data da refeição.
                              </span>
                            </div>
                          ) : isCorrecting ? (
                        <div className={styles.mealActions}>
                          <button
                            type="button"
                            className={styles.confirmMealButton}
                            onClick={handleFinishCorrection}
                          >
                            Finalizar correção
                          </button>
                          <span>
                            As alterações estão sendo aplicadas ao registro confirmado.
                          </span>
                        </div>
                      ) : (
                        <div className={styles.mealActions}>
                          <button
                            type="button"
                            className={styles.correctionButton}
                            onClick={() => setCorrectionMealId(meal.id)}
                          >
                            Corrigir registro
                          </button>
                        </div>
                      )}
                </Card>
              )
            })
          ) : (
            <Card>
              <div className={styles.emptyState}>
                <strong>Nenhuma refeição registrada</strong>
                <p>
                  Seu diário alimentar está vazio neste dia.
                  Adicione uma refeição para começar a registrar alimentos.
                </p>
              </div>
            </Card>
          )}
        </div>

        <button
          type="button"
          className={styles.addMealButton}
          onClick={() => setShowMealForm((current) => !current)}
        >
          + Adicionar refeição
        </button>
      </section>

      <section className={styles.section}>
        <button
          type="button"
          className={styles.historyToggle}
          onClick={showHistory ? () => setShowHistory(false) : openHistory}
        >
          {showHistory ? 'Fechar histórico' : 'Consultar histórico'}
        </button>

        {showHistory && (
          <div className={styles.historyContent}>
            <SectionHeader title="Histórico alimentar" />

            {historyDays.length === 0 ? (
              <Card>
                <div className={styles.emptyState}>
                  <strong>Nenhum registro encontrado</strong>
                  <p>
                    As refeições confirmadas aparecerão aqui depois de
                    registradas.
                  </p>
                </div>
              </Card>
            ) : (
              <>
                <div className={styles.historyDates}>
                  {historyDays.map((day) => {
                    const summary = calculateDailyNutrition(day)

                    return (
                      <button
                        key={day.date}
                        type="button"
                        className={`${styles.historyDate} ${
                          selectedHistoryDate === day.date
                            ? styles.selectedHistoryDate
                            : ''
                        }`}
                        onClick={() => setSelectedHistoryDate(day.date)}
                      >
                        <strong>
                          {new Date(`${day.date}T12:00:00`).toLocaleDateString(
                            'pt-BR',
                            {
                              day: '2-digit',
                              month: 'short',
                            },
                          )}
                        </strong>
                        <span>
                          {formatNumber(summary.calories)} kcal
                        </span>
                      </button>
                    )
                  })}
                </div>

                {selectedHistoryDay && (
                  <div className={styles.historyDetails}>
                    <div className={styles.historyDayHeader}>
                      <div>
                        <span className={styles.cardLabel}>
                          CONSUMO REGISTRADO
                        </span>
                        <h3>
                          {formatHistoryDate(selectedHistoryDay.date)}
                        </h3>
                      </div>

                      <strong>
                        {formatNumber(
                          calculateDailyNutrition(selectedHistoryDay).calories,
                        )}{' '}
                        kcal
                      </strong>
                    </div>

                    <div className={styles.historyMacros}>
                      {[
                        {
                          name: 'Proteínas',
                          value: calculateDailyNutrition(
                            selectedHistoryDay,
                          ).protein,
                        },
                        {
                          name: 'Carboidratos',
                          value: calculateDailyNutrition(
                            selectedHistoryDay,
                          ).carbohydrates,
                        },
                        {
                          name: 'Gorduras',
                          value: calculateDailyNutrition(
                            selectedHistoryDay,
                          ).fats,
                        },
                      ].map((macro) => (
                        <div key={macro.name}>
                          <span>{macro.name}</span>
                          <strong>{formatMacro(macro.value)}</strong>
                        </div>
                      ))}
                    </div>

                    <div className={styles.mealList}>
                      {selectedHistoryDay.meals.map((meal) => {
                        const mealNutrition = meal.foods.reduce(
                          (total, food) => {
                            const nutrients = getFoodNutrients(food)

                            return {
                              calories: total.calories + nutrients.calories,
                              protein: total.protein + nutrients.protein,
                              carbohydrates:
                                total.carbohydrates +
                                nutrients.carbohydrates,
                              fats: total.fats + nutrients.fats,
                            }
                          },
                          {
                            calories: 0,
                            protein: 0,
                            carbohydrates: 0,
                            fats: 0,
                          },
                        )

                        return (
                          <Card key={meal.id}>
                            <div className={styles.mealButton}>
                              <div className={styles.mealInfo}>
                                <strong>{meal.name}</strong>
                                <span>
                                  {meal.time || 'Sem horário'} ·{' '}
                                  {meal.foods.length}{' '}
                                  {meal.foods.length === 1
                                    ? 'alimento'
                                    : 'alimentos'}
                                </span>
                              </div>

                              <div className={styles.mealSummary}>
                                <strong>
                                  {formatNumber(mealNutrition.calories)} kcal
                                </strong>
                                <span className={styles.mealMacros}>
                                  P {formatDecimal(mealNutrition.protein)} g
                                  {' · '}
                                  C {formatDecimal(
                                    mealNutrition.carbohydrates,
                                  )} g
                                  {' · '}
                                  G {formatDecimal(mealNutrition.fats)} g
                                </span>
                              </div>
                            </div>

                            <div className={styles.foodList}>
                              {meal.foods.map((food) => (
                                <div
                                  className={styles.mealFoodInfo}
                                  key={food.id}
                                >
                                  <strong>{food.foodName}</strong>
                                  <span>
                                    {formatDecimal(food.quantity)}{' '}
                                    {food.referenceUnit}
                                    {' · '}
                                    {formatNumber(getFoodCalories(food))} kcal
                                  </span>
                                  <small>
                                    P{' '}
                                    {formatDecimal(
                                      getFoodNutrients(food).protein,
                                    )}{' '}
                                    g
                                    {' · '}
                                    C{' '}
                                    {formatDecimal(
                                      getFoodNutrients(food).carbohydrates,
                                    )}{' '}
                                    g
                                    {' · '}
                                    G{' '}
                                    {formatDecimal(
                                      getFoodNutrients(food).fats,
                                    )}{' '}
                                    g
                                  </small>
                                </div>
                              ))}
                            </div>
                          </Card>
                        )
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

export default NutritionPage
