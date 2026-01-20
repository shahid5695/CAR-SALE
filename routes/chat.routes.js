const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const chat = require('../controllers/chat.controller');

router.post('/:carId', auth, chat.createOrGetChat);
router.post('/user/:userId', auth, chat.createOrGetChatWithUser);
router.get('/', auth, chat.getMyChats);
router.get('/users', auth, chat.getChatUsers);
router.delete('/:chatId/users', auth, chat.removeUserFromChat);
router.delete('/user/:userId', auth, chat.deleteChatWithUser);

module.exports = router;
