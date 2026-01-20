const Message = require('../models/Message');

exports.getMessages = async (req, res) => {
  const messages = await Message.find({ chat: req.params.chatId })
    .populate('sender', 'name')
    .sort({ createdAt: 1 });
  res.json(messages);
};

exports.getMessagesWithUser = async (req, res) => {
  try {
    const otherUserId = req.params.userId;
    const currentUserId = req.user.id;

    // Find all chats that contain both users
    const chats = await require('../models/Chat').find({
      users: { $all: [currentUserId, otherUserId] }
    });

    const chatIds = chats.map(chat => chat._id);

    // Get all messages from those chats
    const messages = await Message.find({ chat: { $in: chatIds } })
      .populate('sender', 'name')
      .populate({
        path: 'chat',
        populate: {
          path: 'car',
          select: 'title'
        }
      })
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  const message = await Message.create({
    chat: req.body.chatId,
    sender: req.user.id,
    text: req.body.text
  });
  await message.populate('sender', 'name');
  res.json(message);

  // Emit to all connected clients
  const io = require('../server').io;
  io.emit('receiveMessage', message);
};

exports.deleteMessage = async (req, res) => {
  const message = await Message.findById(req.params.id);

  if (message.sender.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Not allowed' });
  }

  message.isDeleted = true;
  await message.save();

  res.json({ success: true });
};
