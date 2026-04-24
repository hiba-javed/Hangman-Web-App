const bcrypt = require("bcrypt");
const Level = require("./models/Level");
const User = require("./models/User");

async function addLevelTestData() {
    const count = await Level.countDocuments();

    // check if database is empty, return if it is not
    if (count > 0) {
        console.log("level test data already added");
        return;
    }

    // add test data
    await Level.insertMany([
        {
            category: "Animals",
            words: ["DOG", "CAT", "ELEPHANT", "ZEBRA"]
        },
        {
            category: "Countries",
            words: ["CANADA", "USA", "MEXICO", "RUSSIA"]
        },
        {
            category: "Fruits",
            words: ["APPLE", "PEAR", "GRAPE", "BANANA"]
        }
    ]);

    console.log("test level data added");
}

async function addUserTestData() {
    const count = await User.countDocuments();

    // check if database is empty, return if it is not
    if (count > 0) {
        console.log("user test data already added");
        return;
    }

    // add test data
    await User.insertMany([
        {
            username: "admin",
            password: await bcrypt.hash("admin123", 10),
            role: "admin"
        },
        {
            username: "user",
            password: await bcrypt.hash("user1234", 10),
            role: "user"
        }
    ]);

    console.log("test user data added");
}

async function addTestData() {
    await addLevelTestData();
    await addUserTestData();
}

module.exports = addTestData;