function PlayerList({ players }) {
    return (
        <div className="player-list">
            <h2 className="player-list-title">Players</h2>

            <div className="player-list-container">
                {players.map((p, i) => (
                    <div
                        key={p.username}
                        className={`player-card ${p.lives === 0 ? "lost" : p.guessedWord ? "guessed" : ""}`}
                    >
                        <div className="player-name">#{i + 1} - {p.username}</div>

                        <div className="player-stats">
                            <span>Score: {p.score}</span>
                            <span>Lives: {p.lives}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default PlayerList;