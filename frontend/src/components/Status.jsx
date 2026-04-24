//show category, lives, guessed letters, win/loss message
function Status({ lives, guessedLetters, message, category }) {
	return (
		<>
			<p className="description">Category: {category}</p>
			<p>
				Lives: <span>{lives}</span>
			</p>
			<p>
				Guessed Letters: <span>{guessedLetters.join(", ")}</span>
			</p>
			<h3>{message}</h3>
		</>
	);
}

export default Status;