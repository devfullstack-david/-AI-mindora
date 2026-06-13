import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app: express.Express = express()
const PORT = process.env.PORT || 8000

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'auth', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.info(`[auth] Server running on http://localhost:${PORT}`)
})

export default app
