'use client'

import { useState, useEffect } from 'react'
import {
  CATEGORY_ORDER,
  CATEGORY_LABELS,
  formatItemName,
  getIngredientEmoji,
  type ShoppingCategory,
} from '@/lib/shopping'
import type { MarketItem } from '@/lib/market-db'

interface EditItemModalProps {
  isOpen: boolean
  item: MarketItem | null
  customIcon?: string | null
  onClose: () => void
  onSave: (
    itemId: string,
    updates: {
      name: string
      category: ShoppingCategory
      quantity: number | null
      unit: string | null
    }
  ) => Promise<void> | void
  onSaveIcon?: (productName: string, icon: string | null) => Promise<void> | void
}

const QUICK_ICONS = [
  // Frutas y verduras
  '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍑', '🥭', '🍍',
  '🥝', '🥑', '🍅', '🥒', '🥕', '🌽', '🫑', '🥦', '🥬', '🧅', '🧄', '🥔',
  '🍆', '🍄', '🫛',
  // Lácteos, panadería y huevos
  '🥛', '🧀', '🧈', '🥚', '🍞', '🥖', '🥐', '🥯', '🧁', '🥞', '🧇', '🍮',
  // Carnes, pescados y preparados
  '🍗', '🥩', '🥓', '🌭', '🍔', '🐟', '🍤', '🐙', '🦑', '🦪', '🍣', '🥟',
  '🧆', '🍕', '🌮', '🥪', '🍜', '🍝', '🍚', '🫘', '🥣', '🍲',
  // Snacks, dulces y bebidas
  '🍫', '🍪', '🍩', '🍰', '🍨', '🧊', '🍿', '🍟', '🥜', '🍯', '🧂', '🥫',
  '☕', '🍵', '🧃', '🥤', '🍺', '🍷', '💧',
  // Hogar, higiene, mascotas y bebé
  '🧴', '🧻', '🧼', '🧽', '🧹', '🫧', '🌸', '🩹', '💊', '🔋', '🕯️', '🐶',
  '🐱', '🐾', '👶', '🍼', '🌱', '🛒',
]

export default function EditItemModal({
  isOpen,
  item,
  customIcon = null,
  onClose,
  onSave,
  onSaveIcon,
}: EditItemModalProps) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ShoppingCategory>('otros')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('')
  const [icon, setIcon] = useState('')
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [saving, setSaving] = useState(false)

  const QUICK_UNITS = ['ud', 'kg', 'g', 'l', 'lata', 'bote', 'pack']

  const handleStepQty = (delta: number) => {
    const current = parseFloat(quantity.replace(',', '.')) || 0
    const next = Math.max(0, current + delta)
    setQuantity(next === 0 ? '' : String(next))
  }

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen && item) {
      setName(item.name || '')
      setCategory((item.category as ShoppingCategory) || 'otros')
      setQuantity(item.quantity != null ? String(item.quantity) : '')
      setUnit(item.unit || '')
      setIcon(customIcon || '')
      setShowIconPicker(false)
    }
  }, [isOpen, item, customIcon])

  if (!isOpen || !item) return null

  const autoIcon = getIngredientEmoji(name || item.name, category)
  const previewIcon = icon.trim() || autoIcon

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = formatItemName(name)
    if (!cleanName) return

    setSaving(true)
    try {
      const qtyNum = quantity.trim() ? parseFloat(quantity.replace(',', '.')) : null
      await onSave(item.id, {
        name: cleanName,
        category,
        quantity: qtyNum !== null && !isNaN(qtyNum) ? qtyNum : null,
        unit: unit.trim() || null,
      })
      const nextIcon = icon.trim() || null
      if (onSaveIcon && (nextIcon !== (customIcon || null) || (nextIcon && cleanName !== item.name))) {
        await onSaveIcon(cleanName, nextIcon)
      }
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-item-title"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
          maxHeight: '90dvh',
          overflowY: 'auto',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
          color: 'var(--text-primary)',
        }}
      >
        <h2 id="edit-item-title" style={{ fontSize: '18px', lineHeight: '24px', fontWeight: 500, marginBottom: '4px' }}>
          Editar producto
        </h2>
        <p style={{ fontSize: '13px', lineHeight: '18px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Modifica el nombre, icono, categoría o cantidad
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div>
            <label
              htmlFor="edit-item-name"
              style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem' }}
            >
              Nombre e icono
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setShowIconPicker((prev) => !prev)}
                aria-label="Cambiar icono del producto"
                aria-expanded={showIconPicker}
                title="Cambiar icono (guardado permanente)"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  border: showIconPicker || icon.trim() ? '1.5px solid var(--accent-primary)' : '1px solid var(--border-default)',
                  background: icon.trim() ? 'var(--accent-glow)' : 'var(--bg-base)',
                  fontSize: '1.35rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {previewIcon.startsWith('/') ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewIcon} alt="" style={{ width: '1.25rem', height: '1.25rem', objectFit: 'contain' }} />
                ) : (
                  previewIcon
                )}
              </button>
              <input
                id="edit-item-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  flex: 1,
                  minWidth: 0,
                  boxSizing: 'border-box',
                  padding: '0.75rem 0.85rem',
                  fontSize: '0.92rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-default)',
                  background: 'var(--bg-base)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
            </div>

            {showIconPicker && (
              <div
                style={{
                  marginTop: '0.5rem',
                  padding: '0.65rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-base)',
                  border: '1px solid var(--border-default)',
                }}
              >
                <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    placeholder="Escribe o pega cualquier emoji..."
                    aria-label="Icono personalizado"
                    maxLength={8}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: '0.45rem 0.65rem',
                      fontSize: '0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-default)',
                      background: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      outline: 'none',
                    }}
                  />
                  {icon.trim() && (
                    <button
                      type="button"
                      onClick={() => setIcon('')}
                      style={{
                        padding: '0.45rem 0.65rem',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-default)',
                        background: 'transparent',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                      }}
                    >
                      Auto
                    </button>
                  )}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', maxHeight: '156px', overflowY: 'auto' }}>
                  {QUICK_ICONS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        setIcon(em)
                        setShowIconPicker(false)
                      }}
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: 'var(--radius-sm)',
                        border: icon === em ? '1.5px solid var(--accent-primary)' : '1px solid transparent',
                        background: icon === em ? 'var(--accent-glow)' : 'var(--bg-glass)',
                        fontSize: '1.1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="edit-item-category"
              style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem' }}
            >
              Categoría / Pasillo
            </label>
            <select
              id="edit-item-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ShoppingCategory)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '0.75rem 0.85rem',
                fontSize: '0.92rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                background: 'var(--bg-base)',
                color: 'var(--text-primary)',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {CATEGORY_ORDER.map((catKey) => {
                const info = CATEGORY_LABELS[catKey]
                return (
                  <option key={catKey} value={catKey}>
                    {info.emoji} {info.label}
                  </option>
                )
              })}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.65rem' }}>
            <div>
              <label
                htmlFor="edit-item-qty"
                style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem' }}
              >
                Cantidad
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <button
                  type="button"
                  onClick={() => handleStepQty(-1)}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-base)',
                    color: 'var(--text-primary)',
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                  aria-label="Restar 1"
                >
                  -
                </button>
                <input
                  id="edit-item-qty"
                  type="text"
                  inputMode="decimal"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="1"
                  style={{
                    width: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box',
                    padding: '0.65rem 0.4rem',
                    textAlign: 'center',
                    fontSize: '0.92rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-base)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleStepQty(1)}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-default)',
                    background: 'var(--bg-base)',
                    color: 'var(--text-primary)',
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                  aria-label="Sumar 1"
                >
                  +
                </button>
              </div>
            </div>
            <div>
              <label
                htmlFor="edit-item-unit"
                style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem' }}
              >
                Unidad
              </label>
              <input
                id="edit-item-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Ej. g, ml, ud"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.75rem 0.85rem',
                  fontSize: '0.92rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-default)',
                  background: 'var(--bg-base)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          {/* Quick unit chips */}
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '-0.15rem' }}>
            {QUICK_UNITS.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                style={{
                  fontSize: '0.75rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '999px',
                  border: unit.toLowerCase() === u ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                  background: unit.toLowerCase() === u ? 'var(--accent-glow)' : 'var(--bg-glass)',
                  color: unit.toLowerCase() === u ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: unit.toLowerCase() === u ? 700 : 500,
                }}
              >
                {u}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              style={{
                padding: '0.75rem 1.25rem',
                minHeight: '44px',
                fontSize: '0.9rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                background: 'transparent',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              style={{
                padding: '0.75rem 1.35rem',
                minHeight: '44px',
                fontSize: '0.9rem',
                fontWeight: 700,
                borderRadius: 'var(--radius-md)',
                border: 'none',
                background: 'var(--btn-primary-bg)',
                color: 'var(--btn-primary-text)',
                cursor: saving || !name.trim() ? 'not-allowed' : 'pointer',
                opacity: saving || !name.trim() ? 0.6 : 1,
              }}
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
