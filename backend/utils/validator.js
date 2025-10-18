const validator = require('validator');

class ValidationUtil {
  // Validate email
  static isValidEmail(email) {
    return validator.isEmail(email);
  }

  // Validate phone number
  static isValidPhoneNumber(phone) {
    return validator.isMobilePhone(phone);
  }

  // Validate password strength
  static validatePassword(password) {
    const errors = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/(?=.*[a-z])/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/(?=.*[A-Z])/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/(?=.*\d)/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/(?=.*[@$!%*?&])/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Sanitize input
  static sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    
    return validator.escape(input.trim());
  }

  // Validate MongoDB ObjectId
  static isValidObjectId(id) {
    return validator.isMongoId(id);
  }

  // Validate URL
  static isValidUrl(url) {
    return validator.isURL(url);
  }

  // Validate username
  static validateUsername(username) {
    const errors = [];
    
    if (username.length < 3 || username.length > 20) {
      errors.push('Username must be between 3 and 20 characters');
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      errors.push('Username can only contain letters, numbers, and underscores');
    }
    
    if (/^[_]|[_]$/.test(username)) {
      errors.push('Username cannot start or end with underscore');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

module.exports = ValidationUtil;