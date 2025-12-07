// Rotas de coleção
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { getCollection, addCard, updateCard, removeCard } = require('../controllers/collectionController');

router.use(authMiddleware);
router.get('/', getCollection);
router.post('/', addCard);
router.put('/:id', updateCard);
router.delete('/:id', removeCard);

module.exports = router;
