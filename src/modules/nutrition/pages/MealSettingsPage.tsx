
import { useState } from 'react'
import { Link } from 'react-router'
import {
  Pencil,
  Plus,
  Trash2,
  X,
  Check,
  ArrowLeft,
  Search,
} from 'lucide-react'
import type { Food, MealFood, MealTemplate } from '../data/nutritionTypes'
import {
  addMealTemplate,
  deleteMealTemplate,
  generateId,
  getFoods,
  getMealTemplates,
  updateMealTemplate,
} from '../data/nutritionStorage'
import styles from './MealSettingsPage.module.css'

function sortMeals(meals: MealTemplate[]) {
  return [...meals].sort((a, b) => {
    if (!a.time) return 1
    if (!b.time) return -1
    return a.time.localeCompare(b.time)
  })
}

function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function formatCalories(food: MealFood) {
  const calories =
    (food.nutrients.calories / food.referenceAmount) * food.quantity

  return `${Math.round(calories)} kcal`
}

export default function MealSettingsPage() {
  const [meals, setMeals] = useState<MealTemplate[]>(
    () => getMealTemplates(),
  )

  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [time, setTime] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [availableFoods, setAvailableFoods] = useState<Food[]>([])
  const [foodSearch, setFoodSearch] = useState('')
  const [templateFoods, setTemplateFoods] = useState<MealFood[]>([])

  function resetForm() {
    setName('')
    setTime('')
    setEditingId(null)
    setTemplateFoods([])
    setFoodSearch('')
    setShowForm(false)
  }

  function openNewForm() {
    setAvailableFoods(getFoods())
    setTemplateFoods([])
    setEditingId(null)
    setName('')
    setTime('')
    setFoodSearch('')
    setShowForm(true)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = name.trim()
    if (!trimmedName) return

    if (templateFoods.some((food) => food.quantity <= 0)) {
      window.alert('Informe uma quantidade válida para todos os alimentos.')
      return
    }

    const updatedMeal: MealTemplate = {
      id: editingId ?? generateId(),
      name: trimmedName,
      time: time || undefined,
      foods: templateFoods,
    }

    if (editingId) {
      updateMealTemplate(updatedMeal)
    } else {
      addMealTemplate(updatedMeal)
    }

    setMeals(getMealTemplates())
    resetForm()
  }

  function handleEdit(meal: MealTemplate) {
    setAvailableFoods(getFoods())
    setEditingId(meal.id)
    setName(meal.name)
    setTime(meal.time ?? '')
    setTemplateFoods(
      (meal.foods ?? []).map((food) => ({
        ...food,
        nutrients: { ...food.nutrients },
      })),
    )
    setFoodSearch('')
    setShowForm(true)
  }

  function handleDelete(id: string) {
    const confirmed = window.confirm(
      'Deseja excluir esta refeição padrão? Isso não altera os dias já registrados.',
    )

    if (!confirmed) return

    deleteMealTemplate(id)
    setMeals(getMealTemplates())

    if (editingId === id) {
      resetForm()
    }
  }

  function handleAddFood(food: Food) {
    const newFood: MealFood = {
      id: generateId(),
      foodId: food.id,
      foodName: food.name,
      brand: food.brand,
      referenceAmount: food.referenceAmount,
      referenceUnit: food.referenceUnit,
      nutrients: { ...food.nutrients },
      quantity: food.referenceAmount,
    }

    setTemplateFoods((current) => [...current, newFood])
    setFoodSearch('')
  }

  function handleQuantityChange(id: string, quantity: number) {
    setTemplateFoods((current) =>
      current.map((food) =>
        food.id === id ? { ...food, quantity } : food,
      ),
    )
  }

  function handleRemoveFood(id: string) {
    setTemplateFoods((current) =>
      current.filter((food) => food.id !== id),
    )
  }

  const filteredFoods = availableFoods.filter((food) => {
    const search = normalizeSearch(foodSearch)

    if (!search) return false

    const searchableName = normalizeSearch(
      `${food.name} ${food.brand ?? ''}`,
    )

    return searchableName.includes(search)
  })

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link to="/nutrition" className={styles.backLink}>
          <ArrowLeft size={16} />
          Nutrição
        </Link>

        <div>
          <h1>Refeições padrão</h1>
          <p>
            Configure as refeições que serão criadas automaticamente em
            seus novos dias.
          </p>
        </div>
      </header>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Minha estrutura</h2>
            <span>{meals.length} refeições configuradas</span>
          </div>

          {!showForm && (
            <button
              type="button"
              className={styles.addButton}
              onClick={openNewForm}
            >
              <Plus size={16} />
              Adicionar
            </button>
          )}
        </div>

        {showForm && (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formHeader}>
              <strong>
                {editingId ? 'Editar refeição' : 'Nova refeição'}
              </strong>

              <button
                type="button"
                className={styles.iconButton}
                onClick={resetForm}
                aria-label="Fechar formulário"
              >
                <X size={18} />
              </button>
            </div>

            <label className={styles.field}>
              Nome
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: Café da manhã"
                required
                autoFocus
              />
            </label>

            <label className={styles.field}>
              Horário (opcional)
              <input
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
              />
            </label>

            <div className={styles.foodSection}>
              <div className={styles.foodSectionHeader}>
                <strong>Alimentos da refeição</strong>
                <span>{templateFoods.length} itens</span>
              </div>

              <div className={styles.foodSearch}>
                <Search size={17} />

                <input
                  value={foodSearch}
                  onChange={(event) => setFoodSearch(event.target.value)}
                  placeholder="Buscar alimento na biblioteca..."
                />
              </div>

              {foodSearch.trim() && (
                <div className={styles.foodSearchResults}>
                  {filteredFoods.length === 0 ? (
                    <p>Nenhum alimento encontrado.</p>
                  ) : (
                    filteredFoods.slice(0, 8).map((food) => (
                      <button
                        key={food.id}
                        type="button"
                        className={styles.foodSearchItem}
                        onClick={() => handleAddFood(food)}
                      >
                        <span>
                          <strong>{food.name}</strong>
                          {food.brand && <small>{food.brand}</small>}
                        </span>

                        <Plus size={17} />
                      </button>
                    ))
                  )}
                </div>
              )}

              {templateFoods.length === 0 ? (
                <div className={styles.foodEmpty}>
                  <p>Nenhum alimento adicionado.</p>
                  <span>
                    Busque na biblioteca para montar esta refeição.
                  </span>
                </div>
              ) : (
                <div className={styles.templateFoodList}>
                  {templateFoods.map((food) => (
                    <div key={food.id} className={styles.templateFoodItem}>
                      <div className={styles.templateFoodInfo}>
                        <strong>{food.foodName}</strong>
                        {food.brand && <small>{food.brand}</small>}
                        <span>{formatCalories(food)}</span>
                      </div>

                      <div className={styles.templateFoodActions}>
                        <label>
                          <input
                            type="number"
                            min="0.01"
                            step="any"
                            value={food.quantity}
                            onChange={(event) =>
                              handleQuantityChange(
                                food.id,
                                Number(event.target.value),
                              )
                            }
                          />
                          <span>{food.referenceUnit}</span>
                        </label>

                        <button
                          type="button"
                          className={`${styles.iconButton} ${styles.deleteButton}`}
                          onClick={() => handleRemoveFood(food.id)}
                          aria-label={`Remover ${food.foodName}`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={resetForm}
              >
                Cancelar
              </button>

              <button type="submit" className={styles.saveButton}>
                <Check size={16} />
                Salvar
              </button>
            </div>
          </form>
        )}

        {meals.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Nenhuma refeição padrão cadastrada.</p>
            <span>
              Adicione as refeições que deseja utilizar nos próximos dias.
            </span>
          </div>
        ) : (
          <div className={styles.mealList}>
            {sortMeals(meals).map((meal) => (
              <article key={meal.id} className={styles.mealItem}>
                <div className={styles.mealInfo}>
                  <strong>{meal.name}</strong>
                  <span>
                    {meal.time || 'Sem horário definido'}
                    {' · '}
                    {(meal.foods ?? []).length} alimentos
                  </span>
                </div>

                <div className={styles.mealActions}>
                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={() => handleEdit(meal)}
                    aria-label={`Editar ${meal.name}`}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    className={`${styles.iconButton} ${styles.deleteButton}`}
                    onClick={() => handleDelete(meal.id)}
                    aria-label={`Excluir ${meal.name}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className={styles.notice}>
        Alterações nos modelos são aplicadas aos dias atuais e futuros
        conforme as regras de sincronização. Seus registros anteriores
        permanecem preservados.
      </p>
    </main>
  )
}
