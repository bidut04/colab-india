const winston = require('winston');
const path = require('path');

class Logger {
  static instance = null;

  static getInstance() {
    if (!this.instance) {
      this.instance = winston.createLogger({
        level: process.env.LOG_LEVEL || 'info',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.errors({ stack: true }),
          winston.format.json()
        ),
        defaultMeta: { service: 'chat-app' },
        transports: [
          new winston.transports.File({ 
            filename: path.join('logs', 'error.log'), 
            level: 'error' 
          }),
          new winston.transports.File({ 
            filename: path.join('logs', 'combined.log') 
          })
        ]
      });

      if (process.env.NODE_ENV !== 'production') {
        this.instance.add(new winston.transports.Console({
          format: winston.format.simple()
        }));
      }
    }

    return this.instance;
  }

  static info(message, meta = {}) {
    this.getInstance().info(message, meta);
  }

  static error(message, meta = {}) {
    this.getInstance().error(message, meta);
  }

  static warn(message, meta = {}) {
    this.getInstance().warn(message, meta);
  }

  static debug(message, meta = {}) {
    this.getInstance().debug(message, meta);
  }
}

module.exports = Logger;