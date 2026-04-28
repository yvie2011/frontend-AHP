function Step4Weights({ criteria, weights }) {
  if (!weights) return null;
  return (
    <div className="step-card step-4">
      <h3>📌 Étape 4 – Poids des critères</h3>
      <ul className="weights-list">
        {criteria.map((c, idx) => (
          <li key={idx}><strong>{c}</strong> : {(weights[idx] * 100).toFixed(1)}%</li>
        ))}
      </ul>
    </div>
  );
}

export default Step4Weights;