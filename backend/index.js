require('dotenv').config()
const express = require('express')
const cors = require('cors')

const app = express()
const PORT = Number(process.env.PORT) || 3000

app.use(cors())
app.use(express.json())

app.use('/api/utilisateurs', require('./routes/utilisateur'))
app.use('/api/patients', require('./routes/patient'))
app.use('/api/medecins', require('./routes/medecin'))
app.use('/api/consultations', require('./routes/consultation'))
app.use('/api/prescriptions', require('./routes/prescription'))

app.listen(PORT, () => console.log(`🏥 Server Start on http://localhost:${PORT}`))
