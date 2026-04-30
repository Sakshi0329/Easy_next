const express = require('express');
const router = express.Router();
const roleMasterController = require('../controllers/roleMasterController');

// Role master routes
router.get('/', roleMasterController.getAllRoles);
router.get('/list', roleMasterController.getAllRolesList);
router.get('/:id', roleMasterController.getRoleById);
router.post('/', roleMasterController.createRole);
router.put('/:id', roleMasterController.updateRole);
router.delete('/:id', roleMasterController.deleteRole);

module.exports = router;