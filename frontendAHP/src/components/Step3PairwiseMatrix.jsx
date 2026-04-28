function Step3PairwiseMatrix({ criteria, pairwiseMatrix, updatePairwiseCell }) {
  // Valeurs autorisées selon l'échelle de Saaty (importance relative)
  const saatyValues = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  if (!criteria.length || !pairwiseMatrix.length) {
    return (
      <div className="step-card step-3">
        <h2>⚖️ Étape 3 – Matrice de comparaison par paires (critères)</h2>
        <p>Veuillez d'abord définir les critères à l'étape 1.</p>
      </div>
    );
  }

  return (
    <div className="step-card step-3">
      <h2>⚖️ Étape 3 – Matrice de comparaison par paires (critères)</h2>
      <p>
        Échelle de Saaty : 1 = égal, 3 = modérément plus, 5 = fortement plus, 
        7 = très fortement plus, 9 = extrêmement plus. Les valeurs symétriques sont automatiques.
      </p>
      <div className="matrix-scroll">
        <table className="pairwise-table">
          <thead>
            <tr>
              <th></th>
              {criteria.map((c, i) => <th key={i}>{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {pairwiseMatrix.map((row, i) => (
              <tr key={i}>
                <th>{criteria[i]}</th>
                {row.map((cell, j) => {
                  if (i === j) {
                    return <td key={j}><span>1</span></td>;
                  } else if (i < j) {
                    // Sélecteur pour la partie supérieure droite
                    return (
                      <td key={j}>
                        <select
                          value={cell}
                          onChange={(e) => updatePairwiseCell(i, j, parseFloat(e.target.value))}
                        >
                          {saatyValues.map(val => (
                            <option key={val} value={val}>{val}</option>
                          ))}
                        </select>
                      </td>
                    );
                  } else {
                    // Partie inférieure gauche : affiche l'inverse
                    return <td key={j}><span>1/{pairwiseMatrix[j][i]}</span></td>;
                  }
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Step3PairwiseMatrix;