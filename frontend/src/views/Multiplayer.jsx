import { useState, useEffect, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import MultiplayerList from "../components/MultiplayerList.jsx";
import MultiplayerStatus from "../components/MultiplayerStatus.jsx";
import GuessForm from "../components/GuessForm.jsx";
import Keyboard from "../components/Keyboard.jsx";
import socket, { connectSocket, disconnectSocket } from "../socket/socket.js";

function Multiplayer() {
	// game-related state
	const [players, setPlayers] = useState([]);
	const [category, setCategory] = useState("");
	const [maskedWord, setMaskedWord] = useState("");
	const [guessedLetters, setGuessedLetters] = useState([]);
	//set to true when player finished guessing word
	const [wordGuessed, setWordGuessed] = useState(false);
	const [lives, setLives] = useState(6);
	const [timeRemaining, setTimeRemaining] = useState(0);
	const [round, setRound] = useState(0);
	//shown to user during game
	const [message, setMessage] = useState("");

	// game flow
	const [joined, setJoined] = useState(false);
	const [gameStarted, setGameStarted] = useState(false);
	const [gameOver, setGameOver] = useState(false);

	const { user } = useContext(AuthContext);
	const location = useLocation();
	const navigate = useNavigate();
	const levelId = new URLSearchParams(location.search).get("level");

	useEffect(() => {
		if (!user) return;

		connectSocket();

		//if connected, join room
		socket.on("connect", () => {
			console.log("socket connected!");
			handleJoinRoom();
		});

		socket.on("room-join", (data) => {
			setJoined(true);
			setCategory(data.category);
			setMessage("Waiting for players...");
		});

		socket.on("game-start", () => {
			setGameStarted(true);
			setGameOver(false);
		});

		//new round begins
		socket.on("round-next", (data) => {
			setMaskedWord((data.maskedWord || "").split("").join(" "));
			setGuessedLetters([]);
			setWordGuessed(false);
			setRound(data.round);
			setMessage("");
			updateTimeRemaining(data.timeLimit);
			setLives(6);
		});

		//update players lists and scores
		socket.on("players-update", (data) => {
			if (Array.isArray(data)) {
				setPlayers(data);
			} else {
				setPlayers(prev =>
					prev.map(p => 
						p.username === data.username ? data : p
					)
				);
			}
		});

		socket.on("guess-right", (data) => {
			setGuessedLetters(prev => [...prev, data.guess]);
			setMaskedWord((data.maskedWord || "").split("").join(" "));

			if (data.maskedWord.includes("_")) {
				setMessage(`${data.guess} is in the word.`);
			} else {
				setMessage("You guessed the word!");
				setWordGuessed(true);
			}
		});

		//wrong guess results in losing a life
		socket.on("guess-wrong", (data) => {
			setGuessedLetters(prev => [...prev, data.guess]);
			setLives(data.lives);
			setMessage(`${data.guess} is not in the word.`);
		});

		//reveal word when round over
		socket.on("round-end", (data) => {
			setMaskedWord((data.word || "").split("").join(" "));
		});

		socket.on("game-end", () => {
			setGameStarted(false);
			setGameOver(true);
			setMessage("Game Over");
		});

		socket.on("boot", () => {
			navigate("/");
		});

		//backend error-handling
		socket.on("error", (data) => {
			setMessage(data.message || data || "Error has occurred.");
		});

		//connection loss
		socket.on("disconnect", () => {
			setMessage("Disconnected from server.");
		});

		// cleanup listeners when leaving page
		return () => {
			socket.off("connect");
			socket.off("room-join");
			socket.off("game-start");
			socket.off("round-next");
			socket.off("players-update");
			socket.off("guess-right");
			socket.off("guess-wrong");
			socket.off("round-end");
			socket.off("game-end");
			socket.off("boot");
			socket.off("error");
			socket.off("disconnect");
			disconnectSocket();
		};
	}, [user]);

	//keep updating timer till reaches 0
	function updateTimeRemaining(timeLimit) {
		const endTime = Date.now() + timeLimit;

		const tick = () => {
			const remaining = endTime - Date.now();

			if (remaining <= 0) {
				setTimeRemaining(0);
				return;
			}

			setTimeRemaining(remaining);
			requestAnimationFrame(tick);
		};

		tick();
	}

	function handleJoinRoom() {
		setMessage("");

		if (!user) {
			setMessage("Please log in first");
			return;
		}

		socket.emit("join-room", {
			roomId: levelId,
			username: user.username
		});
	}

	//tell server to start game
	function handleStartGame() {
		socket.emit("start-game", {
			roomId: levelId
		});
	}

	//send guessed letter to server
	function handleGuess(letter) {
		if (!gameStarted || gameOver) return;

		socket.emit("guess", {
			roomId: levelId,
			guess: letter
		});
	}

	return (
		<div className="multiplayer-container">
			<div className="container">
				<h1 className="title">Hangman 630</h1>

				<p className="description">Category: {category}</p>

				{!gameStarted && !gameOver && (
					<>
						<h3>{message}</h3>
						<p>
							<button onClick={handleStartGame} disabled={players.length < 2}>
								Start Game
							</button>
						</p>
					</>
				)}

				{/* show game only after joining */}
				{joined && (gameStarted || gameOver) && (
					<>
						<MultiplayerStatus
							round={round}
							guessedLetters={guessedLetters}
							lives={lives}
							timeRemaining={(timeRemaining / 1000).toFixed(1)}
							message={message}
						/>

						<h2>{maskedWord}</h2>

						<GuessForm
							onGuess={handleGuess}
							disabled={gameOver || lives === 0 || timeRemaining === 0 || wordGuessed}
						/>

						<Keyboard
							guessedLetters={guessedLetters}
							onGuess={handleGuess}
							disabled={gameOver || lives === 0 || timeRemaining === 0 || wordGuessed}
						/>
					</>
				)}

				<a href="/">← Back to Menu</a>
			</div>

			<MultiplayerList players={players} />
		</div>
	);
}

export default Multiplayer;