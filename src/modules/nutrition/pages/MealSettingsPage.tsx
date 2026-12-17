
import { useState } from 'react'
import { Link } from 'react-router'
import { Pencil, Plus, Trash2, X, Check, ArrowLeft } from 'lucide-react'
import type { MealTemplate } from '../data/nutritionTypes'
import {
  addMealTemplate,
  deleteMealTemplate,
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

export default function MealSettingsPage() {
  const [meals, setMeals] = useState<MealTemplate[]>(
    () => getMealTemplates(),
  )

  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [time, setTime] = useState('')
  const [showForm, setShowForm] = useState(false)

  // useEffect(() => {
  //   setMeals(getMealTemplates())
  // }, [])

  function resetForm() {
    setName('')
    setTime('')
    setEditingId(null)
    setShowForm(false)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = name.trim()
    if (!trimmedName) return

    if (editingId) {
      const updatedMeal: MealTemplate = {
        id: editingId,
        name: trimmedName,
        time: time || undefined,
      }

      updateMealTemplate(updatedMeal)
    } else {
      const newMeal: MealTemplate = {
        id: crypto.randomUUID(),
        name: trimmedName,
        time: time || undefined,
      }

      addMealTemplate(newMeal)
    }

    setMeals(getMealTemplates())
    resetForm()
  }

  function handleEdit(meal: MealTemplate) {
    setEditingId(meal.id)
    setName(meal.name)
    setTime(meal.time ?? '')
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
              onClick={() => setShowForm(true)}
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
                  <span>{meal.time || 'Sem horário definido'}</span>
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
        Alterações nos modelos são aplicadas somente aos novos dias.
        Seus registros anteriores permanecem preservados.
      </p>
    </main>
  )
}
