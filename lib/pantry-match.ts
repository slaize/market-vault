export interface PantryItem {
  name: string
  quantity: number
}

export const PANTRY_STOCK_THRESHOLD = 2

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function singularizeWord(word: string): string {
  if (word.length <= 3) return word
  if (word.endsWith('ces')) return word.slice(0, -3) + 'z'
  if (/[lnrsdz]es$/.test(word)) return word.slice(0, -2)
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1)
  return word
}

export function normalizeAndSingularize(text: string): string {
  const normalized = normalizeText(text)
  if (!normalized) return ''
  return normalized.split(' ').map(singularizeWord).join(' ')
}

export function findPantryMatch(
  shoppingItemName: string,
  pantryItems?: PantryItem[] | null
): PantryItem | null {
  if (!shoppingItemName || !Array.isArray(pantryItems) || pantryItems.length === 0) {
    return null
  }

  const target = normalizeAndSingularize(shoppingItemName)
  if (!target) return null

  let bestMatch: PantryItem | null = null

  for (const pantryItem of pantryItems) {
    if (!pantryItem || typeof pantryItem.name !== 'string' || typeof pantryItem.quantity !== 'number') {
      continue
    }

    const candidate = normalizeAndSingularize(pantryItem.name)
    if (!candidate) continue

    const isExact = target === candidate
    const targetContainsCandidate = candidate.length >= 3 && target.includes(candidate)
    const candidateContainsTarget = target.length >= 3 && candidate.includes(target)

    if (isExact || targetContainsCandidate || candidateContainsTarget) {
      if (!bestMatch || pantryItem.quantity > bestMatch.quantity) {
        bestMatch = pantryItem
      }
    }
  }

  return bestMatch
}
