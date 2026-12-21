import { useState, type FormEvent } from 'react'
import Card from '../../../components/ui/Card'
import SectionHeader from '../../../components/ui/SectionHeader'
import {
  addFood,
  deleteFood,
  getFoods,
  updateFood,
} from '../data/nutritionStorage'
import type {
  Food,
  FoodIngredient,
  FoodNutrients,
  FoodUnit,
} from '../data/nutritionTypes'
import styles from './FoodLibraryPage.module.css'

const emptyForm = {
  name: '',
  brand: '',
  category: '',
  referenceAmount: '100',
  referenceUnit: 'g' as FoodUnit,
  calories: '',
  protein: '',
  carbohydrates: '',
  fats: '',
  fiber: '',
}

type FoodKind = 'simple' | 'composite'

function calculateRecipeNutrients(
  ingredients: FoodIngredient[],
): FoodNutrients {
  const nutrients: FoodNutrients = {
    calories: 0,
    protein: 0,
    carbohydrates: 0,
    fats: 0,
  }

  let hasFiber = false

  for (const ingredient of ingredients) {
    const factor = ingredient.quantity / ingredient.referenceAmount

    nutrients.calories += ingredient.nutrients.calories * factor
    nutrients.protein += ingredient.nutrients.protein * factor
    nutrients.carbohydrates += ingredient.nutrients.carbohydrates * factor
    nutrients.fats += ingredient.nutrients.fats * factor

    if (ingredient.nutrients.fiber !== undefined) {
      nutrients.fiber = (nutrients.fiber ?? 0) +
        ingredient.nutrients.fiber * factor
      hasFiber = true
    }
  }

  if (!hasFiber) {
    delete nutrients.fiber
  }

  return nutrients
}

function formatNutrient(value: number) {
  return value.toFixed(1)
}

function FoodLibraryPage() {
  const [foods, setFoods] = useState<Food[]>(() => getFoods())
  const [search, setSearch] = useState('')
  const [foodFilter, setFoodFilter] = useState<'all' | 'simple' | 'composite'>('all')
  const [form, setForm] = useState(emptyForm)
  const [editingFood, setEditingFood] = useState<Food | null>(null)
  const [showForm, setShowForm] = useState(false)

  const [categoryFilter, setCategoryFilter] = useState('all')

  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name-asc' | 'name-desc' | 'category'>('newest')

  const [pendingAction, setPendingAction] = useState<{
    type: 'duplicate' | 'delete'
    food: Food
  } | null>(null)

  const [foodKind, setFoodKind] = useState<FoodKind>('simple')
  const [ingredients, setIngredients] = useState<FoodIngredient[]>([])
  const [ingredientFoodId, setIngredientFoodId] = useState('')
  const [ingredientQuantity, setIngredientQuantity] = useState('')

  const normalizeText = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  const categories = [
    ...new Set(
      foods
        .map((food) => food.category?.trim())
        .filter((category): category is string => Boolean(category)),
    ),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'))

  const filteredFoods = foods
    .filter((food) => {
      const term = normalizeText(search)
      const kind = food.kind ?? 'simple'

      const matchesSearch =
        normalizeText(food.name).includes(term) ||
        normalizeText(food.brand ?? '').includes(term)

      const matchesFilter =
        foodFilter === 'all' || kind === foodFilter

      const matchesCategory =
        categoryFilter === 'all' ||
        food.category?.trim() === categoryFilter

      return matchesSearch && matchesFilter && matchesCategory
    })
    .sort((a, b) => {
      switch (sortOrder) {
        case 'oldest':
          return Date.parse(a.createdAt) - Date.parse(b.createdAt)

        case 'name-asc':
          return a.name.localeCompare(b.name, 'pt-BR')

        case 'name-desc':
          return b.name.localeCompare(a.name, 'pt-BR')

        case 'category':
          return (a.category ?? 'Sem categoria').localeCompare(
            b.category ?? 'Sem categoria',
            'pt-BR',
          )

        case 'newest':
        default:
          return Date.parse(b.createdAt) - Date.parse(a.createdAt)
      }
    })

  const availableIngredientFoods = foods.filter(
    (food) => food.id !== editingFood?.id,
  )

  const selectedIngredientFood = foods.find(
    (food) => food.id === ingredientFoodId,
  )

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function openNewFoodForm() {
    setEditingFood(null)
    setForm(emptyForm)
    setFoodKind('simple')
    setIngredients([])
    setIngredientFoodId('')
    setIngredientQuantity('')
    setShowForm(true)
  }

  function openEditFoodForm(food: Food) {
    setEditingFood(food)
    setForm({
      name: food.name,
      brand: food.brand ?? '',
      category: food.category ?? '',
      referenceAmount: String(food.referenceAmount),
      referenceUnit: food.referenceUnit,
      calories: String(food.nutrients.calories),
      protein: String(food.nutrients.protein),
      carbohydrates: String(food.nutrients.carbohydrates),
      fats: String(food.nutrients.fats),
      fiber: String(food.nutrients.fiber ?? ''),
    })
    setFoodKind(food.kind ?? 'simple')
    setIngredients(food.ingredients ?? [])
    setIngredientFoodId('')
    setIngredientQuantity('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingFood(null)
    setForm(emptyForm)
    setFoodKind('simple')
    setIngredients([])
    setIngredientFoodId('')
    setIngredientQuantity('')
  }

  function handleAddIngredient() {
    if (!selectedIngredientFood) return

    const quantity = Number(ingredientQuantity)

    if (!Number.isFinite(quantity) || quantity <= 0) return

    const ingredient: FoodIngredient = {
      id: crypto.randomUUID(),
      foodId: selectedIngredientFood.id,
      foodName: selectedIngredientFood.name,
      brand: selectedIngredientFood.brand,
      referenceAmount: selectedIngredientFood.referenceAmount,
      referenceUnit: selectedIngredientFood.referenceUnit,
      nutrients: { ...selectedIngredientFood.nutrients },
      quantity,
    }

    setIngredients((current) => [...current, ingredient])
    setIngredientFoodId('')
    setIngredientQuantity('')
  }

  function handleRemoveIngredient(ingredientId: string) {
    setIngredients((current) =>
      current.filter((ingredient) => ingredient.id !== ingredientId),
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form.name.trim()) return

    const referenceAmount = foodKind === 'composite'
      ? 1
      : Number(form.referenceAmount)

    if (
      !Number.isFinite(referenceAmount) ||
      referenceAmount <= 0
    ) {
      return
    }

    if (foodKind === 'composite' && ingredients.length === 0) {
      return
    }

    const now = new Date().toISOString()

    const nutrients: FoodNutrients =
      foodKind === 'composite'
        ? calculateRecipeNutrients(ingredients)
        : {
            calories: Number(form.calories) || 0,
            protein: Number(form.protein) || 0,
            carbohydrates: Number(form.carbohydrates) || 0,
            fats: Number(form.fats) || 0,
            fiber: form.fiber === '' ? undefined : Number(form.fiber),
          }

    const food: Food = {
      id: editingFood?.id ?? crypto.randomUUID(),
      name: form.name.trim(),
      brand: form.brand.trim() || undefined,
      category: form.category.trim() || undefined,
      referenceAmount,
      referenceUnit: foodKind === 'composite' ? 'un' : form.referenceUnit,
      nutrients,
      source: editingFood?.source ?? 'manual',
      createdAt: editingFood?.createdAt ?? now,
      updatedAt: now,
      kind: foodKind,
      ingredients: foodKind === 'composite' ? ingredients : undefined,
    }

    if (editingFood) {
      updateFood(food)
    } else {
      addFood(food)
    }

    setFoods(getFoods())
    closeForm()
  }

  function handleConfirmAction() {
    if (!pendingAction) return

    const { type, food } = pendingAction

    if (type === 'delete') {
      deleteFood(food.id)
    } else {
      const existingNames = new Set(
        foods.map((item) => normalizeText(item.name)),
      )

      let duplicatedName = `${food.name} (cópia)`
      let copyNumber = 2

      while (existingNames.has(normalizeText(duplicatedName))) {
        duplicatedName = `${food.name} (cópia ${copyNumber})`
        copyNumber += 1
      }

      const now = new Date().toISOString()

      const duplicatedFood: Food = {
        ...food,
        id: crypto.randomUUID(),
        name: duplicatedName,
        nutrients: { ...food.nutrients },
        createdAt: now,
        updatedAt: now,
        ingredients: food.ingredients?.map((ingredient) => ({
          ...ingredient,
          id: crypto.randomUUID(),
          nutrients: { ...ingredient.nutrients },
        })),
      }

      addFood(duplicatedFood)
    }

    setFoods(getFoods())
    setPendingAction(null)
  }

  const recipeNutrients = calculateRecipeNutrients(ingredients)

  return (
    <div className={styles.page}>
      <section className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>NUTRIÇÃO</span>
          <h1>Biblioteca de alimentos</h1>
          <p>Cadastre e gerencie seus alimentos.</p>
        </div>
      </section>

      {showForm ? (
        <section className={styles.section}>
          <SectionHeader
            title={editingFood ? 'Editar alimento' : 'Novo alimento'}
          />

          <Card>
            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="food-kind">Tipo de cadastro</label>
                <select
                  id="food-kind"
                  value={foodKind}
                  onChange={(event) =>
                    setFoodKind(event.target.value as FoodKind)
                  }
                >
                  <option value="simple">Alimento individual</option>
                  <option value="composite">Receita / alimento composto</option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="food-name">Nome</label>
                <input
                  id="food-name"
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  placeholder={
                    foodKind === 'composite'
                      ? 'Ex.: Shake de whey'
                      : 'Ex.: Peito de frango'
                  }
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.field}>
                  <label htmlFor="food-brand">Marca</label>
                  <input
                    id="food-brand"
                    value={form.brand}
                    onChange={(event) => updateField('brand', event.target.value)}
                    placeholder="Opcional"
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="food-category">Categoria</label>
                  <input
                    id="food-category"
                    value={form.category}
                    onChange={(event) => updateField('category', event.target.value)}
                    placeholder="Ex.: Carnes"
                  />
                </div>
              </div>

              {foodKind === 'composite' ? (
                <>
                  <div className={styles.divider} />

                  <section className={styles.ingredientSection}>
                    <div className={styles.ingredientHeading}>
                      <div>
                        <h3>Ingredientes da receita</h3>
                        <p className={styles.hint}>
                          Adicione os alimentos e informe a quantidade usada
                          em cada um.
                        </p>
                      </div>

                      <span className={styles.ingredientCount}>
                        {ingredients.length}
                        {' '}
                        {ingredients.length === 1 ? 'item' : 'itens'}
                      </span>
                    </div>

                    {ingredients.length > 0 ? (
                      <div className={styles.ingredientList}>
                        {ingredients.map((ingredient) => {
                          const factor =
                            ingredient.quantity / ingredient.referenceAmount

                          const calories =
                            ingredient.nutrients.calories * factor
                          const protein =
                            ingredient.nutrients.protein * factor
                          const carbohydrates =
                            ingredient.nutrients.carbohydrates * factor
                          const fats =
                            ingredient.nutrients.fats * factor

                          return (
                            <div
                              className={styles.ingredientCard}
                              key={ingredient.id}
                            >
                              <div className={styles.ingredientCardHeader}>
                                <div className={styles.ingredientInfo}>
                                  <strong>{ingredient.foodName}</strong>
                                  {ingredient.brand && (
                                    <span>{ingredient.brand}</span>
                                  )}
                                  <small className={styles.ingredientAmount}>
                                    {ingredient.quantity} {ingredient.referenceUnit}
                                  </small>
                                </div>

                                <button
                                  type="button"
                                  className={styles.ingredientRemoveButton}
                                  onClick={() =>
                                    handleRemoveIngredient(ingredient.id)
                                  }
                                  aria-label={`Remover ${ingredient.foodName}`}
                                >
                                  Remover
                                </button>
                              </div>

                              <div className={styles.ingredientNutrients}>
                                <span>
                                  <strong>{Math.round(calories)}</strong>
                                  kcal
                                </span>
                                <span>
                                  <strong>{formatNutrient(protein)} g</strong>
                                  proteína
                                </span>
                                <span>
                                  <strong>{formatNutrient(carbohydrates)} g</strong>
                                  carboidratos
                                </span>
                                <span>
                                  <strong>{formatNutrient(fats)} g</strong>
                                  gorduras
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div className={styles.ingredientEmpty}>
                        <strong>Nenhum ingrediente adicionado</strong>
                        <p>
                          Os alimentos selecionados aparecerão aqui, com suas
                          quantidades e informações nutricionais.
                        </p>
                      </div>
                    )}

                    <div className={styles.ingredientComposer}>
                      <h3>Adicionar ingrediente</h3>

                      <div className={styles.formRow}>
                        <div className={styles.field}>
                          <label htmlFor="ingredient-food">Alimento</label>
                          <select
                            id="ingredient-food"
                            value={ingredientFoodId}
                            onChange={(event) =>
                              setIngredientFoodId(event.target.value)
                            }
                          >
                            <option value="">Selecione um alimento</option>
                            {availableIngredientFoods.map((food) => (
                              <option key={food.id} value={food.id}>
                                {food.name}
                                {food.brand ? ` — ${food.brand}` : ''}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className={styles.field}>
                          <label htmlFor="ingredient-quantity">
                            Quantidade
                            {selectedIngredientFood
                              ? ` (${selectedIngredientFood.referenceUnit})`
                              : ''}
                          </label>
                          <input
                            id="ingredient-quantity"
                            type="number"
                            min="0.01"
                            step="any"
                            value={ingredientQuantity}
                            onChange={(event) =>
                              setIngredientQuantity(event.target.value)
                            }
                            placeholder="Ex.: 30"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={handleAddIngredient}
                        disabled={
                          !selectedIngredientFood ||
                          !Number.isFinite(Number(ingredientQuantity)) ||
                          Number(ingredientQuantity) <= 0
                        }
                      >
                        + Adicionar ingrediente
                      </button>
                    </div>

                    {ingredients.length > 0 && (
                      <div className={styles.recipeSummary}>
                        <div className={styles.recipeSummaryHeading}>
                          <div>
                            <span className={styles.eyebrow}>
                              RESUMO NUTRICIONAL
                            </span>
                            <h3>Total da preparação</h3>
                          </div>
                          <strong className={styles.recipeCalories}>
                            {Math.round(recipeNutrients.calories)} kcal
                          </strong>
                        </div>

                        <div className={styles.recipeSummaryGrid}>
                          <div className={styles.recipeMacro}>
                            <strong className={styles.recipeMacroValue}>
                              {formatNutrient(recipeNutrients.protein)} g
                            </strong>
                            <span className={styles.recipeMacroLabel}>
                              Proteínas
                            </span>
                          </div>

                          <div className={styles.recipeMacro}>
                            <strong className={styles.recipeMacroValue}>
                              {formatNutrient(recipeNutrients.carbohydrates)} g
                            </strong>
                            <span className={styles.recipeMacroLabel}>
                              Carboidratos
                            </span>
                          </div>

                          <div className={styles.recipeMacro}>
                            <strong className={styles.recipeMacroValue}>
                              {formatNutrient(recipeNutrients.fats)} g
                            </strong>
                            <span className={styles.recipeMacroLabel}>
                              Gorduras
                            </span>
                          </div>

                          {recipeNutrients.fiber !== undefined && (
                            <div className={styles.recipeMacro}>
                              <strong className={styles.recipeMacroValue}>
                                {formatNutrient(recipeNutrients.fiber)} g
                              </strong>
                              <span className={styles.recipeMacroLabel}>
                                Fibras
                              </span>
                            </div>
                          )}
                        </div>

                        <p className={styles.recipeSummaryNote}>
                          Os valores representam todos os ingredientes
                          adicionados à preparação.
                        </p>
                      </div>
                    )}
                  </section>
                </>
              ) : (
                <>
                  <div className={styles.divider} />

                  <div>
                    <h3>Quantidade de referência</h3>
                    <p className={styles.hint}>
                      Informe a quantidade à qual os valores nutricionais
                      correspondem.
                    </p>
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.field}>
                      <label htmlFor="food-reference">Quantidade</label>
                      <input
                        id="food-reference"
                        type="number"
                        min="0.01"
                        step="any"
                        value={form.referenceAmount}
                        onChange={(event) =>
                          updateField('referenceAmount', event.target.value)
                        }
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="food-unit">Unidade</label>
                      <select
                        id="food-unit"
                        value={form.referenceUnit}
                        onChange={(event) =>
                          updateField(
                            'referenceUnit',
                            event.target.value as FoodUnit,
                          )
                        }
                      >
                        <option value="g">Gramas (g)</option>
                        <option value="ml">Mililitros (ml)</option>
                        <option value="un">Unidade (un)</option>
                      </select>
                    </div>
                  </div>

                  <div className={styles.divider} />

                  <div>
                    <h3>Informações nutricionais</h3>
                    <p className={styles.hint}>
                      Valores correspondentes à quantidade de referência.
                    </p>
                  </div>

                  <div className={styles.nutrientGrid}>
                    <div className={styles.field}>
                      <label htmlFor="food-calories">Calorias (kcal)</label>
                      <input
                        id="food-calories"
                        type="number"
                        min="0"
                        step="any"
                        value={form.calories}
                        onChange={(event) =>
                          updateField('calories', event.target.value)
                        }
                        placeholder="0"
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="food-protein">Proteínas (g)</label>
                      <input
                        id="food-protein"
                        type="number"
                        min="0"
                        step="any"
                        value={form.protein}
                        onChange={(event) =>
                          updateField('protein', event.target.value)
                        }
                        placeholder="0"
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="food-carbs">Carboidratos (g)</label>
                      <input
                        id="food-carbs"
                        type="number"
                        min="0"
                        step="any"
                        value={form.carbohydrates}
                        onChange={(event) =>
                          updateField('carbohydrates', event.target.value)
                        }
                        placeholder="0"
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="food-fats">Gorduras (g)</label>
                      <input
                        id="food-fats"
                        type="number"
                        min="0"
                        step="any"
                        value={form.fats}
                        onChange={(event) =>
                          updateField('fats', event.target.value)
                        }
                        placeholder="0"
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="food-fiber">Fibras (g)</label>
                      <input
                        id="food-fiber"
                        type="number"
                        min="0"
                        step="any"
                        value={form.fiber}
                        onChange={(event) =>
                          updateField('fiber', event.target.value)
                        }
                        placeholder="Opcional"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeForm}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={foodKind === 'composite' && ingredients.length === 0}
                >
                  {editingFood ? 'Salvar alterações' : 'Cadastrar alimento'}
                </button>
              </div>
            </form>
          </Card>
        </section>
      ) : (
        <section className={styles.section}>
          <div className={styles.toolbar}>
            <SectionHeader title={`Alimentos (${foods.length})`} />
            <button
              type="button"
              className={styles.primaryButton}
              onClick={openNewFoodForm}
            >
              + Adicionar
            </button>
          </div>

          <input
            className={styles.search}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar alimento ou marca..."
            aria-label="Buscar alimentos"
          />

          <div className={styles.filters} aria-label="Filtrar biblioteca">
            <button
              type="button"
              className={`${styles.filterButton} ${
                foodFilter === 'all' ? styles.activeFilter : ''
              }`}
              aria-pressed={foodFilter === 'all'}
              onClick={() => setFoodFilter('all')}
            >
              Todos
              <span>{foods.length}</span>
            </button>

            <button
              type="button"
              className={`${styles.filterButton} ${
                foodFilter === 'simple' ? styles.activeFilter : ''
              }`}
              aria-pressed={foodFilter === 'simple'}
              onClick={() => setFoodFilter('simple')}
            >
              Alimentos
              <span>
                {foods.filter((food) => (food.kind ?? 'simple') === 'simple').length}
              </span>
            </button>

            <button
              type="button"
              className={`${styles.filterButton} ${
                foodFilter === 'composite' ? styles.activeFilter : ''
              }`}
              aria-pressed={foodFilter === 'composite'}
              onClick={() => setFoodFilter('composite')}
            >
              Receitas
              <span>
                {foods.filter((food) => food.kind === 'composite').length}
              </span>
            </button>
          </div>

          <div className={styles.libraryControls}>
            <div className={styles.field}>
              <label htmlFor="category-filter">Categoria</label>
              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="all">Todas as categorias</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="food-sort">Ordenar por</label>
              <select
                id="food-sort"
                value={sortOrder}
                onChange={(event) =>
                  setSortOrder(
                    event.target.value as typeof sortOrder,
                  )
                }
              >
                <option value="newest">Mais recentes</option>
                <option value="oldest">Mais antigos</option>
                <option value="name-asc">Nome: A–Z</option>
                <option value="name-desc">Nome: Z–A</option>
                <option value="category">Categoria: A–Z</option>
              </select>
            </div>
          </div>

          <div className={styles.foodList}>
            {filteredFoods.length > 0 ? (
              filteredFoods.map((food) => (
                <Card key={food.id}>
                  <div className={styles.foodItem}>
                    <div className={styles.foodInfo}>
                      <strong>{food.name}</strong>
                      {food.brand && <span>{food.brand}</span>}
                      <small>
                        {food.kind === 'composite' ? 'Receita · ' : ''}
                        {food.referenceAmount} {food.referenceUnit} ·{' '}
                        {food.nutrients.calories.toFixed(0)} kcal
                      </small>
                    </div>

                    <div className={styles.foodActions}>
                      <button
                        type="button"
                        onClick={() => setPendingAction({ type: 'duplicate', food })}
                      >
                        Duplicar
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditFoodForm(food)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => setPendingAction({ type: 'delete', food })}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card>
                <div className={styles.emptyState}>
                  <strong>
                    {foods.length === 0 ? 'Sua biblioteca está vazia' : 'Nenhum resultado encontrado'}
                  </strong>
                  <p>
                    {foods.length === 0 ? 'Adicione seu primeiro alimento para começar.' : 'Tente alterar a busca ou selecionar outro filtro.'}
                  </p>
                </div>
              </Card>
            )}
          </div>
        </section>
      )}

       {pendingAction && (
        <div className={styles.modalBackdrop}>
          <div
            className={styles.confirmModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <span className={styles.eyebrow}>
              CONFIRMAÇÃO
            </span>

            <h2 id="confirm-title">
              {pendingAction.type === 'delete'
                ? 'Excluir item?'
                : 'Duplicar item?'}
            </h2>

            <p>
              {pendingAction.type === 'delete'
                ? `Deseja excluir "${pendingAction.food.name}" da biblioteca? Essa ação não poderá ser desfeita.`
                : `Deseja criar uma cópia de "${pendingAction.food.name}"? O original será mantido.`}
            </p>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setPendingAction(null)}
              >
                Cancelar
              </button>

              <button
                type="button"
                className={
                  pendingAction.type === 'delete'
                    ? styles.deleteButton
                    : styles.primaryButton
                }
                onClick={handleConfirmAction}
              >
                {pendingAction.type === 'delete'
                  ? 'Excluir'
                  : 'Duplicar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FoodLibraryPage