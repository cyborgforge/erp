import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpDown,
  Banknote,
  Bell,
  Bookmark,
  Box,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ClipboardList,
  CreditCard,
  Grid2X2,
  List,
  LockKeyhole,
  LogOut,
  Minus,
  MoreVertical,
  Package,
  Pill,
  Plus,
  QrCode,
  ReceiptText,
  Search,
  Settings,
  Stethoscope,
  Trash2,
  TrendingUp,
  UserRound,
  X,
} from 'lucide-react'
import './App.css'

type Product = {
  id: string
  name: string
  generic: string
  pack: string
  price: number
  mrp: number
  stock: number
  expiry: string
  bin: string
  category: string
  warning?: string
  outOfStock?: boolean
}

type CartLine = { productId: string; quantity: number }
type Bill = { id: number; lines: CartLine[]; customer: string }
type Customer = { name: string; phone: string; code: string }
type Sale = {
  id: string
  billNumber: number
  date: string
  customer: string
  paymentMethod: string
  items: { productId: string; name: string; quantity: number; unitPrice: number }[]
  total: number
  received: number
  change: number
}

const products: Product[] = [
  { id: 'DL-2604', name: 'Dolo 650', generic: 'Paracetamol 650 mg', pack: '15 tablets / strip', price: 30.4, mrp: 32, stock: 184, expiry: '04/28', bin: 'A-12', category: 'Tablets' },
  { id: 'DL-2509', name: 'Dolo 500', generic: 'Paracetamol 500 mg', pack: '15 tablets / strip', price: 17.1, mrp: 18, stock: 86, expiry: '09/27', bin: 'A-14', category: 'Tablets' },
  { id: 'AG-2611', name: 'Augmentin 625 Duo', generic: 'Amoxicillin + clavulanate', pack: '10 tablets / strip', price: 239.4, mrp: 252, stock: 88, expiry: '03/27', bin: 'B-03', category: 'Tablets', warning: 'Exp in 30d' },
  { id: 'PN-2602', name: 'Pan 40', generic: 'Pantoprazole 40 mg', pack: '15 tablets / strip', price: 156.75, mrp: 165, stock: 64, expiry: '02/28', bin: 'B-09', category: 'Tablets' },
  { id: 'AZ-2603', name: 'Azithral 500', generic: 'Azithromycin 500 mg', pack: '5 tablets / strip', price: 125.4, mrp: 132, stock: 42, expiry: '03/28', bin: 'C-02', category: 'Tablets' },
  { id: 'ML-2601', name: 'Montair LC', generic: 'Montelukast + levocet.', pack: '10 tablets / strip', price: 427.5, mrp: 450, stock: 38, expiry: '01/28', bin: 'C-08', category: 'Tablets' },
  { id: 'SH-2605', name: 'Shelcal 500', generic: 'Calcium + vitamin D3', pack: '15 tablets / strip', price: 274.55, mrp: 289, stock: 57, expiry: '05/28', bin: 'D-01', category: 'Tablets' },
  { id: 'TM-2606', name: 'Telma 40', generic: 'Telmisartan 40 mg', pack: '15 tablets / strip', price: 112.1, mrp: 118, stock: 0, expiry: '06/28', bin: 'D-04', category: 'Tablets', outOfStock: true },
  { id: 'CR-2604', name: 'Crocin Advance', generic: 'Paracetamol 500 mg', pack: '20 tablets / strip', price: 19.95, mrp: 21, stock: 73, expiry: '04/28', bin: 'A-09', category: 'Tablets' },
  { id: 'CT-2608', name: 'Cetzine', generic: 'Cetirizine 10 mg', pack: '10 tablets / strip', price: 19, mrp: 20, stock: 92, expiry: '08/28', bin: 'A-16', category: 'Tablets' },
  { id: 'BC-2607', name: 'Becosules', generic: 'B-complex + vitamin C', pack: '20 capsules / strip', price: 51.3, mrp: 54, stock: 49, expiry: '07/28', bin: 'C-03', category: 'Tablets' },
  { id: 'VG-2609', name: 'Volini Gel', generic: 'Diclofenac pain relief', pack: '30 g / tube', price: 133, mrp: 140, stock: 31, expiry: '09/28', bin: 'E-02', category: 'Ointments' },
  { id: 'CS-2604', name: 'Coughnil Syrup', generic: 'Cough relief formula', pack: '100 ml / bottle', price: 88.35, mrp: 93, stock: 26, expiry: '04/28', bin: 'S-03', category: 'Syrups' },
  { id: 'IN-2602', name: 'Insulin Regular', generic: 'Human insulin 100 IU/ml', pack: '10 ml / vial', price: 148.2, mrp: 156, stock: 12, expiry: '02/27', bin: 'F-01', category: 'Injections' },
  { id: 'DR-2605', name: 'Refresh Tears', generic: 'Carboxymethylcellulose 0.5%', pack: '10 ml / bottle', price: 104.5, mrp: 110, stock: 33, expiry: '05/28', bin: 'D-08', category: 'Drops' },
]

const initialLines: CartLine[] = [
  { productId: 'DL-2604', quantity: 2 },
  { productId: 'AG-2611', quantity: 1 },
  { productId: 'PN-2602', quantity: 1 },
  { productId: 'SH-2605', quantity: 1 },
  { productId: 'ML-2601', quantity: 1 },
]

const categories = ['All', 'Tablets', 'Syrups', 'Injections', 'Ointments', 'Drops']
const customers: Customer[] = [
  { name: 'Walk-in customer', phone: 'No customer selected', code: 'Guest' },
  { name: 'Ananya Krishnan', phone: '+91 98765 43210', code: 'CUS-1042' },
  { name: 'Ravi Kumar', phone: '+91 98430 21876', code: 'CUS-1038' },
  { name: 'Meena Subramaniam', phone: '+91 98941 76520', code: 'CUS-1021' },
  { name: 'Arjun Srinivasan', phone: '+91 97888 54120', code: 'CUS-1015' },
]
const salesStorageKey = 'fluxworks-pos-sales'
function loadSales(): Sale[] {
  try {
    if (typeof window === 'undefined') return []
    const saved = window.localStorage.getItem(salesStorageKey)
    const parsed: unknown = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed as Sale[] : []
  } catch {
    return []
  }
}
const money = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function App() {
  const [bills, setBills] = useState<Bill[]>([
    { id: 102, lines: initialLines, customer: 'Walk-in customer' },
    { id: 103, lines: [], customer: 'Walk-in customer' },
    { id: 104, lines: [], customer: 'Walk-in customer' },
  ])
  const [activeBillId, setActiveBillId] = useState(102)
  const [heldBills, setHeldBills] = useState<Bill[]>([])
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const [payment, setPayment] = useState('Cash')
  const [cashDialogOpen, setCashDialogOpen] = useState(false)
  const [receivedAmount, setReceivedAmount] = useState('')
  const [customerPickerOpen, setCustomerPickerOpen] = useState(false)
  const [customerQuery, setCustomerQuery] = useState('')
  const [message, setMessage] = useState('')
  const [sales, setSales] = useState<Sale[]>(loadSales)
  const [screen, setScreen] = useState<'billing' | 'sales' | 'sale-detail'>('billing')
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null)
  const [salesQuery, setSalesQuery] = useState('')

  const activeBill = bills.find((bill) => bill.id === activeBillId) ?? bills[0]
  const productMap = useMemo(() => new Map(products.map((product) => [product.id, product])), [])
  const visibleProducts = products.filter((product) => {
    const searchText = `${product.name} ${product.generic} ${product.id}`.toLowerCase()
    return (category === 'All' || product.category === category) && searchText.includes(query.toLowerCase())
  })
  const visibleCustomers = customers.filter((customer) => `${customer.name} ${customer.phone} ${customer.code}`.toLowerCase().includes(customerQuery.toLowerCase()))
  const visibleSales = sales.filter((sale) => `${sale.id} ${sale.billNumber} ${sale.customer} ${sale.paymentMethod}`.toLowerCase().includes(salesQuery.toLowerCase()))
  const selectedSale = sales.find((sale) => sale.id === selectedSaleId)
  const cart = activeBill.lines.flatMap((line) => {
    const product = productMap.get(line.productId)
    return product ? [{ ...line, product }] : []
  })
  const itemCount = cart.length
  const unitCount = cart.reduce((total, line) => total + line.quantity, 0)
  const total = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  const discount = cart.reduce((sum, line) => sum + (line.product.mrp - line.product.price) * line.quantity, 0)
  const subtotal = total - discount
  const tax = total - subtotal

  useEffect(() => {
    try {
      window.localStorage.setItem(salesStorageKey, JSON.stringify(sales))
    } catch {
      setMessage('Sales could not be saved to local storage')
    }
  }, [sales])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const editing = target?.matches('input, textarea, select, [contenteditable="true"]') ?? false
      if (event.ctrlKey && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        document.querySelector<HTMLButtonElement>('.new-bill-button')?.click()
        return
      }
      if (editing) return
      const shortcuts: Record<string, string> = {
        F2: '.search-box input',
        F3: '.payment-methods button:nth-child(1)',
        F4: '.payment-methods button:nth-child(2)',
        F5: '.payment-methods button:nth-child(3)',
        F6: '.hold-payment',
      }
      const selector = shortcuts[event.key]
      if (selector) {
        event.preventDefault()
        document.querySelector<HTMLElement>(selector)?.click()
        if (event.key === 'F2') document.querySelector<HTMLInputElement>(selector)?.focus()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  })

  function updateActiveBill(updater: (bill: Bill) => Bill) {
    setBills((current) => current.map((bill) => bill.id === activeBillId ? updater(bill) : bill))
  }

  function addProduct(product: Product) {
    if (product.outOfStock) return
    updateActiveBill((bill) => {
      const found = bill.lines.some((line) => line.productId === product.id)
      return { ...bill, lines: found ? bill.lines.map((line) => line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line) : [...bill.lines, { productId: product.id, quantity: 1 }] }
    })
  }

  function changeQuantity(productId: string, delta: number) {
    updateActiveBill((bill) => ({ ...bill, lines: bill.lines.map((line) => line.productId === productId ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line).filter((line) => line.quantity > 0) }))
  }

  function newBill() {
    const id = Math.max(...bills.map((bill) => bill.id), 100) + 1
    setBills((current) => [...current, { id, lines: [], customer: 'Walk-in customer' }])
    setActiveBillId(id)
    setMessage('New bill started')
  }

  function holdBill() {
    setHeldBills((current) => [...current, activeBill])
    updateActiveBill((bill) => ({ ...bill, lines: [] }))
    setMessage(`Bill #${activeBillId} held`)
  }

  function completePayment(method = payment, received = total) {
    if (cart.length === 0) {
      setMessage('Add an item before taking payment')
      return
    }
    const sale: Sale = {
      id: `S-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      billNumber: activeBillId,
      date: new Date().toISOString(),
      customer: activeBill.customer,
      paymentMethod: method,
      items: cart.map(({ product, quantity }) => ({ productId: product.id, name: product.name, quantity, unitPrice: product.price })),
      total,
      received,
      change: Math.max(0, received - total),
    }
    setSales((current) => [sale, ...current])
    setMessage(`${method} payment recorded · ${money(total)}`)
    updateActiveBill((bill) => ({ ...bill, lines: [] }))
  }

  function openCashPayment() {
    if (cart.length === 0) {
      setMessage('Add an item before taking payment')
      return
    }
    setPayment('Cash')
    setReceivedAmount(total.toFixed(2))
    setCashDialogOpen(true)
  }

  function saveCashPayment() {
    const received = Number(receivedAmount)
    if (!Number.isFinite(received) || received < total) return
    setCashDialogOpen(false)
    completePayment('Cash', received)
  }

  return (
    <main className="pos-shell">
      <aside className="side-rail" aria-label="Main navigation">
        <button className="rail-primary" aria-label="Create new bill" onClick={newBill}><Plus size={23} /></button>
        <nav className="rail-nav">
          <button className={`rail-button ${screen === 'billing' ? 'is-active' : ''}`} aria-label="Billing" onClick={() => setScreen('billing')}><ReceiptText size={19} /></button>
          <button className={`rail-button ${screen !== 'billing' ? 'is-active' : ''}`} aria-label="Sales list" onClick={() => setScreen('sales')}><ClipboardList size={18} /></button>
          <button className="rail-button" aria-label="Inventory"><ArrowUpDown size={18} /></button>
          <button className="rail-button" aria-label="Products"><Box size={18} /></button>
          <button className="rail-button" aria-label="Customers"><UserRound size={18} /></button>
          <button className="rail-button" aria-label="Reports"><TrendingUp size={18} /></button>
          <button className="rail-button" aria-label="Cash management"><BriefcaseBusiness size={18} /></button>
        </nav>
        <div className="rail-bottom">
          <button className="rail-button" aria-label="Lock screen"><LockKeyhole size={18} /></button>
          <button className="rail-button" aria-label="Sign out"><LogOut size={18} /></button>
          <button className="rail-button" aria-label="Settings"><Settings size={18} /></button>
        </div>
      </aside>

      <section className="pos-main">
        <header className="topbar">
          <div className="store-details">
            <strong>Sri Lakshmi Pharmacy</strong><span className="top-separator">·</span><span>RS Puram, Coimbatore</span>
            <span className="shift-badge"><span /> Shift 1 · Open</span>
          </div>
          <div className="topbar-actions">
            <span className="today-total">Today: <strong>₹48,620</strong></span>
            <span className="online-status"><i /> Online</span>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={17} /><i /></button>
            <button className="cashier-button"><span className="avatar">KR</span><span>Karthik R. (Cashier)</span><ChevronDown size={14} /></button>
          </div>
        </header>

        {screen === 'billing' ? <div className="billing-content">
          <section className="catalog-panel" aria-label="Product catalogue">
            <div className="bill-tabs-row">
              <div className="bill-tabs">
                <button className="new-bill-button" onClick={newBill}><Plus size={14} /> New Bill</button>
                {bills.map((bill) => <button key={bill.id} className={`bill-tab ${activeBillId === bill.id ? 'selected' : ''}`} onClick={() => setActiveBillId(bill.id)}>#{bill.id}</button>)}
                <button className="held-tab" onClick={() => {
                  if (heldBills.length) {
                    const restored = heldBills[heldBills.length - 1]
                    setHeldBills((current) => current.slice(0, -1))
                    setBills((current) => current.map((bill) => bill.id === restored.id ? restored : bill))
                    setActiveBillId(restored.id)
                    setMessage(`Bill #${restored.id} restored`)
                  } else setMessage('No held bills')
                }}>Held&nbsp; ({heldBills.length})</button>
              </div>
              <button className="previous-button" onClick={() => setActiveBillId(bills[Math.max(0, bills.findIndex((bill) => bill.id === activeBillId) - 1)].id)}><ArrowLeftRight size={14} /> Previous bill</button>
            </div>

            <label className="search-box">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, generic, composition or barcode" aria-label="Search products" />
              {query && <button className="clear-search" onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}
            </label>

            <div className="catalog-toolbar">
              <div className="category-tabs" role="tablist" aria-label="Product categories">
                {categories.map((item) => <button key={item} role="tab" aria-selected={category === item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
              </div>
              <div className="view-toggle" aria-label="Product view">
                <button className={layout === 'grid' ? 'active' : ''} aria-label="Grid view" onClick={() => setLayout('grid')}><Grid2X2 size={16} /></button>
                <button className={layout === 'list' ? 'active' : ''} aria-label="List view" onClick={() => setLayout('list')}><List size={16} /></button>
              </div>
            </div>

            <div className={`product-grid ${layout === 'list' ? 'list-view' : ''}`}>
              {visibleProducts.map((product) => {
                const quantityInBill = activeBill.lines.find((line) => line.productId === product.id)?.quantity ?? 0
                return <button key={product.id} className={`product-card ${product.outOfStock ? 'out-of-stock' : ''}`} disabled={product.outOfStock} onClick={() => addProduct(product)}>
                  <span className="product-card-top"><span className="product-icon"><Pill size={15} /></span>{quantityInBill > 0 && <span className="in-bill-badge">×{quantityInBill} in bill</span>}</span>
                  <strong className="product-name">{product.name}</strong>
                  <span className="product-generic">{product.generic}</span>
                  <span className="product-pack">{product.pack}</span>
                  <span className="product-price-row"><strong>{money(product.price)}</strong><del>{money(product.mrp)}</del><span>5% off</span></span>
                  <span className="product-stock-row"><span className={product.outOfStock ? 'stock-empty' : 'stock-ok'}>{product.outOfStock ? 'Out of stock' : `In stock · ${product.stock}`}</span>{product.warning && <em>{product.warning}</em>}<span>Exp {product.expiry} · Bin {product.bin}</span></span>
                </button>
              })}
              {visibleProducts.length === 0 && <div className="empty-products"><Package size={24} /><strong>No products found</strong><span>Try another name or category.</span></div>}
            </div>
          </section>

          <aside className="bill-panel" aria-label="Current bill">
            <div className="bill-panel-heading">
              <h1>Current bill <span>#{activeBillId}</span></h1>
              <div className="bill-panel-tools"><span>{itemCount} items · {unitCount} units</span><button className="subtle-icon" aria-label="Bill options"><MoreVertical size={17} /></button><button className="subtle-icon close-bill" aria-label="Clear bill" onClick={() => updateActiveBill((bill) => ({ ...bill, lines: [] }))}><X size={16} /></button></div>
            </div>
            <div className="customer-bar">
              <div className="customer-picker">
                <button className={`customer-picker-trigger ${customerPickerOpen ? 'is-open' : ''}`} aria-expanded={customerPickerOpen} aria-haspopup="listbox" onClick={() => { setCustomerPickerOpen((open) => !open); setCustomerQuery('') }}>
                  <UserRound size={15} />
                  <span><small>Customer</small><strong>{activeBill.customer}</strong></span>
                  <ChevronDown size={14} />
                </button>
                {customerPickerOpen && <div className="customer-dropdown">
                  <label className="customer-search"><Search size={15} /><input autoFocus value={customerQuery} onChange={(event) => setCustomerQuery(event.target.value)} placeholder="Search name or phone" aria-label="Search customers" /></label>
                  <div className="customer-options" role="listbox" aria-label="Customers">
                    {visibleCustomers.map((customer) => <button key={customer.code} role="option" aria-selected={activeBill.customer === customer.name} className="customer-option" onClick={() => { updateActiveBill((bill) => ({ ...bill, customer: customer.name })); setCustomerPickerOpen(false); setCustomerQuery('') }}>
                      <span className="customer-avatar"><UserRound size={14} /></span><span className="customer-option-details"><strong>{customer.name}</strong><small>{customer.phone}</small></span><small className="customer-code">{customer.code}</small>
                    </button>)}
                    {visibleCustomers.length === 0 && <div className="customer-empty">No customers found</div>}
                  </div>
                </div>}
              </div>
              <span className="customer-spacer" />
              <button className="mini-action"><Stethoscope size={13} /> Dr: None</button>
              <button className="mini-action">Attach Rx</button>
            </div>

            <div className="cart-list">
              {cart.length === 0 ? <div className="empty-cart"><div className="empty-cart-icon"><ReceiptText size={22} /></div><strong>This bill is empty</strong><span>Search or select a product to add it to the bill.</span></div> : cart.map(({ product, quantity }) => <div className="cart-line" key={product.id}>
                <button className="remove-line" aria-label={`Remove ${product.name}`} onClick={() => changeQuantity(product.id, -quantity)}><Trash2 size={14} /></button>
                <div className="cart-product-info"><div className="cart-product-title"><strong>{product.name}</strong><span>Strip</span></div><div className="cart-product-meta"><span>{product.id}⌄</span><span>Exp {product.expiry} · Bin {product.bin}</span></div></div>
                <div className="quantity-control"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => changeQuantity(product.id, -1)}><Minus size={12} /></button><strong>{quantity}</strong><button aria-label={`Increase ${product.name} quantity`} onClick={() => changeQuantity(product.id, 1)}><Plus size={12} /></button></div>
                <div className="cart-line-total"><strong>{money(product.price * quantity)}</strong><span>{money(product.price)} × {quantity}</span></div>
              </div>)}
            </div>

            <div className="bill-summary">
              <div><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="discount-line"><span>Discount</span><span>− {money(discount)}</span></div>
              <div><span>GST</span><span>{money(tax)}</span></div>
              <div><span>Round off</span><span>+ ₹0.00</span></div>
              <div className="summary-total"><strong>Total payable</strong><strong>{money(total)}</strong></div>
            </div>

            <div className="payment-actions">
              <div className="payment-methods">
                <button className={payment === 'Cash' ? 'selected' : ''} onClick={openCashPayment}><Banknote size={15} /> Cash</button>
                <button className={payment === 'UPI' ? 'selected' : ''} onClick={() => { setPayment('UPI'); completePayment('UPI') }}><QrCode size={15} /> UPI</button>
                <button className={payment === 'Card' ? 'selected' : ''} onClick={() => { setPayment('Card'); completePayment('Card') }}><CreditCard size={15} /> Card</button>
                <button className="split-payment" onClick={() => setMessage('Split payment selected')}><ArrowLeftRight size={15} /> Split</button>
                <button className="hold-payment" onClick={holdBill}><Bookmark size={15} /> Hold</button>
              </div>
              <div className="payment-hint"><span>F2</span> Search <b>·</b> <span>F3</span> Cash <b>·</b> <span>F4</span> UPI <b>·</b> <span>F5</span> Card <b>·</b> <span>F6</span> Hold <b>·</b> <span>Ctrl+N</span> New Bill</div>
            </div>
          </aside>
        </div> : screen === 'sales' ? <section className="sales-screen" aria-label="Sales list">
          <div className="sales-heading"><div><h1>Sales list</h1><p>Completed POS transactions saved on this device.</p></div><span className="sales-count">{sales.length} {sales.length === 1 ? 'sale' : 'sales'}</span></div>
          <label className="sales-search"><Search size={17} /><input value={salesQuery} onChange={(event) => setSalesQuery(event.target.value)} placeholder="Search sale, bill, customer or payment" aria-label="Search sales" />{salesQuery && <button className="clear-search" onClick={() => setSalesQuery('')} aria-label="Clear sales search"><X size={15} /></button>}</label>
          <div className="sales-table-wrap">
            <table className="sales-table"><thead><tr><th>Sale / bill</th><th>Date &amp; time</th><th>Customer</th><th>Items</th><th>Payment</th><th className="sales-amount">Total</th></tr></thead><tbody>
              {visibleSales.map((sale) => <tr key={sale.id} className="sales-row" role="button" tabIndex={0} onClick={() => { setSelectedSaleId(sale.id); setScreen('sale-detail') }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedSaleId(sale.id); setScreen('sale-detail') } }}><td><strong>{sale.id}</strong><small>Bill #{sale.billNumber}</small></td><td>{new Date(sale.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td><td>{sale.customer}</td><td>{sale.items.reduce((count, item) => count + item.quantity, 0)} units<small>{sale.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</small></td><td><span className="sale-payment-tag">{sale.paymentMethod}</span></td><td className="sales-amount"><strong>{money(sale.total)}</strong></td></tr>)}
              {visibleSales.length === 0 && <tr><td colSpan={6} className="sales-empty">{sales.length === 0 ? 'No completed sales yet. Completed payments will appear here.' : 'No sales match your search.'}</td></tr>}
            </tbody></table>
          </div>
        </section> : <section className="sale-detail-screen" aria-label="Sale details">
          {selectedSale ? <>
            <button className="sale-detail-back" onClick={() => setScreen('sales')}><ArrowLeft size={16} /> Back to sales</button>
            <div className="sale-detail-heading"><div><h1>Sale details</h1><p>{selectedSale.id} <span>·</span> Bill #{selectedSale.billNumber}</p></div><span className="sale-payment-tag">{selectedSale.paymentMethod}</span></div>
            <div className="sale-detail-cards">
              <article className="sale-info-card"><span>Customer</span><strong>{selectedSale.customer}</strong></article>
              <article className="sale-info-card"><span>Date &amp; time</span><strong>{new Date(selectedSale.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</strong></article>
              <article className="sale-info-card"><span>Payment method</span><strong>{selectedSale.paymentMethod}</strong></article>
            </div>
            <section className="sale-detail-items">
              <h2>Items purchased</h2>
              <div className="sale-detail-table-wrap"><table className="sales-table sale-items-table"><thead><tr><th>Item</th><th>Product ID</th><th>Unit price</th><th>Quantity</th><th className="sales-amount">Amount</th></tr></thead><tbody>
                {selectedSale.items.map((item) => <tr key={item.productId}><td><strong>{item.name}</strong></td><td>{item.productId}</td><td>{money(item.unitPrice)}</td><td>{item.quantity}</td><td className="sales-amount"><strong>{money(item.unitPrice * item.quantity)}</strong></td></tr>)}
              </tbody></table></div>
            </section>
            <section className="sale-payment-summary"><h2>Payment summary</h2><div><span>Bill total</span><strong>{money(selectedSale.total)}</strong></div><div><span>Received</span><strong>{money(selectedSale.received)}</strong></div><div><span>Change returned</span><strong>{money(selectedSale.change)}</strong></div></section>
          </> : <div className="sale-detail-missing"><p>This sale is no longer available.</p><button onClick={() => setScreen('sales')}>Back to sales</button></div>}
        </section>}
      </section>
      {cashDialogOpen && <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCashDialogOpen(false) }}>
        <section className="cash-dialog" role="dialog" aria-modal="true" aria-labelledby="cash-dialog-title">
          <div className="cash-dialog-heading"><div><span className="cash-dialog-icon"><Banknote size={18} /></span><div><h2 id="cash-dialog-title">Cash payment</h2><p>Enter the amount received from the customer.</p></div></div><button className="subtle-icon" aria-label="Close payment dialog" onClick={() => setCashDialogOpen(false)}><X size={17} /></button></div>
          <div className="cash-amount-row"><span>Current bill amount</span><strong>{money(total)}</strong></div>
          <label className="received-field"><span>Received amount</span><div><span>₹</span><input autoFocus type="number" min="0" step="0.01" value={receivedAmount} onChange={(event) => setReceivedAmount(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') saveCashPayment() }} aria-label="Received amount" /></div></label>
          <div className={`cash-balance ${Number(receivedAmount) < total ? 'is-due' : ''}`}><span>{Number(receivedAmount) < total ? 'Amount due' : 'Balance to return'}</span><strong>{money(Math.abs((Number(receivedAmount) || 0) - total))}</strong></div>
          <div className="cash-dialog-actions"><button className="cash-cancel" onClick={() => setCashDialogOpen(false)}>Cancel</button><button className="cash-save" disabled={!Number.isFinite(Number(receivedAmount)) || Number(receivedAmount) < total} onClick={saveCashPayment}>Save payment</button></div>
        </section>
      </div>}
      {message && <div className="toast" role="status"><Check size={16} /> {message}<button onClick={() => setMessage('')} aria-label="Dismiss notification"><X size={14} /></button></div>}
    </main>
  )
}

export default App
