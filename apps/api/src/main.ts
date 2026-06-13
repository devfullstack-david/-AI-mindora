import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { router } from './infrastructure/http/routes'
import { errorHandler } from './infrastructure/http/middlewares/errorHandler'

const app: express.Express = express()
const PORT = process.env.PORT || 8021

app.use(cors())
app.use(express.json())
app.use('/public', express.static(path.join(process.cwd(), 'public')))
app.use(router)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`)
})

export default app
