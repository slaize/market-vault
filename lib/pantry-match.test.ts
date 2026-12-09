import { describe, it, expect } from 'vitest'
import { findPantryMatch, PANTRY_STOCK_THRESHOLD, type PantryItem } from './pantry-match'

describe('findPantryMatch', () => {
  it('returns null when pantryItems is empty, undefined, or null', () => {
    expect(findPantryMatch('Leche', [])).toBeNull()
    expect(findPantryMatch('Leche', undefined)).toBeNull()
    expect(findPantryMatch('Leche', null)).toBeNull()
    expect(findPantryMatch('', [{ name: 'Leche', quantity: 3 }])).toBeNull()
  })

  it('matches case-insensitively and ignores accents/tildes and punctuation', () => {
    const pantry: PantryItem[] = [
      { name: 'Plátano de Canarias', quantity: 4 },
      { name: 'Azúcar', quantity: 2 },
      { name: 'Café (molido)', quantity: 3 },
    ]

    expect(findPantryMatch('platano de canarias', pantry)).toEqual({
      name: 'Plátano de Canarias',
      quantity: 4,
    })
    expect(findPantryMatch('azucar', pantry)).toEqual({
      name: 'Azúcar',
      quantity: 2,
    })
    expect(findPantryMatch('Cafe molido', pantry)).toEqual({
      name: 'Café (molido)',
      quantity: 3,
    })
  })

  it('singularizes Spanish plurals (-ces -> -z, -es after l/n/r/s/d/z, -s except -ss)', () => {
    const pantry: PantryItem[] = [
      { name: 'Nuez', quantity: 3 },
      { name: 'Limón', quantity: 5 },
      { name: 'Pan', quantity: 2 },
      { name: 'Coliflor', quantity: 2 },
      { name: 'Tomate', quantity: 4 },
      { name: 'Arroz', quantity: 3 },
      { name: 'Brass', quantity: 2 },
    ]

    expect(findPantryMatch('Nueces', pantry)?.name).toBe('Nuez')
    expect(findPantryMatch('Limones', pantry)?.name).toBe('Limón')
    expect(findPantryMatch('Panes', pantry)?.name).toBe('Pan')
    expect(findPantryMatch('Coliflores', pantry)?.name).toBe('Coliflor')
    expect(findPantryMatch('Tomates', pantry)?.name).toBe('Tomate')
    expect(findPantryMatch('Arroces', pantry)?.name).toBe('Arroz')
    // -ss must not be stripped to -s (otherwise 'brass' -> 'bras' would wrongly match 'Brasa')
    expect(findPantryMatch('Brass', pantry)?.name).toBe('Brass')
    expect(findPantryMatch('Brasa', pantry)).toBeNull()
  })

  it('matches when one normalized term contains the other with minimum length of 3', () => {
    const pantry: PantryItem[] = [
      { name: 'Leche', quantity: 3 },
      { name: 'Aceite de oliva virgen extra', quantity: 2 },
      { name: 'Té', quantity: 4 },
    ]

    expect(findPantryMatch('Leche entera', pantry)).toEqual({ name: 'Leche', quantity: 3 })
    expect(findPantryMatch('Aceite de oliva', pantry)).toEqual({
      name: 'Aceite de oliva virgen extra',
      quantity: 2,
    })
    // 'te' has length 2 (< 3), so it should NOT match 'tomate' by containment
    expect(findPantryMatch('Tomate', pantry)).toBeNull()
    // Exact match still works even for short words like 'Té'
    expect(findPantryMatch('Te', pantry)).toEqual({ name: 'Té', quantity: 4 })
  })

  it('picks the pantry item with the highest quantity when multiple items match', () => {
    const pantry: PantryItem[] = [
      { name: 'Leche desnatada', quantity: 1 },
      { name: 'Leche entera', quantity: 6 },
      { name: 'Leche semidesnatada', quantity: 3 },
    ]

    const match = findPantryMatch('Leche', pantry)
    expect(match).toEqual({ name: 'Leche entera', quantity: 6 })
  })

  it('distinguishes below-threshold (< 2) from highlighted (>= 2) quantities', () => {
    const pantry: PantryItem[] = [
      { name: 'Huevos', quantity: 1 },
      { name: 'Patatas', quantity: 2 },
      { name: 'Pasta', quantity: 5 },
    ]

    const low = findPantryMatch('Huevos', pantry)
    expect(low?.quantity).toBe(1)
    expect((low?.quantity ?? 0) >= PANTRY_STOCK_THRESHOLD).toBe(false)

    const exact = findPantryMatch('Patatas', pantry)
    expect(exact?.quantity).toBe(2)
    expect((exact?.quantity ?? 0) >= PANTRY_STOCK_THRESHOLD).toBe(true)

    const high = findPantryMatch('Pasta', pantry)
    expect(high?.quantity).toBe(5)
    expect((high?.quantity ?? 0) >= PANTRY_STOCK_THRESHOLD).toBe(true)
  })
})
