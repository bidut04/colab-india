const admin = require('firebase-admin');

class NotificationHelper {
  static async initializeFirebase() {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        })
      });
    }
  }

  // Send push notification
  static async sendPushNotification(tokens, payload) {
    try {
      await this.initializeFirebase();
      
      const message = {
        notification: {
          title: payload.title,
          body: payload.body,
          ...(payload.imageUrl && { imageUrl: payload.imageUrl })
        },
        data: payload.data || {},
        tokens: Array.isArray(tokens) ? tokens : [tokens]
      };

      const response = await admin.messaging().sendMulticast(message);
      
      return {
        success: true,
        successCount: response.successCount,
        failureCount: response.failureCount,
        responses: response.responses
      };
    } catch (error) {
      console.error('Push notification failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Send message notification
  static async sendMessageNotification(recipientTokens, sender, message, chatName) {
    const payload = {
      title: chatName || sender.username,
      body: message.messageType === 'text' ? message.content : `📎 ${message.messageType}`,
      data: {
        type: 'message',
        chatId: message.chat.toString(),
        senderId: sender._id.toString(),
        messageId: message._id.toString()
      }
    };

    return await this.sendPushNotification(recipientTokens, payload);
  }

  // Send typing notification
  static sendTypingNotification(io, chatId, user, isTyping) {
    io.to(chatId).emit('user_typing', {
      userId: user._id,
      username: user.username,
      isTyping
    });
  }

  // Send online status notification
  static sendStatusNotification(io, userId, status) {
    io.emit('user_status_change', {
      userId,
      status,
      timestamp: new Date()
    });
  }
}

module.exports = NotificationHelper;