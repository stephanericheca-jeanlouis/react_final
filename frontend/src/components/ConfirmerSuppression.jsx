import Modal from './Modal'

function ConfirmerSuppression({ titre, description, envoi, erreur, onCancel, onConfirm }) {
  return (
    <Modal titre={titre} onClose={onCancel}>
      <p className="confirmation">{description} Cette action est définitive.</p>
      {erreur && <p className="message erreur">{erreur}</p>}
      <div className="boutons">
        <button className="btn-secondaire" onClick={onCancel} disabled={envoi}>Annuler</button>
        <button className="btn-danger" onClick={onConfirm} disabled={envoi}>
          {envoi ? 'Suppression...' : 'Supprimer'}
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmerSuppression
