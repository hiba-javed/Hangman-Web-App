const Level = require("./models/Level");
const User = require("./models/User");
const rooms = {};

const MAX_LIVES = 6;
const MAX_ROUNDS = 10;
const ROUND_END_DELAY = 3000;
const GAME_START_DELAY = 30000;
const ROUND_TIME_LIMIT = 15000;
const REBOOT_DELAY = 10000;


function maskWord(word) {
    return word.split("").map(() => "_").join("");
}

function addGuessToWord(current, actual, letter) {
    let result = "";

    for (let i = 0; i < actual.length; i++) {
        if (actual[i].toUpperCase() === letter) {
            result += actual[i];
        } else {
            result += current[i];
        }
    }

    return result;
}

function publicPlayerData(player) {
    return {
        username: player.username,
        score: player.score,
        lives: player.lives,
        guessedWord: player.guessedWord
    }
}


function socket(io) {
    async function createRoom(roomId) {
        try {
            const level = await Level.findById(roomId);
            if (!level) return false;

            rooms[roomId] = {
                players: [],
                category: level.category,
                words: level.words.toSorted(() => Math.random() - 0.5), // scramble
                currentWord: "",
                timer: null,
                startTime: null,
                timeLimit: ROUND_TIME_LIMIT,
                round: 0
            };

            return true;
        } catch {
            return false;
        }
    }

    function startGame(roomId) {
        if (!rooms[roomId] || rooms[roomId].players.length < 2) return;
        io.to(roomId).emit("game-start");
        startRound(roomId);
    }

    async function endGame(roomId) {
        for (const p of rooms[roomId].players) {
            try {
                await User.findOneAndUpdate(
                    { username: p.username },
                    {
                        $inc: {
                            score: p.score,
                            gamesPlayed: 1
                        }
                    }
                );
            } catch { }
        }

        io.to(roomId).emit("game-end");
        setTimeout(() => io.to(roomId).emit("boot"), REBOOT_DELAY);
    }

    function startRound(roomId) {
        const room = rooms[roomId];
        const word = room.words[room.words.indexOf(room.currentWord) + 1]; // next word
        const maskedWord = maskWord(word);

        room.currentWord = word;
        room.round += 1;
        room.startTime = Date.now();
        room.players.forEach(p => {
            p.guessedWord = false;
            p.word = maskedWord;
            p.lives = MAX_LIVES;
        });

        io.to(roomId).emit("round-next", {
            maskedWord,
            round: room.round,
            timeLimit: room.timeLimit
        });

        io.to(roomId).emit("players-update", room.players);

        clearTimeout(room.timer);
        room.timer = setTimeout(() => endRound(roomId), room.timeLimit);
    }

    function endRound(roomId) {
        io.to(roomId).emit("round-end", {
            word: rooms[roomId].currentWord
        });

        clearTimeout(rooms[roomId].timer);
        rooms[roomId].timer = setTimeout(() => {
            if (rooms[roomId].round >= rooms[roomId].words.length || rooms[roomId].round >= MAX_ROUNDS) {
                endGame(roomId);
            } else {
                startRound(roomId);
            }
        }, ROUND_END_DELAY);
    }


    io.on("connection", (socket) => {
        console.log("User connected: ", socket.id);

        // join room
        socket.on("join-room", async ({ roomId, username }) => {
            let room = rooms[roomId];
            if (!room) {
                const exists = await createRoom(roomId);
                if (!exists) return;
                room = rooms[roomId];
            }

            const user = await User.findOne({ username });
            if (!user) return;

            socket.join(roomId);
            socket.emit("room-join", {
                category: room.category
            });

            if (!room.players.some(p => p.username === username)) {
                room.players.push({
                    socketId: socket.id,
                    username,
                    score: 0,
                    lives: MAX_LIVES,
                    word: "",
                    guessedWord: false
                });

                io.to(roomId).emit("players-update", room.players.map(p => publicPlayerData(p)));
            }

            if (room.players.length > 1 && room.round === 0) {
                clearTimeout(room.timer);
                room.timer = setTimeout(() => startGame(roomId), GAME_START_DELAY);
            }
        });

        // manual start game
        socket.on("start-game", ({ roomId }) => {
            const room = rooms[roomId];
            if (!room) return;

            if (room.players.length > 1 && room.round === 0) {
                clearTimeout(room.timer);
                startGame(roomId);
            }
        });

        // handle guess
        socket.on("guess", ({ roomId, guess }) => {
            const room = rooms[roomId];
            if (!room) return;

            if (typeof guess !== "string" || !/^[A-Za-z]$/.test(guess)) return;

            const timeElapsed = Date.now() - room.startTime;
            const timeLeft = Math.max(room.timeLimit - timeElapsed, 0);
            if (timeLeft === 0) return;

            const player = room.players.find(p => p.socketId === socket.id);
            if (!player || player.guessedWord || player.lives === 0) return;

            const newWord = addGuessToWord(player.word, room.currentWord, guess.toUpperCase());

            if (newWord !== player.word) {
                player.word = newWord;
                socket.emit("guess-right", {
                    guess,
                    maskedWord: newWord
                });
            } else {
                socket.emit("guess-wrong", {
                    guess,
                    lives: --player.lives
                });

                io.to(roomId).emit("players-update", publicPlayerData(player));
            }

            if (newWord === room.currentWord) {
                player.guessedWord = true;

                const points = Math.floor((timeLeft / room.timeLimit) * 100);
                player.score += points;
                room.players.sort((a, b) => b.score - a.score);

                io.to(roomId).emit("players-update", room.players.map(p => publicPlayerData(p)));
            }
        });

        // disconnect
        socket.on("disconnect", () => {
            for (const roomId in rooms) {
                const room = rooms[roomId];

                room.players = room.players.filter(p => p.socketId !== socket.id);

                io.to(roomId).emit("players-update", room.players.map(p => publicPlayerData(p)));

                if (room.players.length === 0) {
                    clearTimeout(room.timer);
                    delete rooms[roomId];
                }
            }

            console.log("User disconnected: ", socket.id);
        });
    });
}

module.exports = socket;