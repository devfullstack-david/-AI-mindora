import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app: express.Express = express()
const PORT = process.env.PORT || 8021

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'api', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.info(`[api] Server running on http://localhost:${PORT}`)
})

export default app
