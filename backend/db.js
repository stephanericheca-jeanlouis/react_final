require('dotenv').config()
const mysql = require('mysql2')

const con = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gestion_hopital'
})

con.connect((err) => {
  if (err) {
    console.error('Erreur connexion MySQL :', err.message)
    return
  }
  console.log('Connecté à MySQL (gestion_hopital)')
})

module.exports = con
