// Rotas de fichários
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { getBinders, createBinder, updateBinder, deleteBinder } = require('../controllers/binderController');

router.use(authMiddleware);
router.get('/', getBinders);
router.post('/', createBinder);
router.put('/:id', updateBinder);
router.delete('/:id', deleteBinder);

module.exports = router;
