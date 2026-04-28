import { useState } from 'react';
import axios from 'axios';
import Step1Hierarchy from './components/Step1Hierarchy';
import Step2ScoresMatrix from './components/Step2ScoresMatrix';
import Step3PairwiseMatrix from './components/Step3PairwiseMatrix';
import Step4Weights from './components/Step4Weights';
import Step5Consistency from './components/Step5Consistency';
import Step6Aggregation from './components/Step6Aggregation';
import Step7Decision from './components/Step7Decision';
import './App.css';

function App() {
  // ---------- Étape 1 ----------
  const [goal, setGoal] = useState('Choisir la meilleure alternative');

  // Liste des noms de critères
  const [criteria, setCriteria] = useState(['Prix', 'Confort']);
  // Pour chaque critère : { type: 'numeric' ou 'categorical', scale: { "Mauvais":1, "Bon":3, ... } }
  const [criteriaConfig, setCriteriaConfig] = useState([
    { type: 'numeric', scale: {} },
    { type: 'numeric', scale: {} }
  ]);

  // Liste des noms d'alternatives
  const [alternatives, setAlternatives] = useState(['Alternative A', 'Alternative B']);

  // ---------- Étape 2 : matrice des scores bruts (avant conversion) ----------
  // rawScoresMatrix[altIdx][critIdx] peut être un nombre (si critère numérique) ou une chaîne (catégorie)
  const [rawScoresMatrix, setRawScoresMatrix] = useState([
    [7, 8],
    [5, 6]
  ]);

  // ---------- Étape 3 : matrice des comparaisons par paires des critères ----------
  const [pairwiseMatrix, setPairwiseMatrix] = useState([
    [1, 2],
    [0.5, 1]
  ]);

  // ---------- Résultats ----------
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ---------- Utilitaires pour redimensionner les matrices quand le nombre de critères/alternatives change ----------
  const rebuildMatrices = (newCriteria, newAlternatives, newConfig) => {
    const n = newCriteria.length;
    const m = newAlternatives.length;

    // Matrice pairwise carrée (valeur par défaut : 2 pour i<j, symétriques)
    const newPairwise = Array(n).fill().map(() => Array(n).fill(1));
    for (let i = 0; i < n; i++) {
      for (let j = i+1; j < n; j++) {
        newPairwise[i][j] = 2;
        newPairwise[j][i] = 1/2;
      }
    }
    setPairwiseMatrix(newPairwise);

    // Matrice des scores bruts : conserver les anciennes valeurs si possible
    const newRawScores = Array(m).fill().map(() => Array(n).fill(null));
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        let oldVal = null;
        if (i < rawScoresMatrix.length && j < rawScoresMatrix[0]?.length) {
          oldVal = rawScoresMatrix[i][j];
        }
        // Défaut selon le type du critère
        if (oldVal !== null && oldVal !== undefined) {
          newRawScores[i][j] = oldVal;
        } else {
          if (newConfig[j]?.type === 'numeric') {
            newRawScores[i][j] = 5;
          } else {
            const firstCategory = Object.keys(newConfig[j]?.scale || {})[0] || '';
            newRawScores[i][j] = firstCategory;
          }
        }
      }
    }
    setRawScoresMatrix(newRawScores);
  };

  // Changement des critères (noms ou ajout/suppression)
  const handleCriteriaChange = (newCriteria) => {
    setCriteria(newCriteria);
    // Ajuster la configuration des critères (garder l'existant, défaut numeric)
    const newConfig = newCriteria.map((_, idx) => {
      if (idx < criteriaConfig.length) return criteriaConfig[idx];
      return { type: 'numeric', scale: {} };
    });
    setCriteriaConfig(newConfig);
    rebuildMatrices(newCriteria, alternatives, newConfig);
  };

  // Changement des alternatives
  const handleAlternativesChange = (newAlternatives) => {
    setAlternatives(newAlternatives);
    rebuildMatrices(criteria, newAlternatives, criteriaConfig);
  };

  // Mise à jour de la configuration d'un critère (type / échelle)
  const updateCriteriaConfig = (idx, newConfig) => {
    const updated = [...criteriaConfig];
    updated[idx] = newConfig;
    setCriteriaConfig(updated);
    // Réinitialiser les scores pour ce critère car l'échelle a changé
    const newRawScores = [...rawScoresMatrix];
    for (let aIdx = 0; aIdx < alternatives.length; aIdx++) {
      if (newConfig.type === 'numeric') {
        newRawScores[aIdx][idx] = 5;
      } else {
        const firstCat = Object.keys(newConfig.scale)[0] || '';
        newRawScores[aIdx][idx] = firstCat;
      }
    }
    setRawScoresMatrix(newRawScores);
  };

  // Mise à jour d'une cellule de scores (pour l'utilisateur)
  const updateScoreCell = (altIdx, critIdx, value) => {
    const newRaw = [...rawScoresMatrix];
    newRaw[altIdx][critIdx] = value;
    setRawScoresMatrix(newRaw);
  };

  // Mise à jour de la matrice pairwise
  const updatePairwiseCell = (i, j, value) => {
    const num = parseFloat(value);
    if (isNaN(num)) return;
    const newMatrix = [...pairwiseMatrix];
    newMatrix[i][j] = num;
    if (i !== j) newMatrix[j][i] = 1 / num;
    setPairwiseMatrix(newMatrix);
  };

  // Conversion des scores bruts en matrice numérique pour le backend
  const convertToNumericScores = () => {
    const numeric = [];
    for (let aIdx = 0; aIdx < alternatives.length; aIdx++) {
      const row = [];
      for (let cIdx = 0; cIdx < criteria.length; cIdx++) {
        const raw = rawScoresMatrix[aIdx][cIdx];
        const config = criteriaConfig[cIdx];
        if (config.type === 'numeric') {
          row.push(parseFloat(raw) || 0);
        } else {
          // catégoriel : récupérer la valeur associée dans scale
          const value = config.scale[raw];
          row.push(value !== undefined ? value : 0);
        }
      }
      numeric.push(row);
    }
    return numeric;
  };

  // Envoi au backend
  const handleCompute = async () => {
    setLoading(true);
    setError(null);
    const numericScores = convertToNumericScores();
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/ahp/', {
        pairwise_matrix: pairwiseMatrix,
        scores_matrix: numericScores
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h1>📊 AHP – Aide à la décision multicritère (numérique / catégoriel)</h1>

      <Step1Hierarchy
        goal={goal}
        setGoal={setGoal}
        criteria={criteria}
        setCriteria={handleCriteriaChange}
        alternatives={alternatives}
        setAlternatives={handleAlternativesChange}
        criteriaConfig={criteriaConfig}
        updateCriteriaConfig={updateCriteriaConfig}
      />

      <Step2ScoresMatrix
        criteria={criteria}
        alternatives={alternatives}
        criteriaConfig={criteriaConfig}
        rawScoresMatrix={rawScoresMatrix}
        updateScoreCell={updateScoreCell}
      />

      <Step3PairwiseMatrix
        criteria={criteria}
        pairwiseMatrix={pairwiseMatrix}
        updatePairwiseCell={updatePairwiseCell}
      />

      <button className="compute-btn" onClick={handleCompute} disabled={loading}>
        {loading ? '🔄 Calcul en cours...' : '✅ Calculer avec AHP'}
      </button>

      {error && <div className="error-box">❌ {error}</div>}

      {result && (
        <div className="results">
          <Step4Weights criteria={criteria} weights={result.criteria_weights} />
          <Step5Consistency result={result} />
          {result.consistent && (
            <>
              <Step6Aggregation alternatives={alternatives} finalScores={result.final_scores} />
              <Step7Decision alternatives={alternatives} bestIndex={result.best_alternative_index} message={result.message} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;