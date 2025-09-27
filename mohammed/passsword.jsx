import React, { useState } from "react";


/**
 * PasswordGenerator Component
 * - Paste this into a React app (Create React App / Vite).
 * - No external libs required.
 */
export default function PasswordGenerator() {
  const [length, setLength] = useState(12);
  const [includeLower, setIncludeLower] = useState(true);
  const [includeUpper, setIncludeUpper] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);


  const LOWER = "abcdefghijklmnopqrstuvwxyz";
  const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const NUMS = "0123456789";
  const SYMBOLS = "!@#$%^&*()_-+=[]{}|;:,.<>?/";


  function generatePassword() {
    let charset = "";
    if (includeLower) charset += LOWER;
    if (includeUpper) charset += UPPER;
    if (includeNumbers) charset += NUMS;
    if (includeSymbols) charset += SYMBOLS;


    if (!charset) {
      setPassword("");
      return;
    }


    // Ensure at least one from each selected class for stronger UX
    const requiredChars = [];
    if (includeLower) requiredChars.push(randomChar(LOWER));
    if (includeUpper) requiredChars.push(randomChar(UPPER));
    if (includeNumbers) requiredChars.push(randomChar(NUMS));
    if (includeSymbols) requiredChars.push(randomChar(SYMBOLS));


    const remainingLength = Math.max(0, length - requiredChars.length);
    let resultChars = [];
    for (let i = 0; i < remainingLength; i++) {
      resultChars.push(randomChar(charset));
    }


    // Combine required + random, then shuffle
    resultChars = resultChars.concat(requiredChars);
    resultChars = shuffleArray(resultChars);
    setPassword(resultChars.join(""));
    setCopied(false);
  }


  function randomChar(str) {
    return str[Math.floor(Math.random() * str.length)];
  }


  function shuffleArray(arr) {
    // Fisher-Yates
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }


  function copyToClipboard() {
    if (!password) return;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(password).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      });
    } else {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = password;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch (e) {
        console.error("Copy failed", e);
      }
      document.body.removeChild(ta);
    }
  }


  function calcStrength() {
    // Simple scoring: length + variety
    let score = 0;
    score += Math.min(length, 20); // length up to 20
    const variety = [includeLower, includeUpper, includeNumbers, includeSymbols].filter(Boolean).length;
    score += variety * 10;
    // produce label
    if (score < 20) return { label: "Very Weak", color: "#ff4d4f", score };
    if (score < 30) return { label: "Weak", color: "#ff7a45", score };
    if (score < 40) return { label: "Medium", color: "#ffd666", score };
    return { label: "Strong", color: "#73d13d", score };
  }


  const strength = calcStrength();


  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Password Generator</h1>


      <div style={styles.row}>
        <input
          readOnly
          value={password}
          placeholder="Your generated password will appear here"
          style={styles.passwordBox}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <button style={styles.btn} onClick={generatePassword}>
            Generate
          </button>
          <button style={{ ...styles.btn, background: copied ? "#4caf50" : "#1976d2" }} onClick={copyToClipboard}>
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>


      <div style={styles.settings}>
        <label style={styles.label}>
          Length: <b>{length}</b>
        </label>
        <input
          type="range"
          min="4"
          max="64"
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          style={{ width: "100%" }}
        />


        <div style={styles.checkboxRow}>
          <label style={styles.checkLabel}>
            <input type="checkbox" checked={includeLower} onChange={() => setIncludeLower((v) => !v)} />
            <span style={styles.checkText}>Lowercase (a-z)</span>
          </label>


          <label style={styles.checkLabel}>
            <input type="checkbox" checked={includeUpper} onChange={() => setIncludeUpper((v) => !v)} />
            <span style={styles.checkText}>Uppercase (A-Z)</span>
          </label>


          <label style={styles.checkLabel}>
            <input type="checkbox" checked={includeNumbers} onChange={() => setIncludeNumbers((v) => !v)} />
            <span style={styles.checkText}>Numbers (0-9)</span>
          </label>


          <label style={styles.checkLabel}>
            <input type="checkbox" checked={includeSymbols} onChange={() => setIncludeSymbols((v) => !v)} />
            <span style={styles.checkText}>Symbols (!@#$...)</span>
          </label>
        </div>
      </div>


      <div style={styles.strengthRow}>
        <div style={{ ...styles.strengthBar, background: "#eee" }}>
          <div
            style={{
              ...styles.strengthFill,
              width: `${Math.min(100, (strength.score / 50) * 100)}%`,
              background: strength.color,
            }}
          />
        </div>
        <div style={{ marginLeft: 12 }}>{strength.label}</div>
      </div>


      <div style={{ marginTop: 12, color: "#666", fontSize: 13 }}>
        Tip: click <b>Generate</b> multiple times to get a different password. Use length ≥ 12 for best security.
      </div>
    </div>
  );
}


// Inline styles for simplicity
const styles = {
  container: {
    maxWidth: 720,
    margin: "36px auto",
    padding: 20,
    borderRadius: 12,
    boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  title: { margin: 0, marginBottom: 16, fontSize: 22 },
  row: { display: "flex", gap: 12, marginBottom: 12, alignItems: "center" },
  passwordBox: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 14,
  },
  btn: {
    background: "#1976d2",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: 8,
    cursor: "pointer",
  },
  settings: { marginTop: 8 },
  label: { display: "block", marginBottom: 8 },
  checkboxRow: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 8, marginTop: 8 },
  checkLabel: { display: "flex", alignItems: "center", gap: 8, fontSize: 14 },
  checkText: { marginLeft: 6 },
  strengthRow: { display: "flex", alignItems: "center", marginTop: 12 },
  strengthBar: { flex: 1, height: 12, borderRadius: 8, overflow: "hidden" },
  strengthFill: { height: "100%", transition: "width 220ms ease" },
};
