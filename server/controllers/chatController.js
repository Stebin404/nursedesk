const { getReply } = require('../services/chatService');

const chat = async (req, res) => {
  const { message } = req.body || {};
  if (typeof message !== 'string' || !message.trim() || message.length > 200) {
    return res.status(400).json({ message: 'Enter a question of up to 200 characters' });
  }
  res.json({ reply: await getReply(message, req.user) });
};

module.exports = { chat };
