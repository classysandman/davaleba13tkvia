export const authMiddleware = (req, res, next) => {
    const secret = req.headers['secret']
    if (secret !== 'random123') {
        return res.status(401).json({ error: 'missing key in header' })
    }
    next()
}

export const validateExpense = (req, res, next) => {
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

    next()
}

export const randomBlocker = (req, res, next) => {
    if (Math.random() < 0.5) {
        return res.status(403).json({ error: 'daibloke, kidev scade!.' })
    }
    next()
}