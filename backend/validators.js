const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function telephoneValide(v, nom) {
  if (v == null || String(v).trim() === '') return null
  if (!/^[0-9+\-\s()]+$/.test(String(v))) return `${nom} ne doit contenir que des chiffres, des espaces ou les symboles + - ( ).`
  return null
}

function sansChiffre(v, nom) {
  if (v != null && String(v).trim() !== '' && /[0-9]/.test(String(v))) return `${nom} ne doit pas contenir de chiffre.`
  return null
}

function obligatoire(v, nom) {
  if (v === undefined || v === null || String(v).trim() === '') return `${nom} est obligatoire.`
  return null
}

function longueurMax(v, nom, max) {
  if (v != null && String(v).length > max) return `${nom} doit faire au plus ${max} caractères.`
  return null
}

function premierNonNull(...regles) {
  for (const r of regles) if (r) return r
  return null
}

function validerPatient(c) {
  return premierNonNull(
    obligatoire(c.Nom, 'Le nom'),
    obligatoire(c.Prenom, 'Le prénom'),
    obligatoire(c.Sexe, 'Le sexe'),
    sansChiffre(c.Nom, 'Le nom'),
    sansChiffre(c.Prenom, 'Le prénom'),
    longueurMax(c.Nom, 'Le nom', 50),
    longueurMax(c.Prenom, 'Le prénom', 50),
    telephoneValide(c.Tel, 'Le téléphone'),
    longueurMax(c.Tel, 'Le téléphone', 20),
    longueurMax(c.Adresse, "L'adresse", 100),
    longueurMax(c.Email, "L'email", 50),
    c.Email && !regexEmail.test(c.Email) ? "L'email n'a pas un format valide." : null
  )
}

function validerMedecin(c, modif = false) {
  return premierNonNull(
    modif ? obligatoire(c.Code_Med, 'Le code') : null,
    obligatoire(c.Nom, 'Le nom'),
    obligatoire(c.Prenom, 'Le prénom'),
    obligatoire(c.Specialite, 'La spécialité'),
    sansChiffre(c.Nom, 'Le nom'),
    sansChiffre(c.Prenom, 'Le prénom'),
    longueurMax(c.Code_Med, 'Le code', 10),
    longueurMax(c.Nom, 'Le nom', 50),
    longueurMax(c.Prenom, 'Le prénom', 50),
    longueurMax(c.Specialite, 'La spécialité', 50),
    telephoneValide(c.Tel, 'Le téléphone'),
    longueurMax(c.Tel, 'Le téléphone', 20)
  )
}

function validerConsultation(c) {
  return premierNonNull(
    obligatoire(c.Id_Patient, 'Le patient'),
    obligatoire(c.Code_Med, 'Le médecin'),
    obligatoire(c.Telephone, 'Le téléphone'),
    obligatoire(c.Poids, 'Le poids'),
    obligatoire(c.Taille_cm, 'La taille'),
    obligatoire(c.Frais, 'Le montant des frais'),
    obligatoire(c.Diagnostique, 'Le diagnostique'),
    telephoneValide(c.Telephone, 'Le téléphone'),
    longueurMax(c.Telephone, 'Le téléphone', 15),
    longueurMax(c.Diagnostique, 'Le diagnostique', 2000)
  )
}

function validerPrescription(c) {
  return premierNonNull(
    obligatoire(c.no_consultation, 'La consultation'),
    obligatoire(c.prescription, 'La prescription'),
    longueurMax(c.prescription, 'La prescription', 250)
  )
}

function validerUtilisateur(c, modif = false) {
  return premierNonNull(
    obligatoire(c.nomUtilisateur, "Le nom d'utilisateur"),
    obligatoire(c.role, 'Le rôle'),
    longueurMax(c.nomUtilisateur, "Le nom d'utilisateur", 50),
    longueurMax(c.role, 'Le rôle', 25),
    !modif && !c.motPasse ? 'Le mot de passe est obligatoire.' : null,
    c.motPasse && c.motPasse.length < 6 ? 'Le mot de passe doit faire au moins 6 caractères.' : null
  )
}

module.exports = { validerPatient, validerMedecin, validerConsultation, validerPrescription, validerUtilisateur }
