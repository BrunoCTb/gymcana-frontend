import { useState, type FormEvent } from 'react'
import Card from '../../../components/ui/Card'
import SectionHeader from '../../../components/ui/SectionHeader'
import {
  addFood,
  deleteFood,
  getFoods,
  updateFood,
} from '../data/nutritionStorage'
import type { Food, FoodUnit } from '../data/nutritionTypes'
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

function FoodLibraryPage() {
  const [foods, setFoods] = useState<Food[]>(() => getFoods())
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingFood, setEditingFood] = useState<Food | null>(null)
  const [showForm, setShowForm] = useState(false)

  const filteredFoods = foods.filter((food) => {
    const term = search.toLowerCase()

    return (
      food.name.toLowerCase().includes(term) ||
      food.brand?.toLowerCase().includes(term)
    )
  })

  function updateField(
    field: keyof typeof emptyForm,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function openNewFoodForm() {
    setEditingFood(null)
    setForm(emptyForm)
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
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingFood(null)
    setForm(emptyForm)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const referenceAmount = Number(form.referenceAmount)

    if (!form.name.trim() || referenceAmount <= 0) {
      return
    }

    const now = new Date().toISOString()

    const food: Food = {
      id: editingFood?.id ?? crypto.randomUUID(),
      name: form.name.trim(),
      brand: form.brand.trim() || undefined,
      category: form.category.trim() || undefined,
      referenceAmount,
      referenceUnit: form.referenceUnit,
      nutrients: {
        calories: Number(form.calories) || 0,
        protein: Number(form.protein) || 0,
        carbohydrates: Number(form.carbohydrates) || 0,
        fats: Number(form.fats) || 0,
        fiber: form.fiber === '' ? undefined : Number(form.fiber),
      },
      source: editingFood?.source ?? 'manual',
      createdAt: editingFood?.createdAt ?? now,
      updatedAt: now,
    }

    if (editingFood) {
      updateFood(food)
    } else {
      addFood(food)
    }

    setFoods(getFoods())
    closeForm()
  }

  function handleDelete(food: Food) {
    const confirmed = window.confirm(
      `Deseja excluir "${food.name}" da biblioteca?`,
    )

    if (!confirmed) return

    deleteFood(food.id)
    setFoods(getFoods())
  }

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
                <label htmlFor="food-name">Nome do alimento</label>
                <input
                  id="food-name"
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  placeholder="Ex.: Peito de frango"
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

              <div className={styles.divider} />

              <div>
                <h3>Quantidade de referência</h3>
                <p className={styles.hint}>
                  Informe a quantidade à qual os valores nutricionais abaixo correspondem.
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
                    onChange={(event) => updateField('referenceAmount', event.target.value)}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="food-unit">Unidade</label>
                  <select
                    id="food-unit"
                    value={form.referenceUnit}
                    onChange={(event) => updateField('referenceUnit', event.target.value)}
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
                    onChange={(event) => updateField('calories', event.target.value)}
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
                    onChange={(event) => updateField('protein', event.target.value)}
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
                    onChange={(event) => updateField('carbohydrates', event.target.value)}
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
                    onChange={(event) => updateField('fats', event.target.value)}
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
                    onChange={(event) => updateField('fiber', event.target.value)}
                    placeholder="Opcional"
                  />
                </div>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeForm}
                >
                  Cancelar
                </button>

                <button type="submit" className={styles.primaryButton}>
                  {editingFood ? 'Salvar alterações' : 'Cadastrar alimento'}
                </button>
              </div>
            </form>
          </Card>
        </section>
      ) : (
        <>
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

            <div className={styles.foodList}>
              {filteredFoods.length > 0 ? (
                filteredFoods.map((food) => (
                  <Card key={food.id}>
                    <div className={styles.foodItem}>
                      <div className={styles.foodInfo}>
                        <strong>{food.name}</strong>
                        {food.brand && <span>{food.brand}</span>}
                        <small>
                          {food.referenceAmount} {food.referenceUnit} ·{' '}
                          {food.nutrients.calories} kcal
                        </small>
                      </div>

                      <div className={styles.foodActions}>
                        <button
                          type="button"
                          onClick={() => openEditFoodForm(food)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className={styles.deleteButton}
                          onClick={() => handleDelete(food)}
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
                      {search ? 'Nenhum alimento encontrado' : 'Sua biblioteca está vazia'}
                    </strong>
                    <p>
                      {search
                        ? 'Tente buscar por outro nome ou marca.'
                        : 'Adicione seu primeiro alimento para começar.'}
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default FoodLibraryPage
