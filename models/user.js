const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      default: null, // Null for platform-wide Super Admins
    },
    role: {
      type: String,
      enum: ['superadmin', 'tenantadmin', 'teacher', 'student'],
      required: [true, 'User role is required'],
    },
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'User email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    signupOtp: {
      type: String,
      default: null,
    },
    signupOtpExpiresAt: {
      type: Date,
      default: null,
    },
    forgotPasswordOtp: {
      type: String,
      default: null,
    },
    forgotPasswordOtpExpiresAt: {
      type: Date,
      default: null,
    },
    googleId: {
      type: String,
      default: null,
      index: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Compound indexes as specified in database-design.md
userSchema.index({tenantId: 1, role: 1});
userSchema.index({tenantId: 1, isActive: 1});

// Pre-save hook to hash password if modified
userSchema.pre('save', async function() {
  if (!this.isModified('passwordHash')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
});

// Instance method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.methods.softDelete = async function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.isActive = false;
  await this.save({validateBeforeSave: false});
};

userSchema.methods.clearSignupOtp = async function() {
  this.signupOtp = null;
  this.signupOtpExpiresAt = null;
  await this.save({validateBeforeSave: false});
};

userSchema.methods.clearForgotPasswordOtp = async function() {
  this.forgotPasswordOtp = null;
  this.forgotPasswordOtpExpiresAt = null;
  await this.save({validateBeforeSave: false});
};

const User = mongoose.model('User', userSchema);
module.exports = User;
