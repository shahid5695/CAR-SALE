const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const message = require('../controllers/message.controller');

router.get('/:chatId', auth, message.getMessages);
router.get('/user/:userId', auth, message.getMessagesWithUser);
router.post('/', auth, message.sendMessage);
router.delete('/:id', auth, message.deleteMessage);

module.exports = router;
