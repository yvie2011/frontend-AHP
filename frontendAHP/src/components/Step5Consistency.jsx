function Step5Consistency({ result }) {
  if (!result) return null;
  return (
    <div className="step-card step-5">
      <h3>🔍 Étape 5 – Vérification de la cohérence</h3>
      <p>λ<sub>max</sub> = {result.lambda_max}</p>
      <p>CI = {result.CI}</p>
      <p>CR = {result.CR}</p>
      {result.consistent ? (
        <p className="valid">✅ CR &lt; 0,1 → Matrice cohérente</p>
      ) : (
        <p className="invalid">❌ CR ≥ 0,1 → Matrice incohérente. Veuillez réviser vos jugements.</p>
      )}
    </div>
  );
}

export default Step5Consistency;