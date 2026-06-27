import { readFile, writeFile } from '../utils/fs.util.js'

import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const FILE = path.join(__dirname, '../expenses.json')


export const getAllExpenses = async ({ category, asc, desc, page = 1, take = 5 }) => {
    let expenses = await readFile(FILE, true)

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
    const takeNum = Math.min(Math.max(Number(take), 1), 30)

    return expenses.slice((pageNum - 1) * takeNum, pageNum * takeNum)
}

export const getExpenseById = async (id) => {
    const expenses = await readFile(FILE, true)
    return expenses.find(exp => exp.id === Number(id)) || null
}

export const searchByDate = async (date) => {
    const expenses = await readFile(FILE, true)
    return expenses.filter(exp => exp.createdAt.startsWith(date))
}

export const createExpense = async ({ category, price }) => {
    const expenses = await readFile(FILE, true)
    const lastId = expenses[expenses.length - 1]?.id || 0

    const newExpense = {
        id: lastId + 1,
        category,
        price: Number(price),
        createdAt: new Date().toISOString()
    }

    expenses.push(newExpense)
    await writeFile(FILE, expenses)
    return newExpense
}

export const updateExpense = async (id, { category, price }) => {
    const expenses = await readFile(FILE, true)
    const index = expenses.findIndex(exp => exp.id === Number(id))
    if (index === -1) return null

    const updateReq = {}

    if (category !== undefined) updateReq.category = category
    if (price !== undefined) updateReq.price = Number(price)

    expenses[index] = { ...expenses[index], ...updateReq }
    await writeFile(FILE, expenses)
    return expenses[index]
}

export const deleteExpense = async (id) => {
    const expenses = await readFile(FILE, true)
    const index = expenses.findIndex(exp => exp.id === Number(id))
    if (index === -1) return null

    const deleted = expenses.splice(index, 1)
    await writeFile(FILE, expenses)
    return deleted[0]
}

export const getRandomFact = async () => {
    const facts = [
        'ისტერიული ძალის ფენომენი არის როდესაც ექსტრემალურ სიტუაციაში ზებუნებრივ ძალას გამოხატავ',
        'One of the most memorable lines in Martin Scorseses “The Departed” arrives early. Jack Nicholsons mob boss Frank Costello is lecturing young Colin Sullivan when Scorsese cuts to one of Costellos murders. Costello shoots a woman from behind on a beach. “She fell funny,” the mob boss tells his partner, played by Ray Winstone. Its a twisted line that could have been even more twisted had Scorsese approved a surprise Nicholson rewrite of the cutaway scene. Matt Damon joined Marc Marons “WTF” podcast this week and revealed Nicholso’s plan to extend the brief sequence.“The scene was one-eighth of a page. It said, Costello executes a man kneeling in the marsh. Thats all it said,” Damon said. “Jack was so excited and said [to me], Wait until you hear what I did. He goes, Well, it was an eighth of a page, and he goes, Ive seen that before, so what I did is I made it a woman…and I put Ray [Winstone] in the scene with me.Damon continued, “[Nicholson] goes, Were gonna keep in this same shot, Im not gonna add any time or money to the schedule. But I shoot her in the back of the head, and she falls over. Now, you could end the scene there, but if you keep the camera rolling, I turn to Ray and I say, “Geez, she fell funny.” Now, thats a very sinister line. It suggests that Ive done this before. Theres a way that people fall. Now you could end the scene there, but if you keep the camera rolling, Ray reveals an axe that hes holding behind his back. Hes gonna chop her up. So Ray starts to step forward…Now you could end the scene there, but if you leave the camera rolling, I say, “Wait, I think I wanna fuck her again.” Now thats a very sinister line. Im like jesus.” Damon said about his reaction to Nicholsons rewrite, but it did not stop there. “[Nicholson continued], You could end the scene there, but if you keep the camera rolling, Ray gives me a look and after a long pause, I go, “Ahhhhh!” Like Ive got him. Now, you could keep the camera rolling, Ray says to me, “Francis, you really ought to see somebody.',
        'ბროკოლი ადამიანის მიერაა შექმნილი ისევე როგორც ყვავილოვანი კომბოსტო და ფორთოხალი.',
        'The argonaunt octopus detaches his penis and throws it at the female to mate. The penis then swims after her, while the male goes off to regrow a new one.',
        'Steven Seagal was choked unconscious on a movie set by "Judo" Gene LeBelle, and Seagal shit himself.'
    ]
    return facts[Math.floor(Math.random() * facts.length)]
}