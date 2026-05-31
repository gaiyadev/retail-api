const router = require('express').Router();
const { listUsers, getUser, updateUser, deleteUser } = require('../controllers/user.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);

router.get('/', requireRole('admin'), listUsers);
router.get('/:id', getUser);
router.patch('/:id', updateUser);
router.delete('/:id', requireRole('admin'), deleteUser);

module.exports = router;
