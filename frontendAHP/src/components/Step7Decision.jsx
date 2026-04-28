function Step7Decision({ alternatives, bestIndex, message }) {
  return (
    <div className="step-card step-7">
      <h3>🏆 Étape 7 – Décision finale</h3>
      <div className="best-alternative">
        ✨ L'alternative à choisir est : <strong>{alternatives[bestIndex]}</strong>
      </div>
      <p className="info-message">{message}</p>
    </div>
  );
}

export default Step7Decision;