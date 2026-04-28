import { useState } from 'react';

function Step1Hierarchy({ goal, setGoal, criteria, setCriteria, alternatives, setAlternatives, criteriaConfig, updateCriteriaConfig }) {
  // Gestion des noms des critères
  const handleCriteriaNameChange = (index, value) => {
    const newNames = [...criteria];
    newNames[index] = value;
    setCriteria(newNames);
  };

  const addCriteria = () => {
    setCriteria([...criteria, `Critère ${criteria.length + 1}`]);
    updateCriteriaConfig(criteria.length, { type: 'numeric', scale: {} });
  };

  const removeCriteria = (index) => {
    if (criteria.length <= 2) return;
    const newNames = criteria.filter((_, i) => i !== index);
    setCriteria(newNames);
  };

  // Gestion des alternatives
  const handleAltNameChange = (index, value) => {
    const newAlts = [...alternatives];
    newAlts[index] = value;
    setAlternatives(newAlts);
  };

  const addAlternative = () => {
    setAlternatives([...alternatives, `Alternative ${alternatives.length + 1}`]);
  };

  const removeAlternative = (index) => {
    if (alternatives.length <= 2) return;
    const newAlts = alternatives.filter((_, i) => i !== index);
    setAlternatives(newAlts);
  };

  // Sous-composant pour éditer l'échelle catégorielle d'un critère
  const ScaleEditor = ({ critIdx }) => {
    const config = criteriaConfig[critIdx];
    const currentScale = config.type === 'categorical' ? config.scale : {};

    const [entries, setEntries] = useState(() => {
      if (Object.keys(currentScale).length > 0) {
        return Object.entries(currentScale).map(([label, value]) => ({ label, value }));
      }
      return [{ label: 'Mauvais', value: 1 }, { label: 'Moyen', value: 2 }, { label: 'Bon', value: 3 }];
    });

    const updateScale = (newEntries) => {
      const scale = {};
      newEntries.forEach(entry => {
        if (entry.label.trim()) scale[entry.label] = parseFloat(entry.value) || 0;
      });
      updateCriteriaConfig(critIdx, { type: 'categorical', scale });
    };

    const handleEntryChange = (idx, field, val) => {
      const updated = [...entries];
      updated[idx][field] = val;
      setEntries(updated);
      updateScale(updated);
    };

    const addEntry = () => {
      setEntries([...entries, { label: '', value: 1 }]);
    };

    const removeEntry = (idx) => {
      if (entries.length <= 2) return;
      const updated = entries.filter((_, i) => i !== idx);
      setEntries(updated);
      updateScale(updated);
    };

    return (
      <div className="scale-editor">
        <h4>Échelle catégorielle</h4>
        {entries.map((entry, idx) => (
          <div key={idx} className="scale-row">
            <input type="text" placeholder="Libellé (ex: Bon)" value={entry.label} onChange={e => handleEntryChange(idx, 'label', e.target.value)} />
            <input type="number" step="0.1" value={entry.value} onChange={e => handleEntryChange(idx, 'value', e.target.value)} />
            <button onClick={() => removeEntry(idx)} disabled={entries.length <= 2}>−</button>
          </div>
        ))}
        <button onClick={addEntry}>+ Ajouter une catégorie</button>
      </div>
    );
  };

  return (
    <div className="step-card step-1">
      <h2>📐 Étape 1 – Modèle hiérarchique</h2>

      <div className="input-group">
        <label>But (objectif) :</label>
        <input type="text" value={goal} onChange={(e) => setGoal(e.target.value)} className="goal-input" />
      </div>

      <div className="section">
        <label>Critères :</label>
        {criteria.map((c, idx) => (
          <div key={idx} className="criteria-block">
            <div className="dynamic-row">
              <input type="text" value={c} onChange={(e) => handleCriteriaNameChange(idx, e.target.value)} />
              <select
                value={criteriaConfig[idx]?.type || 'numeric'}
                onChange={(e) => {
                  if (e.target.value === 'numeric') {
                    updateCriteriaConfig(idx, { type: 'numeric', scale: {} });
                  } else {
                    // Garder l'échelle existante ou mettre une par défaut
                    const oldScale = criteriaConfig[idx]?.scale || {};
                    if (Object.keys(oldScale).length === 0) {
                      updateCriteriaConfig(idx, { type: 'categorical', scale: { Mauvais: 1, Moyen: 2, Bon: 3 } });
                    } else {
                      updateCriteriaConfig(idx, { type: 'categorical', scale: oldScale });
                    }
                  }
                }}
              >
                <option value="numeric">Numérique (score direct)</option>
                <option value="categorical">Catégoriel (échelle)</option>
              </select>
              <button onClick={() => removeCriteria(idx)} disabled={criteria.length <= 2}>−</button>
            </div>
            {criteriaConfig[idx]?.type === 'categorical' && <ScaleEditor critIdx={idx} />}
          </div>
        ))}
        <button onClick={addCriteria}>+ Ajouter un critère</button>
      </div>

      <div className="section">
        <label>Alternatives :</label>
        {alternatives.map((a, idx) => (
          <div key={idx} className="dynamic-row">
            <input type="text" value={a} onChange={(e) => handleAltNameChange(idx, e.target.value)} />
            <button onClick={() => removeAlternative(idx)} disabled={alternatives.length <= 2}>−</button>
          </div>
        ))}
        <button onClick={addAlternative}>+ Ajouter une alternative</button>
      </div>
    </div>
  );
}

export default Step1Hierarchy;