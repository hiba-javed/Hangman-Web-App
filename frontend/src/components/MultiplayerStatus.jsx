function MultiplayerStatus({
	round,
	guessedLetters,
	lives,
	timeRemaining,
	message,
}) {
	return (
		<>
			{/* info for current round */}
			<p>
				Round: <span>{round}</span>
			</p>
			<p>
				Lives: <span>{lives}</span>
			</p>
			<p>
				Guessed Letters: <span>{guessedLetters.length === 0 ? "none" : guessedLetters.join(", ")}</span>
			</p>
			<p>
				Time remaining: <span>{timeRemaining}</span>
			</p>
			<h3>{message}</h3>
		</>
	);
}

export default MultiplayerStatus;