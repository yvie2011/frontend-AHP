function Step2ScoresMatrix({ criteria, alternatives, criteriaConfig, rawScoresMatrix, updateScoreCell }) {
  const renderInput = (altIdx, critIdx) => {
    const config = criteriaConfig[critIdx];
    const currentValue = rawScoresMatrix[altIdx]?.[critIdx];
    if (config.type === 'numeric') {
      return (
        <input
          type="number"
          step="0.1"
          value={currentValue !== undefined ? currentValue : 5}
          onChange={(e) => updateScoreCell(altIdx, critIdx, e.target.value)}
        />
      );
    } else {
      const scale = config.scale || {};
      const options = Object.keys(scale);
      if (options.length === 0) return <span>⚠️ Aucune catégorie</span>;
      return (
        <select value={currentValue || options[0]} onChange={(e) => updateScoreCell(altIdx, critIdx, e.target.value)}>
          {options.map(opt => (
            <option key={opt} value={opt}>{opt} ({scale[opt]})</option>
          ))}
        </select>
      );
    }
  };

  return (
    <div className="step-card step-2">
      <h2>📊 Étape 2 – Scores des alternatives par critère</h2>
      <p>Pour les critères numériques, entrez un nombre. Pour les critères catégoriels, choisissez un qualificatif.</p>
      <div className="matrix-scroll">
        <table className="scores-table">
          <thead>
            <tr>
              <th>Alternatives / Critères</th>
              {criteria.map((c, i) => (
                <th key={i}>{c} <span className="badge">({criteriaConfig[i]?.type === 'numeric' ? 'num' : 'cat'})</span></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alternatives.map((alt, aIdx) => (
              <tr key={aIdx}>
                <th>{alt}</th>
                {criteria.map((_, cIdx) => (
                  <td key={cIdx}>{renderInput(aIdx, cIdx)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Step2ScoresMatrix;