import express from 'express'
import { readFile, writeFile } from './utils/fs.util.js'

const app = express()
app.use(express.json())

const PORT = 3000


app.get('/expenses', async (req, res) => {
    try {
        let expenses = await readFile('expenses.json', true)
        const { category, asc, desc, page = 1, take = 5 } = req.query

        if (category) {
            expenses = expenses.filter(
                exp => exp.category.toLowerCase() === category.toLowerCase()
            )
        }

        if (asc !== undefined) {
            expenses = expenses.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        }

        if (desc !== undefined) {
            expenses = expenses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        }

        const pageNum = Math.max(Number(page), 1)
        const takeNum = Math.min(Math.max(Number(take), 1), 30) // upper limit cap

        if (isNaN(pageNum) || isNaN(takeNum)) {
            return res.status(400).json({ error: 'page and take must be valid numbers' })
        }

        const result = expenses.slice((pageNum - 1) * takeNum, pageNum * takeNum)
        res.status(200).json(result)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while fetching expenses' })
    }
})


app.get('/expenses/search/:date', async (req, res) => {
    try {
        const expenses = await readFile('expenses.json', true)
        const result = expenses.filter(exp => exp.createdAt.startsWith(req.params.date))
        res.status(200).json(result)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while searching expenses' })
    }
})


app.get('/expenses/:id', async (req, res) => {
    try {
        const { id } = req.params
        if (isNaN(Number(id))) {
            return res.status(400).json({ error: 'id must be a number' })
        }

        const expenses = await readFile('expenses.json', true)
        const expense = expenses.find(exp => exp.id === Number(id))

        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' })
        }

        res.status(200).json(expense)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while fetching the expense' })
    }
})


app.post('/expenses', async (req, res) => {
    try {
        const { category, price } = req.body

        if (!category || typeof category !== 'string') {
            return res.status(400).json({ error: 'category is required and must be a string' })
        }

        const numericPrice = Number(price)
        if (price === undefined || isNaN(numericPrice)) {
            return res.status(400).json({ error: 'price is required and must be a number' })
        }

        if (numericPrice < 10) {
            return res.status(400).json({ error: 'price must be at least 10' })
        }

        const expenses = await readFile('expenses.json', true)
        const lastId = expenses[expenses.length - 1]?.id || 0

        const newExpense = {
            id: lastId + 1,
            category,
            price: numericPrice,
            createdAt: new Date().toISOString()
        }

        expenses.push(newExpense)
        await writeFile('expenses.json', expenses)

        res.status(201).json(newExpense)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while creating the expense' })
    }
})


app.patch('/expenses/:id', async (req, res) => {
    try {
        const { id } = req.params
        if (isNaN(Number(id))) {
            return res.status(400).json({ error: 'id must be a number' })
        }

        const expenses = await readFile('expenses.json', true)
        const index = expenses.findIndex(exp => exp.id === Number(id))

        if (index === -1) {
            return res.status(404).json({ error: 'Expense not found' })
        }

        const { category, price } = req.body
        const updateReq = {}

        if (category !== undefined) {
            if (typeof category !== 'string' || !category.trim()) {
                return res.status(400).json({ error: 'category must be a non-empty string' })
            }
            updateReq.category = category
        }

        if (price !== undefined) {
            const numericPrice = Number(price)
            if (isNaN(numericPrice)) {
                return res.status(400).json({ error: 'price must be a number' })
            }
            if (numericPrice < 10) {
                return res.status(400).json({ error: 'price must be at least 10' })
            }
            updateReq.price = numericPrice
        }

        expenses[index] = { ...expenses[index], ...updateReq }
        await writeFile('expenses.json', expenses)

        res.status(200).json(expenses[index])
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while updating the expense' })
    }
})


app.delete('/expenses/:id', async (req, res) => {
    try {
        const secret = req.headers['secret']
        if (secret !== 'random123') {
            return res.status(401).json({ error: 'Unauthorized - missing or invalid secret header' })
        }

        const { id } = req.params
        if (isNaN(Number(id))) {
            return res.status(400).json({ error: 'id must be a number' })
        }

        const expenses = await readFile('expenses.json', true)
        const index = expenses.findIndex(exp => exp.id === Number(id))

        if (index === -1) {
            return res.status(404).json({ error: 'Expense not found' })
        }

        const deleted = expenses.splice(index, 1)
        await writeFile('expenses.json', expenses)

        res.status(200).json({ message: 'Expense deleted', deleted: deleted[0] })
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while deleting the expense' })
    }
})

app.listen(PORT, () => {
    console.log(`Expense API running on http://localhost:${PORT}`)
})