// Controlador de fichários
const prisma = require('../utils/prismaClient');

const getBinders = async (req, res) => {
    try {
        const binders = await prisma.binder.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(binders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar fichários' });
    }
};

const createBinder = async (req, res) => {
    try {
        const { name, layout } = req.body;
        console.log('Criando fichário:', { name, layout });
        if (!name) return res.status(400).json({ error: 'Nome é obrigatório' });

        const binder = await prisma.binder.create({
            data: { userId: req.userId, name, layout: layout || '3x3', pages: JSON.stringify([[]]) }
        });
        res.status(201).json(binder);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao criar fichário' });
    }
};

const updateBinder = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, layout, pages } = req.body;
        const binder = await prisma.binder.findFirst({ where: { id, userId: req.userId } });
        if (!binder) return res.status(404).json({ error: 'Fichário não encontrado' });

        const updated = await prisma.binder.update({
            where: { id },
            data: {
                name: name || binder.name,
                layout: layout || binder.layout,
                pages: pages !== undefined ? JSON.stringify(pages) : binder.pages
            }
        });
        res.json(updated);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar fichário' });
    }
};

const deleteBinder = async (req, res) => {
    try {
        const { id } = req.params;
        const binder = await prisma.binder.findFirst({ where: { id, userId: req.userId } });
        if (!binder) return res.status(404).json({ error: 'Fichário não encontrado' });

        await prisma.binder.delete({ where: { id } });
        res.json({ message: 'Fichário deletado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao deletar fichário' });
    }
};

module.exports = { getBinders, createBinder, updateBinder, deleteBinder };
