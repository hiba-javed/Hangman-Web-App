//render a button for each letter, send guesses and disable if won/lost
function Keyboard({ guessedLetters, disabled, onGuess }) {
	const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

	return (
		<div className="keyboard">
			{alphabet.map((letter) => (
				<button
					key={letter}
					className="key"
					disabled={guessedLetters.includes(letter) || disabled}
					onClick={() => onGuess(letter)}
				>
					{letter}
				</button>
			))}
		</div>
	);
}

export default Keyboard;