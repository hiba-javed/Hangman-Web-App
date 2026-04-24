const mongoose = require("mongoose");

const LevelSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    words: {
        type: [{
            type: String,
            uppercase: true,
            trim: true
        }],
        default: []
    }
});

module.exports = mongoose.model("Level", LevelSchema);