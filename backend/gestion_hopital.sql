-- ============================================================================
-- Gestion Hopital — Script d'installation de la base de données
-- ----------------------------------------------------------------------------
-- Ce fichier crée l'ensemble du schéma puis insère un jeu de données de
-- démonstration. À importer une seule fois après avoir créé la base
-- gestion_hopital dans phpMyAdmin (XAMPP).
--
-- Comptes de démonstration créés ci-dessous (mots de passe en clair) :
--   admin       / admin123       (rôle : Administrateur)
--   med         / medecin123     (rôle : Medecin)
--   secretaire  / secretaire123  (rôle : Secretaire)
--
-- Les mots de passe sont stockés sous forme de hashs bcrypt.
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";
SET NAMES utf8mb4;

-- Nettoyage : permet de ré-importer par-dessus une installation existante.
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS prescription;
DROP TABLE IF EXISTS consultation;
DROP TABLE IF EXISTS medecin;
DROP TABLE IF EXISTS patient;
DROP TABLE IF EXISTS utilisateur;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------------
-- Table : patient
-- ---------------------------------------------------------------------------
CREATE TABLE patient (
  Id_Patient INT(11) NOT NULL AUTO_INCREMENT,
  Nom VARCHAR(50) DEFAULT NULL,
  Prenom VARCHAR(50) DEFAULT NULL,
  Sexe VARCHAR(8) DEFAULT NULL,
  Tel VARCHAR(20) DEFAULT NULL,
  Adresse VARCHAR(100) DEFAULT NULL,
  Email VARCHAR(50) DEFAULT NULL,
  Date_enregistrement DATE DEFAULT NULL,
  PRIMARY KEY (Id_Patient)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO patient (Id_Patient, Nom, Prenom, Sexe, Tel, Adresse, Email, Date_enregistrement) VALUES
(1,  'Jean-Baptiste', 'Marie',     'Féminin',  '+509 3712-4589', '12, Rue Capois, Port-au-Prince',      'marie.jb@gmail.com',         '2026-01-15'),
(2,  'Pierre',        'Jacques',   'Masculin', '+509 4823-1167', '45, Avenue John Brown, Pétion-Ville', 'jacques.pierre@yahoo.fr',    '2026-02-03'),
(3,  'Joseph',        'Nadège',    'Féminin',  '+509 3698-7730', '8, Rue Lamarre, Cap-Haïtien',         'nadege.joseph@gmail.com',    '2026-02-20'),
(4,  'Louis',         'Wilson',    'Masculin', '+509 3145-2208', '23, Route de Delmas, Delmas 33',      'wilson.louis@hotmail.com',   '2026-03-11'),
(5,  'Charles',       'Rose-Anne', 'Féminin',  '+509 4410-9152', '5, Impasse Lavaud, Pétion-Ville',     'roseanne.charles@gmail.com', '2026-04-07'),
(6,  'Désir',         'Frantz',    'Masculin', '+509 3877-6043', '17, Rue Grégoire, Jacmel',            'frantz.desir@gmail.com',     '2026-05-19'),
(7,  'Augustin',      'Clémence',  'Féminin',  '+509 4256-3381', '102, Boulevard 15 Octobre, Tabarre',  'clemence.augustin@yahoo.fr', '2026-06-02'),
(8,  'Étienne',       'Ricardo',   'Masculin', '+509 3561-8824', '3, Rue Stenio Vincent, Les Cayes',    'ricardo.etienne@gmail.com',  '2026-07-14'),
(9,  'Saint-Fleur',   'Guerline',  'Féminin',  '+509 4789-0516', '66, Rue Faubert, Pétion-Ville',       'guerline.sf@gmail.com',      '2026-09-08'),
(10, 'Michel',        'Carlos',    'Masculin', '+509 3304-7795', '14, Avenue Christophe, Port-au-Prince','stanley.michel@outlook.com','2026-10-21');

-- ---------------------------------------------------------------------------
-- Table : medecin
-- ---------------------------------------------------------------------------
CREATE TABLE medecin (
  Code_Med VARCHAR(10) NOT NULL,
  Nom VARCHAR(50) NOT NULL,
  Prenom VARCHAR(50) NOT NULL,
  Specialite VARCHAR(50) DEFAULT NULL,
  Tel VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (Code_Med)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO medecin (Code_Med, Nom, Prenom, Specialite, Tel) VALUES
('MED01', 'Belizaire', 'Mackendy', 'Médecine générale', '+509 3712-1000'),
('MED02', 'Pierre',    'Claire',   'Cardiologie',       '+509 3845-6789'),
('MED03', 'Louis',     'Jean',     'Pédiatrie',         '+509 3698-7730'),
('MED04', 'Lafontant', 'Sophie',   'Médecine interne',  '+509 3700-3344'),
('MED05', 'Noël',      'Patrick',  'Diabétologie',      '+509 3700-5566');

-- ---------------------------------------------------------------------------
-- Table : consultation
-- ---------------------------------------------------------------------------
CREATE TABLE consultation (
  no_Consultation INT(11) NOT NULL AUTO_INCREMENT,
  Id_Patient INT(11) DEFAULT NULL,
  Code_Med VARCHAR(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  Nom_Prenom_medecin VARCHAR(100) DEFAULT NULL,
  Telephone VARCHAR(15) NOT NULL,
  Poids DOUBLE DEFAULT NULL,
  Taille_cm DOUBLE DEFAULT NULL,
  Diagnostique TEXT DEFAULT NULL,
  Date_Consultation DATE DEFAULT NULL,
  Frais DECIMAL(10, 2) DEFAULT NULL,
  PRIMARY KEY (no_Consultation),
  KEY Id_Patient (Id_Patient),
  KEY fk_consultation_medecin (Code_Med),
  CONSTRAINT consultation_ibfk_1 FOREIGN KEY (Id_Patient) REFERENCES patient (Id_Patient),
  CONSTRAINT fk_consultation_medecin FOREIGN KEY (Code_Med) REFERENCES medecin (Code_Med)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO consultation (no_Consultation, Id_Patient, Code_Med, Nom_Prenom_medecin, Telephone, Poids, Taille_cm, Diagnostique, Date_Consultation, Frais) VALUES
(1,  1,  'MED01', NULL, '+509 3700-1122', 62.5, 165, 'Grippe saisonnière avec fièvre modérée.',                    '2026-01-15', 1500.00),
(2,  2,  'MED04', NULL, '+509 3700-3344', 81.0, 178, 'Hypertension artérielle de stade 1.',                        '2026-02-03', 2500.00),
(3,  3,  'MED01', NULL, '+509 3700-1122', 58.2, 160, 'Infection urinaire non compliquée.',                         '2026-02-21', 1500.00),
(4,  1,  'MED04', NULL, '+509 3700-3344', 61.8, 165, 'Contrôle après grippe : guérison complète.',                 '2026-03-02', 1000.00),
(5,  4,  'MED05', NULL, '+509 3700-5566', 92.4, 182, 'Diabète de type 2, glycémie à jeun élevée.',                 '2026-03-11', 3000.00),
(6,  5,  'MED01', NULL, '+509 3700-1122', 54.0, 158, 'Paludisme simple confirmé par test rapide.',                 '2026-04-08', 1500.00),
(7,  6,  'MED05', NULL, '+509 3700-5566', 74.3, 175, 'Gastro-entérite aiguë avec déshydratation légère.',          '2026-05-19', 1500.00),
(8,  2,  'MED04', NULL, '+509 3700-3344', 79.6, 178, 'Suivi hypertension : tension stabilisée sous traitement.',   '2026-06-05', 1000.00),
(9,  7,  'MED01', NULL, '+509 3700-1122', 67.1, 170, 'Asthme léger intermittent.',                                 '2026-06-02', 1500.00),
(10, 8,  'MED05', NULL, '+509 3700-5566', 70.0, 172, 'Entorse de la cheville droite.',                             '2026-07-15', 2000.00),
(11, 4,  'MED05', NULL, '+509 3700-5566', 89.9, 182, 'Suivi diabète : amélioration de la glycémie.',               '2026-08-20', 1500.00),
(12, 9,  'MED04', NULL, '+509 3700-3344', 59.4, 163, 'Anémie ferriprive.',                                         '2026-09-08', 2000.00),
(13, 10, 'MED01', NULL, '+509 3700-1122', 76.8, 180, 'Angine bactérienne.',                                        '2026-10-21', 1500.00),
(14, 3,  'MED04', NULL, '+509 3700-3344', 58.0, 160, 'Contrôle : infection urinaire guérie.',                      '2026-11-10', 1000.00),
(15, 7,  'MED01', NULL, '+509 3700-1122', 66.5, 170, 'Crise d''asthme modérée.',                                   '2026-12-01', 2000.00);

ALTER TABLE consultation AUTO_INCREMENT = 16;

-- ---------------------------------------------------------------------------
-- Table : prescription
-- Clé composite (no_consultation, prescription) : plusieurs prescriptions par
-- consultation possibles. La FK vers consultation permet la suppression en
-- cascade lorsqu'une consultation est supprimée côté application.
-- ---------------------------------------------------------------------------
CREATE TABLE prescription (
  no_consultation INT(11) NOT NULL,
  prescription VARCHAR(250) NOT NULL,
  PRIMARY KEY (no_consultation, prescription),
  KEY no_consultation (no_consultation),
  CONSTRAINT prescription_ibfk_1 FOREIGN KEY (no_consultation) REFERENCES consultation (no_Consultation)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO prescription (no_consultation, prescription) VALUES
(1,  'Paracétamol 500 mg : 1 comprimé toutes les 6 heures pendant 5 jours'),
(1,  'Repos et hydratation abondante'),
(2,  'Amlodipine 5 mg : 1 comprimé par jour le matin'),
(2,  'Régime pauvre en sel, activité physique régulière'),
(3,  'Ciprofloxacine 500 mg : 1 comprimé matin et soir pendant 3 jours'),
(5,  'Metformine 500 mg : 1 comprimé matin et soir au cours des repas'),
(5,  'Contrôle de la glycémie à jeun dans 3 mois'),
(6,  'Artéméther-luméfantrine : 4 comprimés 2 fois par jour pendant 3 jours'),
(6,  'Paracétamol 500 mg en cas de fièvre'),
(7,  'Solution de réhydratation orale : 1 sachet après chaque selle liquide'),
(7,  'Zinc 20 mg : 1 comprimé par jour pendant 10 jours'),
(8,  'Poursuivre Amlodipine 5 mg : 1 comprimé par jour'),
(9,  'Salbutamol inhalateur 100 µg : 2 bouffées en cas de gêne respiratoire'),
(10, 'Ibuprofène 400 mg : 1 comprimé 3 fois par jour pendant 5 jours'),
(10, 'Bandage de contention et repos de la cheville pendant 7 jours'),
(11, 'Poursuivre Metformine 500 mg : 1 comprimé matin et soir'),
(12, 'Sulfate ferreux 200 mg : 1 comprimé par jour pendant 3 mois'),
(13, 'Amoxicilline 1 g : 1 comprimé matin et soir pendant 6 jours'),
(13, 'Paracétamol 1 g en cas de douleur ou de fièvre, maximum 3 par jour'),
(15, 'Prednisolone 20 mg : 2 comprimés par jour pendant 5 jours'),
(15, 'Salbutamol inhalateur 100 µg : 4 bouffées toutes les 20 minutes si crise');

-- ---------------------------------------------------------------------------
-- Table : utilisateur
-- Les mots de passe sont stockés sous forme de hashs bcrypt (coût 10).
-- Les valeurs en clair correspondantes sont rappelées dans l'en-tête de ce
-- fichier et dans le README.
-- ---------------------------------------------------------------------------
CREATE TABLE utilisateur (
  Id_Utilisateur INT(11) NOT NULL AUTO_INCREMENT,
  nomUtilisateur VARCHAR(50) DEFAULT NULL,
  motPasse VARCHAR(100) DEFAULT NULL,
  role VARCHAR(25) DEFAULT NULL,
  PRIMARY KEY (Id_Utilisateur)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO utilisateur (Id_Utilisateur, nomUtilisateur, motPasse, role) VALUES
(1, 'admin',      '$2b$10$oaxGVCTqHTE4E1Q.6QCxu.G/S8zefSe0i3BSJr7emU8MoL8Xgdwzq', 'Administrateur'),
(2, 'med',        '$2b$10$BGm/nwlzIh81HESb26TJPewUiMn/7Y6JmSHOU576LpcxpEQg/uQ82', 'Medecin'),
(3, 'secretaire', '$2b$10$vlerwBZc7JChekkns63BjOeobKPuIUEyNZoXeGEvIJDp413GYQPRm', 'Secretaire');

ALTER TABLE utilisateur AUTO_INCREMENT = 4;
