const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');

// Client routes
router.get('/', clientController.getAllClients);
router.get('/counts', clientController.getClientCounts);
router.get('/:id', clientController.getClientById);
router.post('/', clientController.createClient);
router.put('/:id', clientController.updateClient);
router.delete('/:id', clientController.deleteClient);
router.put('/:id/approve', clientController.approveClient);
router.put('/:id/reject', clientController.rejectClient);
router.get('/search', clientController.searchClients);

module.exports = router;