import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import MarketActiveList from './MarketActiveList'
import * as marketDb from '@/lib/market-db'

vi.mock('@/lib/market-db')

describe('MarketActiveList Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(marketDb.getMarketSettings).mockResolvedValue({
      active_list_id: 'list-1',
      sync_mode: 'local_only',
      paired_code: null,
      last_synced_at: null,
    })
    vi.mocked(marketDb.getLocalLists).mockResolvedValue([
      {
        id: 'list-1',
        name: 'Compra Semanal',
        week_start: null,
        is_archived: false,
        remote_list_id: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.getLocalItems).mockResolvedValue([
      {
        id: 'item-1',
        list_id: 'list-1',
        name: 'Manzanas Golden',
        quantity: 1,
        unit: 'kg',
        category: 'frutas-verduras',
        is_checked: false,
        sort_order: 1,
        updated_at: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.getFrequentProducts).mockResolvedValue([])
    vi.mocked(marketDb.getProductSuggestions).mockResolvedValue([])
  })

  it('renders active list title and items', async () => {
    render(<MarketActiveList />)
    await waitFor(() => {
      expect(screen.getByText('Compra Semanal')).toBeInTheDocument()
      expect(screen.getByText('Manzanas Golden')).toBeInTheDocument()
      expect(screen.getByText(/1 producto pendiente/i)).toBeInTheDocument()
    })
  })

  it('adds a new product via quick input', async () => {
    vi.mocked(marketDb.saveLocalItem).mockResolvedValue({
      id: 'item-2',
      list_id: 'list-1',
      name: 'Leche Desnatada',
      quantity: null,
      unit: null,
      category: 'lacteos',
      is_checked: false,
      sort_order: 2,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => screen.getByPlaceholderText(/Añadir producto/i))

    const input = screen.getByPlaceholderText(/Añadir producto/i)
    fireEvent.change(input, { target: { value: 'Leche Desnatada' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() => {
      expect(marketDb.saveLocalItem).toHaveBeenCalledWith(
        expect.objectContaining({ list_id: 'list-1', name: 'Leche Desnatada' })
      )
    })
  })

  it('toggles item checked status when clicking anywhere on the row', async () => {
    vi.mocked(marketDb.toggleLocalItem).mockResolvedValue({
      id: 'item-1',
      list_id: 'list-1',
      name: 'Manzanas Golden',
      quantity: 1,
      unit: 'kg',
      category: 'frutas-verduras',
      is_checked: true,
      sort_order: 1,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => screen.getByText('Manzanas Golden'))

    const row = screen.getByText('Manzanas Golden').closest('[data-testid="market-item-row"]')!
    fireEvent.click(row)

    await waitFor(() => {
      expect(marketDb.toggleLocalItem).toHaveBeenCalledWith('item-1', true)
    })
  })

  it('renders frequent product chips and adds a product on chip click', async () => {
    vi.mocked(marketDb.getFrequentProducts).mockResolvedValue([
      {
        name: 'Huevos camperos',
        name_normalized: 'huevos camperos',
        category: 'lacteos',
        default_unit: 'docena',
        count: 5,
        last_used: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.saveLocalItem).mockResolvedValue({
      id: 'item-h',
      list_id: 'list-1',
      name: 'Huevos camperos',
      quantity: 1,
      unit: 'docena',
      category: 'lacteos',
      is_checked: false,
      sort_order: 2,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => screen.getByText('Huevos camperos'))

    const chip = screen.getByText('Huevos camperos')
    fireEvent.click(chip)

    await waitFor(() => {
      expect(marketDb.saveLocalItem).toHaveBeenCalledWith(
        expect.objectContaining({
          list_id: 'list-1',
          name: 'Huevos camperos',
          quantity: null,
          unit: null,
        })
      )
    })
  })

  it('shows autocomplete suggestions dropdown when typing and adds product directly on row click', async () => {
    vi.mocked(marketDb.getProductSuggestions).mockResolvedValue([
      {
        name: 'Leche entera',
        name_normalized: 'leche entera',
        category: 'lacteos',
        default_unit: 'l',
        count: 4,
        last_used: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.saveLocalItem).mockResolvedValue({
      id: 'item-sug-1',
      list_id: 'list-1',
      name: 'Leche entera',
      quantity: null,
      unit: null,
      category: 'lacteos',
      is_checked: false,
      sort_order: 2,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => screen.getByPlaceholderText(/Añadir producto/i))

    const input = screen.getByPlaceholderText(/Añadir producto/i)
    fireEvent.change(input, { target: { value: 'Lec' } })

    await waitFor(() => {
      expect(screen.getByTestId('product-suggestions-dropdown')).toBeInTheDocument()
      expect(screen.getByText('Leche entera')).toBeInTheDocument()
    })

    const suggestionItem = screen.getByText('Leche entera')
    fireEvent.click(suggestionItem)

    await waitFor(() => {
      expect(marketDb.saveLocalItem).toHaveBeenCalledWith(
        expect.objectContaining({
          list_id: 'list-1',
          name: 'Leche entera',
          quantity: null,
          unit: null,
        })
      )
      expect(input).toHaveValue('')
    })
  })

  it('renders custom icon image when ingredient emoji is an image path (e.g. /icons/oil.png)', async () => {
    vi.mocked(marketDb.getProductSuggestions).mockResolvedValue([
      {
        name: 'Aceite de oliva virgen extra',
        name_normalized: 'aceite de oliva virgen extra',
        category: 'despensa',
        default_unit: 'l',
        count: 8,
        last_used: new Date().toISOString(),
      },
    ])

    render(<MarketActiveList />)
    await waitFor(() => screen.getByPlaceholderText(/Añadir producto/i))

    const input = screen.getByPlaceholderText(/Añadir producto/i)
    fireEvent.change(input, { target: { value: 'Ace' } })

    await waitFor(() => {
      expect(screen.getByTestId('product-suggestions-dropdown')).toBeInTheDocument()
      expect(screen.getByText('Aceite de oliva virgen extra')).toBeInTheDocument()
    })

    // Must NOT render raw text "/icons/oil.png"
    expect(screen.queryByText('/icons/oil.png')).not.toBeInTheDocument()
    // Must render an img element with src="/icons/oil.png"
    const img = document.querySelector('img[src="/icons/oil.png"]')
    expect(img).toBeInTheDocument()
  })

  it('reuses and unchecks an existing checked item instead of creating a duplicate', async () => {
    vi.mocked(marketDb.getLocalItems).mockResolvedValue([
      {
        id: 'item-checked-1',
        list_id: 'list-1',
        name: 'Leche entera',
        quantity: 2,
        unit: 'l',
        category: 'lacteos',
        is_checked: true,
        sort_order: 1,
        updated_at: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.saveLocalItem).mockResolvedValue({
      id: 'item-checked-1',
      list_id: 'list-1',
      name: 'Leche entera',
      quantity: 2,
      unit: 'l',
      category: 'lacteos',
      is_checked: false,
      sort_order: 2,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => screen.getByPlaceholderText(/Añadir producto/i))

    const input = screen.getByPlaceholderText(/Añadir producto/i)
    fireEvent.change(input, { target: { value: 'leche entera' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() => {
      expect(marketDb.saveLocalItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'item-checked-1',
          list_id: 'list-1',
          is_checked: false,
        })
      )
    })
  })

  it('merges quantity when adding an item that is already pending with compatible unit', async () => {
    vi.mocked(marketDb.saveLocalItem).mockResolvedValue({
      id: 'item-1',
      list_id: 'list-1',
      name: 'Manzanas Golden',
      quantity: 2.5,
      unit: 'kg',
      category: 'frutas-verduras',
      is_checked: false,
      sort_order: 1,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => screen.getByText('Manzanas Golden'))

    const input = screen.getByPlaceholderText(/Añadir producto/i)
    fireEvent.change(input, { target: { value: '1.5kg manzanas golden' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() => {
      expect(marketDb.saveLocalItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'item-1',
          list_id: 'list-1',
          quantity: 2.5,
          unit: 'kg',
          is_checked: false,
        })
      )
    })
  })

  it('deletes multiple items rapidly without regenerating any of them', async () => {
    vi.mocked(marketDb.getLocalItems).mockResolvedValue([
      {
        id: 'item-a',
        list_id: 'list-1',
        name: 'Tomates',
        quantity: 1,
        unit: 'kg',
        category: 'frutas-verduras',
        is_checked: false,
        sort_order: 1,
        updated_at: new Date().toISOString(),
      },
      {
        id: 'item-b',
        list_id: 'list-1',
        name: 'Cebollas',
        quantity: 2,
        unit: null,
        category: 'frutas-verduras',
        is_checked: false,
        sort_order: 2,
        updated_at: new Date().toISOString(),
      },
      {
        id: 'item-c',
        list_id: 'list-1',
        name: 'Ajos',
        quantity: 1,
        unit: null,
        category: 'frutas-verduras',
        is_checked: false,
        sort_order: 3,
        updated_at: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.deleteLocalItem).mockResolvedValue(undefined)

    render(<MarketActiveList />)
    await waitFor(() => {
      expect(screen.getByText('Tomates')).toBeInTheDocument()
      expect(screen.getByText('Cebollas')).toBeInTheDocument()
      expect(screen.getByText('Ajos')).toBeInTheDocument()
    })

    // Rapidly delete all 3 items back-to-back
    fireEvent.click(screen.getByRole('button', { name: /Eliminar Tomates/i }))
    fireEvent.click(screen.getByRole('button', { name: /Eliminar Cebollas/i }))
    fireEvent.click(screen.getByRole('button', { name: /Eliminar Ajos/i }))

    await waitFor(() => {
      expect(screen.queryByText('Tomates')).not.toBeInTheDocument()
      expect(screen.queryByText('Cebollas')).not.toBeInTheDocument()
      expect(screen.queryByText('Ajos')).not.toBeInTheDocument()
      expect(marketDb.deleteLocalItem).toHaveBeenCalledWith('item-a')
      expect(marketDb.deleteLocalItem).toHaveBeenCalledWith('item-b')
      expect(marketDb.deleteLocalItem).toHaveBeenCalledWith('item-c')
    })
  })

  it('highlights pending items with pantry stock >= 2, ignores < 2, and removes highlight when checked', async () => {
    vi.mocked(marketDb.getMarketSettings).mockResolvedValue({
      active_list_id: 'list-1',
      sync_mode: 'local_only',
      paired_code: null,
      last_synced_at: null,
      pantry_items: [
        { name: 'Manzana', quantity: 3 },
        { name: 'Leche', quantity: 1 },
      ],
    })
    vi.mocked(marketDb.getLocalItems).mockResolvedValue([
      {
        id: 'item-1',
        list_id: 'list-1',
        name: 'Manzanas Golden',
        quantity: null,
        unit: null,
        category: 'frutas-verduras',
        is_checked: false,
        sort_order: 1,
        updated_at: new Date().toISOString(),
      },
      {
        id: 'item-2',
        list_id: 'list-1',
        name: 'Leche entera',
        quantity: null,
        unit: null,
        category: 'lacteos',
        is_checked: false,
        sort_order: 2,
        updated_at: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.toggleLocalItem).mockResolvedValue({
      id: 'item-1',
      list_id: 'list-1',
      name: 'Manzanas Golden',
      quantity: null,
      unit: null,
      category: 'frutas-verduras',
      is_checked: true,
      sort_order: 1,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => {
      expect(screen.getByText('Manzanas Golden')).toBeInTheDocument()
      expect(screen.getByText('Leche entera')).toBeInTheDocument()
    })

    const applesRow = screen.getByText('Manzanas Golden').closest('[data-testid="market-item-row"]')!
    const milkRow = screen.getByText('Leche entera').closest('[data-testid="market-item-row"]')!

    // Apples match pantry >= 2 -> amber highlight + badge
    expect(applesRow).toHaveAttribute('data-pantry-highlighted', 'true')
    expect(screen.getByText('En despensa: 3')).toBeInTheDocument()

    // Milk matches pantry with quantity 1 (< 2) -> no highlight, no badge
    expect(milkRow).not.toHaveAttribute('data-pantry-highlighted')
    expect(screen.queryByText('En despensa: 1')).not.toBeInTheDocument()

    // Checking Apples removes the highlight & badge (moves to normal checked style)
    fireEvent.click(applesRow)
    await waitFor(() => {
      expect(screen.queryByText('En despensa: 3')).not.toBeInTheDocument()
    })
  })

  it('reuses existing singular/plural item instead of creating a duplicate (e.g. Tomate vs Tomates)', async () => {
    vi.mocked(marketDb.getLocalItems).mockResolvedValue([
      {
        id: 'item-tomate',
        list_id: 'list-1',
        name: 'Tomate',
        quantity: null,
        unit: null,
        category: 'frutas-verduras',
        is_checked: true,
        sort_order: 1,
        updated_at: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.saveLocalItem).mockResolvedValue({
      id: 'item-tomate',
      list_id: 'list-1',
      name: 'Tomate',
      quantity: null,
      unit: null,
      category: 'frutas-verduras',
      is_checked: false,
      sort_order: 2,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => screen.getByPlaceholderText(/Añadir producto/i))

    const input = screen.getByPlaceholderText(/Añadir producto/i)
    fireEvent.change(input, { target: { value: 'Tomates' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() => {
      expect(marketDb.saveLocalItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'item-tomate',
          list_id: 'list-1',
          is_checked: false,
        })
      )
    })
  })

  it('opens confirmation modal before clearing checked items', async () => {
    vi.mocked(marketDb.getLocalItems).mockResolvedValue([
      {
        id: 'item-done',
        list_id: 'list-1',
        name: 'Pan',
        quantity: null,
        unit: null,
        category: 'panaderia',
        is_checked: true,
        sort_order: 1,
        updated_at: new Date().toISOString(),
      },
    ])
    vi.mocked(marketDb.clearCheckedLocalItems).mockResolvedValue(undefined)

    render(<MarketActiveList />)
    await waitFor(() => screen.getByRole('button', { name: /Limpiar comprados/i }))

    fireEvent.click(screen.getByRole('button', { name: /Limpiar comprados/i }))
    expect(marketDb.clearCheckedLocalItems).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/¿Limpiar comprados\?/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^Limpiar$/i }))
    await waitFor(() => {
      expect(marketDb.clearCheckedLocalItems).toHaveBeenCalledWith('list-1')
    })
  })

  it('toggles item checked status with keyboard Enter and Space on the row', async () => {
    vi.mocked(marketDb.toggleLocalItem).mockResolvedValue({
      id: 'item-1',
      list_id: 'list-1',
      name: 'Manzanas Golden',
      quantity: 1,
      unit: 'kg',
      category: 'frutas-verduras',
      is_checked: true,
      sort_order: 1,
      updated_at: new Date().toISOString(),
    })

    render(<MarketActiveList />)
    await waitFor(() => screen.getByText('Manzanas Golden'))

    const row = screen.getByText('Manzanas Golden').closest('[data-testid="market-item-row"]')!
    fireEvent.keyDown(row, { key: 'Enter' })

    await waitFor(() => {
      expect(marketDb.toggleLocalItem).toHaveBeenCalledWith('item-1', true)
    })

    // Expand "Comprados" section and press Space on the checked row
    fireEvent.click(screen.getByRole('button', { name: /^Comprados/i }))
    const checkedRow = await waitFor(() =>
      screen.getByText('Manzanas Golden').closest('[role="button"]')!
    )
    fireEvent.keyDown(checkedRow, { key: ' ' })
    await waitFor(() => {
      expect(marketDb.toggleLocalItem).toHaveBeenCalledWith('item-1', false)
    })
  })

  it('dismisses suggestions dropdown on Escape and clears input via inline clear button', async () => {
    vi.mocked(marketDb.getProductSuggestions).mockResolvedValue([
      {
        name: 'Leche entera',
        name_normalized: 'leche entera',
        category: 'lacteos',
        default_unit: 'l',
        count: 4,
        last_used: new Date().toISOString(),
      },
    ])

    render(<MarketActiveList />)
    await waitFor(() => screen.getByPlaceholderText(/Añadir producto/i))

    const input = screen.getByPlaceholderText(/Añadir producto/i)
    fireEvent.change(input, { target: { value: 'Lec' } })

    await waitFor(() => {
      expect(screen.getByTestId('product-suggestions-dropdown')).toBeInTheDocument()
    })

    fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.queryByTestId('product-suggestions-dropdown')).not.toBeInTheDocument()

    const clearBtn = screen.getByRole('button', { name: /Limpiar búsqueda/i })
    fireEvent.click(clearBtn)
    expect(input).toHaveValue('')
  })
})
