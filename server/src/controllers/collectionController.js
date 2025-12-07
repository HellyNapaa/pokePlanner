// Controlador de coleção de cartas
const prisma = require('../utils/prismaClient');

const getCollection = async (req, res) => {
    try {
        const collection = await prisma.collection.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(collection);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar coleção' });
    }
};

const addCard = async (req, res) => {
    try {
        const { cardId, cardName, cardImage, setName, owned, quantity } = req.body;
        const card = await prisma.collection.upsert({
            where: { userId_cardId: { userId: req.userId, cardId } },
            update: { owned: owned !== undefined ? owned : true, quantity: quantity || 1 },
            create: { userId: req.userId, cardId, cardName, cardImage, setName, owned: owned !== undefined ? owned : false, quantity: quantity || 1 }
        });
        res.status(201).json(card);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao adicionar carta' });
    }
};

const updateCard = async (req, res) => {
    try {
        const { id } = req.params;
        const { owned, quantity } = req.body;
        const card = await prisma.collection.findFirst({ where: { id, userId: req.userId } });
        if (!card) return res.status(404).json({ error: 'Carta não encontrada' });

        const updated = await prisma.collection.update({
            where: { id },
            data: { owned: owned !== undefined ? owned : card.owned, quantity: quantity !== undefined ? quantity : card.quantity }
        });
        res.json(updated);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar carta' });
    }
};

const removeCard = async (req, res) => {
    try {
        const { id } = req.params;
        const card = await prisma.collection.findFirst({ where: { id, userId: req.userId } });
        if (!card) return res.status(404).json({ error: 'Carta não encontrada' });

        await prisma.collection.delete({ where: { id } });
        res.json({ message: 'Carta removida' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao remover carta' });
    }
};

module.exports = { getCollection, addCard, updateCard, removeCard };
