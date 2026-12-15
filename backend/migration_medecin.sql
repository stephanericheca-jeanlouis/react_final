-- Migration : ajoute la table medecin et les colonnes Code_Med / Frais à consultation.
-- À exécuter une seule fois sur la base gestion_hopital (phpMyAdmin ou ligne de commande).
-- SAUVEGARDEZ votre base avant.

USE gestion_hopital;

-- 1. Nouvelle table medecin (clé primaire : Code_Med, type texte, ex. MED01)
CREATE TABLE IF NOT EXISTS medecin (
  Code_Med VARCHAR(10) NOT NULL,
  Nom VARCHAR(50) NOT NULL,
  Prenom VARCHAR(50) NOT NULL,
  Specialite VARCHAR(50) DEFAULT NULL,
  Tel VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (Code_Med)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 2. Jeu d'essai (facultatif) — à retirer si vous préférez repartir vide
INSERT IGNORE INTO medecin (Code_Med, Nom, Prenom, Specialite, Tel) VALUES
  ('MED01', 'Belizaire', 'Mackendy', 'Médecine générale', '+509 3712-1000'),
  ('MED02', 'Pierre', 'Claire', 'Cardiologie', '+509 3845-6789'),
  ('MED03', 'Louis', 'Jean', 'Pédiatrie', '+509 3698-7730');

-- 3. Ajout de Code_Med (clé étrangère) et Frais à consultation.
--    On force explicitement le jeu de caractères de Code_Med à utf8mb4 pour qu'il
--    corresponde à medecin.Code_Med — sans cela, MySQL refuse la contrainte
--    avec « Foreign key constraint is incorrectly formed » (errno 150).
ALTER TABLE consultation
  ADD COLUMN Code_Med VARCHAR(10)
    CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci
    DEFAULT NULL AFTER Id_Patient,
  ADD COLUMN Frais DECIMAL(10, 2) DEFAULT NULL AFTER Date_Consultation;

ALTER TABLE consultation
  MODIFY Nom_Prenom_medecin VARCHAR(100) DEFAULT NULL;

ALTER TABLE consultation
  ADD CONSTRAINT fk_consultation_medecin
  FOREIGN KEY (Code_Med) REFERENCES medecin (Code_Med)
  ON UPDATE CASCADE ON DELETE SET NULL;

-- 4. Astuce : pour rattacher vos consultations existantes à un médecin de référence :
--    UPDATE consultation SET Code_Med = 'MED01' WHERE Code_Med IS NULL;

-- --------------------------------------------------------------------
-- Si la migration précédente avait partiellement échoué sur la clé étrangère,
-- lancez plutôt ces deux instructions seules (les colonnes et la table
-- medecin sont déjà créées) :
--
--   ALTER TABLE consultation
--     MODIFY Code_Med VARCHAR(10)
--     CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL;
--
--   ALTER TABLE consultation
--     ADD CONSTRAINT fk_consultation_medecin
--     FOREIGN KEY (Code_Med) REFERENCES medecin (Code_Med)
--     ON UPDATE CASCADE ON DELETE SET NULL;
