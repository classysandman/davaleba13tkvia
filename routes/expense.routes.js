import { Router } from 'express'
import * as service from '../services/expense.service.js'
import { authMiddleware, validateExpense, randomBlocker } from '../middlewares/expense.middleware.js'

const router = Router()

router.get('/', async (req, res) => {
    try {
        const result = await service.getAllExpenses(req.query)
        res.status(200).json(result)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while fetching expenses' })
    }
})

router.get('/search/:date', async (req, res) => {
    try {
        const result = await service.searchByDate(req.params.date)
        res.status(200).json(result)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while searching expenses' })
    }
})

router.get('/random-fact', randomBlocker, async (req, res) => {
    try {
        const fact = await service.getRandomFact()
        res.status(200).json({ fact })
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong' })
    }
})

router.get('/:id', async (req, res) => {
    try {
        if (isNaN(Number(req.params.id))) {
            return res.status(400).json({ error: 'id must be a number' })
        }
        const expense = await service.getExpenseById(req.params.id)
        if (!expense) return res.status(404).json({ error: 'Expense not found' })
        res.status(200).json(expense)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while fetching the expense' })
    }
})

router.post('/', validateExpense, async (req, res) => {
    try {
        const newExpense = await service.createExpense(req.body)
        res.status(201).json(newExpense)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while creating the expense' })
    }
})

router.patch('/:id', async (req, res) => {
    try {
        if (isNaN(Number(req.params.id))) {
            return res.status(400).json({ error: 'id must be a number' })
        }
        const updated = await service.updateExpense(req.params.id, req.body)
        if (!updated) return res.status(404).json({ error: 'Expense not found' })
        res.status(200).json(updated)
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while updating the expense' })
    }
})

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        if (isNaN(Number(req.params.id))) {
            return res.status(400).json({ error: 'id must be a number' })
        }
        const deleted = await service.deleteExpense(req.params.id)
        if (!deleted) return res.status(404).json({ error: 'Expense not found' })
        res.status(200).json({ message: 'Expense deleted', deleted })
    } catch (err) {
        res.status(500).json({ error: 'Something went wrong while deleting the expense' })
    }
})

export default router