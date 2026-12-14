function Actions({ onEdit, onDelete }) {
  return (
    <td className="actions">
      <button className="btn-edit" title="Modifier" aria-label="Modifier" onClick={onEdit}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
        </svg>
      </button>
      <button className="btn-delete" title="Supprimer" aria-label="Supprimer" onClick={onDelete}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zm3-9h2v8H9v-8zm4 0h2v8h-2v-8zM15.5 4l-1-1h-5l-1 1H5v2h14V4h-3.5z" />
        </svg>
      </button>
    </td>
  )
}

export default Actions
