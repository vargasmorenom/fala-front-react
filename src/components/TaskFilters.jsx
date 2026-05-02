import './TaskFilters.css';

const STATUSES = ['todos', 'pendiente', 'en progreso', 'completado'];

export default function TaskFilters({ search, onSearchChange, status, onStatusChange }) {
  return (
    <div className="filters">
      <div className="search-box">
        <input
          type="text"
          placeholder="Buscar por número o título..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="search-input"
        />
        {search && (
          <button className="clear-btn" onClick={() => onSearchChange('')}>Limpiar</button>
        )}
      </div>
      <div className="status-filters">
        {STATUSES.map(s => (
          <button
            key={s}
            className={`filter-btn ${status === s ? 'active' : ''} status-${s.replace(' ', '-')}`}
            onClick={() => onStatusChange(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
