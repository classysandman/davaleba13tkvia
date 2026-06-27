import express from 'express'
import expenseRouter from './routes/expense.routes.js'

const app = express()
const PORT = 3000

app.use(express.json())

app.use('/expenses', expenseRouter)

app.listen(PORT, () => {
    console.log(`Expense API running on http://localhost:${PORT}`)
})


app.get('/', (req, res) => {
    res.json({ message: 'Expense API is running!' })
})