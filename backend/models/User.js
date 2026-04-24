const mongoose = require("mongoose");

const USERNAME_REGEX = /^[A-Za-z0-9 ]{3,20}$/;

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        validate: {
            validator: function (v) {
                return USERNAME_REGEX.test(v);
            }
        }
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    score: {
        type: Number,
        default: 0
    },
    gamesPlayed: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);