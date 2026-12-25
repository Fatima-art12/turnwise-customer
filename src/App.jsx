import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'

// Shop ki maalumat (abhi sample, baad me backend se aayegi)
const shop = { name: 'Gents Salon', hours: '10am - 10pm', open: true }

// Token ka naam banane wala chhota kaam (function):
// naam ka pehla harf (bara) + dash + number. Jaise Fatima, 105 -> F-105
function tokenLabel(personName, number) {
  const firstLetter = personName.trim().charAt(0).toUpperCase()
  return firstLetter + '-' + number
}

// Naam ko theek shakal dena: har lafz ka pehla harf bara, baqi chhote.
// Jaise 'aLI khan' -> 'Ali Khan'
function niceName(text) {
  return text
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

// Abhi jis customer ki service chal rahi hai (sample, baad me backend se aayega)
const serving = { name: 'Ahmed', number: 104, service: 'Haircut' }

// Upar ke 4 chhote dabbon ka data
const stats = [
  {
    id: 1,
    label: 'Now serving',
    value: tokenLabel(serving.name, serving.number),
    note: serving.name + ' \u2022 ' + serving.service,
  },
  { id: 2, label: 'Currently waiting', value: '3 people', note: 'Live queue' },
  { id: 3, label: 'Average wait', value: '22 min', note: 'Estimate only' },
  { id: 4, label: 'Served today', value: '12', note: 'No-shows: 1' },
]

// Services ki list
const services = [
  { id: 1, name: 'Haircut', minutes: 30 },
  { id: 2, name: 'Beard trim', minutes: 15 },
  { id: 3, name: 'Haircut + beard', minutes: 40 },
  { id: 4, name: 'Hair wash', minutes: 15 },
  { id: 5, name: 'Shave', minutes: 20 },
]

// Ek chhota dabba (component): label, value aur note le kar dikhata hai
function StatCard({ label, value, note }) {
  return (
    <div className="stat">
      <p className="small muted">{label}</p>
      <p className="stat-value">{value}</p>
      <p className="small muted">{note}</p>
    </div>
  )
}

function App() {
  // yaaddasht 1: kaunsi service chuni hai (shuru me pehli)
  const [selectedId, setSelectedId] = useState(1)

  // yaaddasht 2: customer ne naam kya likha hai (shuru me khali)
  const [name, setName] = useState('')

  // yaaddasht 3: customer ne phone number kya likha hai (shuru me khali)
  const [phone, setPhone] = useState('')

  // yaaddasht 4: banaya hua token (shuru me null, yaani abhi koi token nahi)
  const [token, setToken] = useState(null)

  // list me se chuni hui service dhoondo
  const selected = services.find((s) => s.id === selectedId)

  // rule: naam kam se kam 2 harf ka ho aur number poora 11 digit ka ho
  const nameOk = name.trim().length >= 2
  const phoneOk = phone.length === 11
  const canBook = nameOk && phoneOk

  // In teen cheezon ke liye nayi yaaddasht nahi chahiye:
  // ye sab token ke "ahead" number se nikal aati hain
  const ahead = token ? token.ahead : 0
  const isTurn = token !== null && ahead === 0

  // Intezar ka andaza (sample formula): har banday ke liye lagbhag 8 se 12 min
  const waitText = isTurn
    ? 'Your turn now'
    : 'About ' + ahead * 8 + ' to ' + ahead * 12 + ' min'

  // button dabane par ye chalega: naya token banao aur yaad rakho
  function handleBook() {
    const nextNumber = 105 // abhi sample, baad me backend dega
    setToken({
      label: tokenLabel(name, nextNumber), // jaise F-105
      name: niceName(name), // jaise Ali Khan
      service: selected.name,
      minutes: selected.minutes,
      ahead: 3,
    })
  }

  // demo: staff ne agla customer bulaya, to aage wale ek kam ho gaye
  function handleNext() {
    setToken({ ...token, ahead: Math.max(0, token.ahead - 1) })
  }

  // cancel dabane par token hata do, to booking wali screen wapas aa jayegi
  function handleCancel() {
    setToken(null)
  }

  return (
    <main className="screen">
      {/* Upar ka hissa: naam aur shop ki halat */}
      <header className="top">
        <div>
          <p className="brand">TURNWISE</p>
          <p className="muted">{shop.name} | Customer app (sample data)</p>
        </div>
        <span className="badge">
          {shop.open ? 'Shop open' : 'Shop closed'} {shop.hours}
        </span>
      </header>

      {/* 4 chhote dabbe */}
      <section className="stats">
        {stats.map((s) => (
          <StatCard key={s.id} label={s.label} value={s.value} note={s.note} />
        ))}
      </section>

      {/* Agar token ban chuka hai to My Token dikhao, warna booking wali screen */}
      {token ? (
        <section className={isTurn ? 'token-card ready' : 'token-card'}>
          <div className="token-top">
            <p className="muted">Your online token</p>
            <span className={isTurn ? 'pill ready' : 'pill'}>
              {isTurn ? 'Your turn' : 'Waiting'}
            </span>
          </div>

          <p className="token-number">{token.label}</p>
          <p className="token-line">
            {token.name} | {token.service} ({token.minutes} min)
          </p>
          <p className="token-line">
            {isTurn
              ? 'Please come to the chair now.'
              : ahead + (ahead === 1 ? ' person' : ' people') + ' ahead of you'}
          </p>

          <div className="wait">
            <p className="muted">
              {isTurn ? 'Status' : 'Estimated wait (sample formula)'}
            </p>
            <p className="range">{waitText}</p>
            <p className="small muted">
              {isTurn
                ? 'Show your QR at the chair.'
                : 'Estimate only, not a guarantee.'}
            </p>
          </div>

          <div className="qr-row">
            <div className="qr">
              <QRCodeSVG
                value={'TURNWISE:' + token.label}
                size={84}
                bgColor="#fef6e0"
                fgColor="#1a1f2b"
              />
            </div>
            <p className="muted">Show this QR at the shop to check in.</p>
          </div>

          <button
            type="button"
            className="demo"
            onClick={handleNext}
            disabled={isTurn}
          >
            Demo: staff calls the next customer
          </button>

          <button type="button" className="outline" onClick={handleCancel}>
            {isTurn ? 'Back to booking' : 'Cancel token'}
          </button>
        </section>
      ) : (
        <>
          {/* Intezar ka andaza */}
          <div className="wait">
            <p className="muted">Estimated wait right now (sample)</p>
            <p className="range">About 25 to 35 min</p>
            <p className="small muted">Estimate only, not a guarantee.</p>
          </div>

          <h1>Book your token</h1>

          {/* Naam aur phone likhne ke dabbe */}
          <div className="form">
            <div className="field">
              <label htmlFor="name">Your name (letters only)</label>
              <input
                id="name"
                type="text"
                maxLength={40}
                placeholder="e.g. Ali Khan"
                value={name}
                onChange={(e) =>
                  setName(e.target.value.replace(/[^A-Za-z ]/g, ''))
                }
              />
              <p className="hello">
                {name.trim() ? 'Hello, ' + niceName(name) : ''}
              </p>
            </div>

            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                maxLength={11}
                placeholder="03001234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              />
              <p className={phoneOk ? 'hint ok' : 'hint'}>
                {phoneOk ? 'Number looks good' : phone.length + ' of 11 digits'}
              </p>
            </div>
          </div>

          {/* Service chunna */}
          <p className="muted">Choose a service</p>

          <div className="list">
            {services.map((s) => (
              <button
                key={s.id}
                type="button"
                className={s.id === selectedId ? 'service active' : 'service'}
                onClick={() => setSelectedId(s.id)}
              >
                <span className="name">{s.name}</span>
                <span className="muted">{s.minutes} min</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="cta"
            disabled={!canBook}
            onClick={handleBook}
          >
            Get e-token for {selected.name}
          </button>

          {!canBook && (
            <p className="hint">
              Enter your name (letters only) and an 11 digit phone number first.
            </p>
          )}
        </>
      )}
    </main>
  )
}

export default App