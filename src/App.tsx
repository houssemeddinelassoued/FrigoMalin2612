import { useEffect, useState, type FormEvent } from 'react';
import { seedIfEmpty } from './data/seed';
import {
  addStockItem,
  listStockItems,
  removeStockItem,
  updateStockItemStatus,
} from './data/stock';
import { getExpiryState, sortByExpiry } from './domain/peremption';
import type { StockItem, StockLocation, StockStatus, StockUnit } from './domain/types';
import './App.css';

function toTodayIso(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function labelForState(state: ReturnType<typeof getExpiryState>): string {
  if (state === 'perime') return 'À jeter';
  if (state === 'aujourd-hui') return 'Aujourd’hui';
  if (state === 'bientot') return 'Bientôt';
  if (state === 'ddm-depassee') return 'DDM dépassée · consommable';
  return 'OK';
}

function StockCard({
  item,
  today,
  onConsume,
  onThrow,
  onRemove,
}: {
  item: StockItem;
  today: string;
  onConsume: (id: string) => void;
  onThrow: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const state = getExpiryState(item, today);
  return (
    <article className={`stock-card state-${state}`}>
      <div className="stock-card-main">
        <div>
          <h3>{item.name}</h3>
          <p>{item.quantity} {item.unit} · {item.location}</p>
        </div>
        <span className="expiry-label">{labelForState(state)}</span>
      </div>
      <div className="stock-card-date">
        <span>{item.dateKind}</span>
        <time dateTime={item.expiresOn}>{item.expiresOn}</time>
      </div>
      <div className="stock-actions">
        <button type="button" onClick={() => onConsume(item.id)}>Consommé</button>
        {item.dateKind === 'DLC' && (
          <button type="button" onClick={() => onThrow(item.id)}>À jeter</button>
        )}
        <button
          type="button"
          className="remove-button"
          aria-label={`Supprimer ${item.name}`}
          onClick={() => onRemove(item.id)}
        >
          Supprimer
        </button>
      </div>
    </article>
  );
}

function InventoryScreen({
  items,
  today,
  onConsume,
  onThrow,
  onRemove,
}: {
  items: StockItem[];
  today: string;
  onConsume: (id: string) => void;
  onThrow: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const stock = items.filter((item) => item.status === 'en-stock');
  const ordered = sortByExpiry(stock, today);

  return (
    <main className="app-main">
      <header className="app-header">
        <div>
          <p className="eyebrow">FrigoMalin</p>
          <h1>Mon inventaire</h1>
        </div>
        <button
          type="button"
          className="primary-link"
          onClick={() => { window.location.hash = '#/ajouter'; }}
        >
          Ajouter un produit
        </button>
      </header>

      <section aria-labelledby="priority-heading" className="inventory-section">
        <div className="section-heading">
          <h2 id="priority-heading">À consommer en priorité</h2>
          <span className="count-badge" role="status">
            {ordered.filter((item) => ['perime', 'aujourd-hui', 'bientot'].includes(getExpiryState(item, today))).length}
          </span>
        </div>
        {ordered.filter((item) => getExpiryState(item, today) !== 'ok').length === 0 ? (
          <p className="empty-state">Aucun produit urgent.</p>
        ) : (
          <div className="stock-list">
            {ordered
              .filter((item) => getExpiryState(item, today) !== 'ok')
              .map((item) => (
                <StockCard
                  key={item.id}
                  item={item}
                  today={today}
                  onConsume={onConsume}
                  onThrow={onThrow}
                  onRemove={onRemove}
                />
              ))}
          </div>
        )}
      </section>

      <section aria-labelledby="all-heading" className="inventory-section">
        <h2 id="all-heading">Tous les produits</h2>
        {ordered.length === 0 ? (
          <p className="empty-state">Votre inventaire est vide.</p>
        ) : (
          <div className="stock-list">
            {ordered.map((item) => (
              <StockCard
                key={item.id}
                item={item}
                today={today}
                onConsume={onConsume}
                onThrow={onThrow}
                onRemove={onRemove}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function AddScreen({
  today,
  onAdded,
}: {
  today: string;
  onAdded: (item: StockItem) => void;
}) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState<StockUnit>('pièce');
  const [location, setLocation] = useState<StockLocation>('frigo');
  const [dateKind, setDateKind] = useState<'DLC' | 'DDM'>('DLC');
  const [expiresOn, setExpiresOn] = useState(today);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Indiquez le nom du produit.');
      return;
    }

    const item: StockItem = {
      id: crypto.randomUUID(),
      name: name.trim(),
      quantity,
      unit,
      expiresOn,
      dateKind,
      location,
      status: 'en-stock',
    };
    await addStockItem(item);
    onAdded(item);
  }

  return (
    <main className="app-main">
      <header className="app-header compact">
        <a className="back-link" href="#/" aria-label="Retour à l’inventaire">←</a>
        <div>
          <p className="eyebrow">Produit</p>
          <h1>Ajouter au frigo</h1>
        </div>
      </header>

      <form className="add-form" onSubmit={submit}>
        <label>
          Nom du produit
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex. Yaourts nature"
          />
        </label>

        <div className="form-grid">
          <label>
            Quantité
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
            />
          </label>
          <label>
            Unité
            <select value={unit} onChange={(event) => setUnit(event.target.value as StockUnit)}>
              <option value="pièce">Pièce</option>
              <option value="g">g</option>
              <option value="kg">kg</option>
              <option value="ml">ml</option>
              <option value="L">L</option>
            </select>
          </label>
        </div>

        <label>
          Emplacement
          <select
            value={location}
            onChange={(event) => setLocation(event.target.value as StockLocation)}
          >
            <option value="frigo">Frigo</option>
            <option value="congélateur">Congélateur</option>
            <option value="placard">Placard</option>
          </select>
        </label>

        <fieldset>
          <legend>Type de date</legend>
          <label className="radio-label">
            <input
              type="radio"
              name="date-kind"
              value="DLC"
              checked={dateKind === 'DLC'}
              onChange={() => setDateKind('DLC')}
            />
            DLC
          </label>
          <label className="radio-label">
            <input
              type="radio"
              name="date-kind"
              value="DDM"
              checked={dateKind === 'DDM'}
              onChange={() => setDateKind('DDM')}
            />
            DDM
          </label>
        </fieldset>

        <label>
          Date de péremption
          <input
            type="date"
            value={expiresOn}
            onChange={(event) => setExpiresOn(event.target.value)}
          />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="submit-button" type="submit">Ajouter au frigo</button>
      </form>
    </main>
  );
}

function App() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [route, setRoute] = useState(window.location.hash);
  const today = toTodayIso();

  useEffect(() => {
    const handleHashChange = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    void seedIfEmpty().then(() => listStockItems()).then((stock) => {
      if (active) setItems(stock);
    });
    return () => {
      active = false;
    };
  }, []);

  async function onRemove(id: string) {
    await removeStockItem(id);
    setItems((current) => current.filter((item) => item.id !== id));
  }

  async function onStatus(id: string, status: StockStatus) {
    await updateStockItemStatus(id, status);
    setItems((current) => current.map((item) => item.id === id ? { ...item, status } : item));
  }

  function onAdded(item: StockItem) {
    setItems((current) => [...current, item]);
    window.location.hash = '#/';
  }

  if (route === '#/ajouter') {
    return <AddScreen today={today} onAdded={onAdded} />;
  }

  return (
    <InventoryScreen
      items={items}
      today={today}
      onConsume={(id) => void onStatus(id, 'consommé')}
      onThrow={(id) => void onStatus(id, 'jeté')}
      onRemove={(id) => void onRemove(id)}
    />
  );
}

export default App;
