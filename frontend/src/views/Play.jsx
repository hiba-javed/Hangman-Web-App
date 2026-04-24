import { useState, useEffect, useContext } from "react";
import { useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import Keyboard from "../components/Keyboard.jsx";
import GuessForm from "../components/GuessForm.jsx";
import Status from "../components/Status.jsx";

function Play() {
	const [selectedWord, setSelectedWord] = useState("");
	const [maskedWord, setMaskedWord] = useState([]);
	const [guessedLetters, setGuessedLetters] = useState([]);
	const [lives, setLives] = useState(6);
	const [message, setMessage] = useState("");
	const [category, setCategory] = useState("");
	const [gameOver, setGameOver] = useState(false);
	const { token } = useContext(AuthContext);

	//get levels from URL
	const location = useLocation();
	const levelId = new URLSearchParams(location.search).get("level");

	useEffect(() => {
		loadLevel();
	}, []);

	//fetch single level data
	async function loadLevel() {
		try {
			const res = await fetch(`http://localhost:8080/api/levels/${levelId}`, {
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token}`
				}
			});
			const level = await res.json();

			if (!level) {
				setMessage("Invalid level selected");
				return;
			}

			setCategory(level.category);

			if (!level.words || level.words.length === 0) {
				setMessage("No words in this category");
				setSelectedWord("");
				setMaskedWord([]);
				setGuessedLetters([]);
				setLives(0);
				setGameOver(true);
				return;
			}

			const word = level.words[Math.floor(Math.random() * level.words.length)];

			setSelectedWord(word);
			setMaskedWord(Array(word.length).fill("_"));
			setGuessedLetters([]);
			setLives(6);
			setMessage("");
		} catch (err) {
			console.error(err);
			setMessage("Error loading level.");
		}
	}

	//handle a letter guess
	function processGuess(letter) {
		if (gameOver) return; // stop if the game is over
		if (guessedLetters.includes(letter) || lives <= 0) return;

		const newGuessed = [...guessedLetters, letter];
		setGuessedLetters(newGuessed);

		if (selectedWord.includes(letter)) {
			const newMasked = [...maskedWord];

			for (let i = 0; i < selectedWord.length; i++) {
				if (selectedWord[i] === letter) newMasked[i] = letter;
			}

			setMaskedWord(newMasked);

			if (!newMasked.includes("_")) {
				setMessage("You Win!");
				setGameOver(true);
			}
		} else {
			const newLives = lives - 1;
			setLives(newLives);

			if (newLives <= 0) {
				setMessage("You Lost! Word was: " + selectedWord);
				setGameOver(true);
			}
		}
	}

	function restartGame() {
		loadLevel();
		setGameOver(false);
	}

	return (
		<div className="container">
			<h1 className="title">Hangman 630</h1>

			<Status
				lives={lives}
				guessedLetters={guessedLetters}
				message={message}
				category={category}
			/>

			<h2>{maskedWord.join(" ")}</h2>

			<GuessForm onGuess={processGuess} disabled={gameOver} />

			<Keyboard guessedLetters={guessedLetters} onGuess={processGuess} disabled={gameOver} />

			<p>
				<button onClick={restartGame}>Restart</button>
			</p>

			<a href="/">← Back to Menu</a>
		</div>
	);
}

export default Play;