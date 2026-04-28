function Step6Aggregation({ alternatives, finalScores }) {
  if (!finalScores) return null;
  return (
    <div className="step-card step-6">
      <h3>📈 Étape 6 – Scores globaux pondérés</h3>
      <ul className="scores-list">
        {alternatives.map((alt, idx) => (
          <li key={idx}><strong>{alt}</strong> : {finalScores[idx].toFixed(4)}</li>
        ))}
      </ul>
    </div>
  );
}

export default Step6Aggregation;