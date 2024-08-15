const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String},
    email: { type: String, required: true },
    password: String,
    role: { 
        type: String,
        enum : ['user','admin'],
        default: 'user'
    },
    attributes: { type: Object },
    customerId: { type: String },
    priceId: {type: String },
    hasAccess: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    imageUrl: { type: String }
});
UserSchema.index(
  { email: 1},
  { unique: true, partialFilterExpression: { isDeleted: { $eq: false } } }
);

UserSchema.statics.softDelete = function(id) {
    return this.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
};

module.exports = mongoose.model('users', UserSchema);
