const Chat = require('../models/Chat');
const Car = require('../models/Car');

exports.createOrGetChat = async (req, res) => {
  try {
    const carId = req.params.carId;
    const userId = req.user.id; // ✅ MUST match auth middleware

    // 1️⃣ Find existing chat
    let chat = await Chat.findOne({
      car: carId,
      users: { $all: [userId] }
    })
      .populate('users', 'name')
      .populate('car', 'title');

    // 2️⃣ If chat exists, return it
    if (chat) {
      return res.json(chat);
    }

    // 3️⃣ Get car owner
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    const otherUserId = car.owner; // ✅ NOT car.user

    // 4️⃣ Create chat
    chat = await Chat.create({
      users: [userId, otherUserId],
      car: carId
    });

    // 5️⃣ Populate AFTER creation (CORRECT WAY)
    chat = await Chat.findById(chat._id)
      .populate('users', 'name')
      .populate('car', 'title');

    res.status(201).json(chat);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.createOrGetChatWithUser = async (req, res) => {
  try {
    const otherUserId = req.params.userId;
    const userId = req.user.id;

    // Find existing chat between users without car
    let chat = await Chat.findOne({
      users: { $all: [userId, otherUserId] },
      car: { $exists: false }
    })
      .populate('users', 'name');

    // If chat exists, return it
    if (chat) {
      return res.json(chat);
    }

    // Create new chat
    chat = await Chat.create({
      users: [userId, otherUserId]
    });

    // Populate
    chat = await Chat.findById(chat._id)
      .populate('users', 'name');

    res.status(201).json(chat);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.getMyChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      users: req.user.id
    })
      .populate('users', 'name')
      .populate('car', 'title')
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getChatUsers = async (req, res) => {
  try {
    const chats = await Chat.find({
      users: req.user.id
    })
      .populate('users', 'name')
      .sort({ updatedAt: -1 });

    // Get unique users (excluding current user)
    const userMap = new Map();
    chats.forEach(chat => {
      chat.users.forEach(user => {
        if (user._id.toString() !== req.user.id) {
          userMap.set(user._id.toString(), user);
        }
      });
    });

    const uniqueUsers = Array.from(userMap.values());
    res.json(uniqueUsers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.removeUserFromChat = async (req, res) => {
  try {
    const chatId = req.params.chatId;
    const userId = req.user.id;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Remove the user from the users array
    chat.users = chat.users.filter(id => id.toString() !== userId);
    await chat.save();

    // If no users left, perhaps delete the chat, but for now just remove the user
    res.json({ message: 'User removed from chat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteChatWithUser = async (req, res) => {
  try {
    const otherUserId = req.params.userId;
    const currentUserId = req.user.id;

    const chats = await Chat.find({
      users: { $all: [currentUserId, otherUserId] }
    });

    for (let chat of chats) {
      await Chat.findByIdAndDelete(chat._id);
    }

    res.json({ message: 'Chats deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
