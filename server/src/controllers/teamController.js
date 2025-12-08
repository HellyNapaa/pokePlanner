// Controlador de times
const prisma = require('../utils/prismaClient');

const getTeams = async (req, res) => {
    try {
        const teams = await prisma.team.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(teams);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao buscar times' });
    }
};

const createTeam = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: 'Nome é obrigatório' });

        const team = await prisma.team.create({
            data: { userId: req.userId, name, cards: JSON.stringify([]) }
        });
        res.status(201).json(team);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao criar time' });
    }
};

const updateTeam = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, cards } = req.body;
        const team = await prisma.team.findFirst({ where: { id, userId: req.userId } });
        if (!team) return res.status(404).json({ error: 'Time não encontrado' });

        const updated = await prisma.team.update({
            where: { id },
            data: { name: name || team.name, cards: cards !== undefined ? JSON.stringify(cards) : team.cards }
        });
        res.json(updated);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao atualizar time' });
    }
};

const deleteTeam = async (req, res) => {
    try {
        const { id } = req.params;
        const team = await prisma.team.findFirst({ where: { id, userId: req.userId } });
        if (!team) return res.status(404).json({ error: 'Time não encontrado' });

        await prisma.team.delete({ where: { id } });
        res.json({ message: 'Time deletado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao deletar time' });
    }
};

module.exports = { getTeams, createTeam, updateTeam, deleteTeam };
