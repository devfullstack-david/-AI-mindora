import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import router from './routes'

const app: express.Express = express()
const PORT = process.env.PORT || 8000

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'auth', timestamp: new Date().toISOString() })
})

app.use(router)

app.listen(PORT, () => {
  console.log(`Auth service running on port ${PORT}`)
})

export default app
