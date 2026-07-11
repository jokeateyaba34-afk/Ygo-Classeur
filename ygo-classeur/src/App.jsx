import { useState, useEffect } from 'react'

const STORAGE_KEY = 'ygo_binder'

function loadBinder() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') }
  catch { return [] }
}

export default function App() {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [photo, setPhoto] = useState('')
  const [status, setStatus] = useState(null) // {type:'info'|'error'|'success', text}
  const [cards, setCards] = useState([])
  const [chosenCardIdx, setChosenCardIdx] = useState(0)
  const [chosenSetIdx, setChosenSetIdx] = useState(-1)
  const [autoMatched, setAutoMatched] = useState(false)
  const [binder, setBinder] = useState([])

  useEffect(() => { setBinder(loadBinder()) }, [])

  function saveBinder(next) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setBinder(next)
  }

  function onPhotoChange(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setPhoto(ev.target.result)
    reader.readAsDataURL(file)
  }

  async function search() {
    const trimmedName = name.trim()
    const trimmedCode = code.trim().toUpperCase()
    if (!trimmedName) {
      setStatus({ type: 'error', text: 'Saisis au moins le nom de la carte.' })
      return
    }
    setStatus({ type: 'info', text: '⏳ Recherche en cours...' })
    setCards([])

    try {
      let res = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(trimmedName)}&language=fr`)
      let data = await res.json()
      if (!data.data || data.data.length === 0) {
        res = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(trimmedName)}`)
        data = await res.json()
      }
      const results = data.data || []
      if (results.length === 0) {
        setStatus({ type: 'error', text: `Aucune carte trouvée pour "${trimmedName}".` })
        return
      }
      setCards(results)
      setChosenCardIdx(0)
      applySetMatch(results[0], trimmedCode)
      setStatus(null)
    } catch (err) {
      setStatus({ type: 'error', text: `Erreur réseau : ${err.message}` })
    }
  }

  function applySetMatch(card, codeHint) {
    const sets = card.card_sets || []
    if (sets.length === 0) { setChosenSetIdx(-1); setAutoMatched(false); return }
    if (codeHint) {
      const idx = sets.findIndex(s => s.set_code.toUpperCase().replace(/\s/g, '') === codeHint.replace(/\s/g, ''))
      if (idx >= 0) { setChosenSetIdx(idx); setAutoMatched(true); return }
    }
    setChosenSetIdx(0)
    setAutoMatched(false)
  }

  function onCardChange(idx) {
    setChosenCardIdx(idx)
    applySetMatch(cards[idx], code.trim().toUpperCase())
  }

  function addToBinder() {
    const card = cards[chosenCardIdx]
    const set = card.card_sets && chosenSetIdx >= 0 ? card.card_sets[chosenSetIdx] : null
    const entry = {
      id: Date.now().toString(),
      name: card.name,
      archetype: card.archetype || '—',
      set_name: set ? set.set_name : '—',
      set_code: set ? set.set_code : '—',
      rarity: set ? set.set_rarity : '—',
      image: photo || (card.card_images?.[0]?.image_url_small || ''),
      added: new Date().toISOString()
    }
    saveBinder([...binder, entry])
    setName(''); setCode(''); setPhoto(''); setCards([]); setStatus({ type: 'success', text: 'Carte ajoutée ✅' })
    setTimeout(() => setStatus(null), 2000)
  }

  function removeCard(id) {
    saveBinder(binder.filter(c => c.id !== id))
  }

  const currentCard = cards[chosenCardIdx]
  const sets = currentCard?.card_sets || []

  return (
    <div className="app">
      <header>
        <h1>⚔ Classeur Yu-Gi-Oh</h1>
        <p>Scanner · reconnaissance · archivage</p>
      </header>

      <main>
        <section className="panel">
          <h2>1 · Ajouter une carte</h2>
          <label>Nom de la carte</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="ex : Polymérisation" />
          <div style={{ height: 8 }} />
          <label>Code imprimé sur la carte (optionnel mais recommandé)</label>
          <input value={code} onChange={e => setCode(e.target.value)} placeholder="ex : RP01-FR008" />
          <p className="hint">Le code permet de trouver automatiquement l'extension et la rareté exactes.</p>

          <div className="row">
            <button className="btn" onClick={search}>🔍 Rechercher</button>
            <label className="btn secondary" style={{ cursor: 'pointer' }}>
              📷 Joindre une photo
              <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={onPhotoChange} />
            </label>
          </div>
          {photo && <img src={photo} alt="aperçu" className="preview" />}
          {status && <div className={`status ${status.type}`}>{status.text}</div>}
        </section>

        {currentCard && (
          <section className="panel">
            <h2>2 · Vérifier &amp; valider</h2>
            {cards.length > 1 && (
              <>
                <label>Plusieurs résultats — choisis la bonne carte</label>
                <select value={chosenCardIdx} onChange={e => onCardChange(Number(e.target.value))}>
                  {cards.map((c, i) => (
                    <option key={i} value={i}>{c.name}{c.archetype ? ' — ' + c.archetype : ''}</option>
                  ))}
                </select>
              </>
            )}
            {cards.length === 1 && <div className="status info">✅ Carte trouvée : <b>{currentCard.name}</b></div>}

            {sets.length === 0 ? (
              <>
                <div className="status info">Aucune extension listée. Archétype : {currentCard.archetype || '—'}.</div>
                <button className="btn" onClick={addToBinder}>💾 Ajouter au classeur</button>
              </>
            ) : (
              <>
                {chosenSetIdx >= 0 && autoMatched && (
                  <div className="status success">
                    🎯 Détecté via le code : <b>{sets[chosenSetIdx].set_name} — {sets[chosenSetIdx].set_rarity}</b>
                  </div>
                )}
                {code && !autoMatched && (
                  <div className="status error">⚠️ Code non trouvé dans les prints connus — choisis manuellement.</div>
                )}
                <label style={{ marginTop: 6 }}>Extension / rareté</label>
                <select value={chosenSetIdx} onChange={e => setChosenSetIdx(Number(e.target.value))}>
                  {sets.map((s, i) => (
                    <option key={i} value={i}>{s.set_name} ({s.set_code}) — {s.set_rarity}</option>
                  ))}
                </select>
                <button className="btn" onClick={addToBinder}>💾 Ajouter au classeur</button>
              </>
            )}
          </section>
        )}

        <section className="panel">
          <h2>📚 Mon classeur ({binder.length})</h2>
          {binder.length === 0 && <div className="empty">Aucune carte enregistrée pour l'instant.</div>}
          <div className="grid">
            {binder.slice().reverse().map(c => (
              <div className="card" key={c.id}>
                <button className="del" onClick={() => removeCard(c.id)}>✕</button>
                {c.image && <img src={c.image} alt={c.name} />}
                <div className="cap">
                  <b>{c.name}</b>
                  {c.archetype !== '—' && <>{c.archetype}<br /></>}
                  {c.set_code} · {c.rarity}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
