import { useEffect } from 'react'

function Modal({ titre, onClose, children }) {
  useEffect(() => {
    const touche = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', touche)
    return () => document.removeEventListener('keydown', touche)
  }, [onClose])

  return (
    <div className="modal-fond" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titre}>
        <div className="modal-entete">
          <h2>{titre}</h2>
          <button className="modal-fermer" onClick={onClose} aria-label="Fermer">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default Modal
