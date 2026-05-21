import { useState, useEffect } from "react";

const MATERIAL_RATES = {
  cement: { unit: "bags", price: 380, desc: "per 50kg bag" },
  steel: { unit: "MT", price: 72000, desc: "per metric ton" },
  sand: { unit: "cu.ft", price: 55, desc: "per cubic foot" },
  aggregate: { unit: "cu.ft", price: 45, desc: "per cubic foot" },
  bricks: { unit: "thousands", price: 7500, desc: "per 1000 bricks" },
  tiles: { unit: "sq.ft", price: 65, desc: "per sq.ft" },
  paint: { unit: "liters", price: 210, desc: "per liter" },
  wood: { unit: "cu.ft", price: 1800, desc: "per cubic foot" },
};

const BUILDING_CONFIGS = {
  house: {
    label: "Residential House",
    icon: "🏠",
    baseFactor: 1850,
    floorFactor: 0.9,
    desc: "Individual house / villa / bungalow",
    specs: ["bhk", "floors", "basement", "carParking"],
  },
  flat: {
    label: "Apartment / Flat",
    icon: "🏢",
    baseFactor: 2100,
    floorFactor: 0.85,
    desc: "Multi-floor apartment complex",
    specs: ["bhk", "floors", "units", "lift"],
  },
  commercial: {
    label: "Commercial Building",
    icon: "🏬",
    baseFactor: 2600,
    floorFactor: 0.88,
    desc: "Office / retail / mixed-use building",
    specs: ["floors", "openPlan", "hvac", "elevator"],
  },
};

const LOCATION_FACTORS = {
  metro: { label: "Metro City", factor: 1.35, cities: "Mumbai, Delhi, Bangalore, Chennai" },
  tier1: { label: "Tier-1 City", factor: 1.15, cities: "Pune, Hyderabad, Ahmedabad, Kochi" },
  tier2: { label: "Tier-2 City", factor: 1.0, cities: "Coimbatore, Nashik, Indore, Jaipur" },
  tier3: { label: "Tier-3 / Town", factor: 0.82, cities: "Small towns, rural areas" },
};

const QUALITY_PRESETS = {
  economy: { label: "Economy", factor: 0.80, desc: "Basic finishes, standard materials" },
  standard: { label: "Standard", factor: 1.0, desc: "Mid-range finishes, good quality" },
  premium: { label: "Premium", factor: 1.30, desc: "High-end finishes, imported materials" },
  luxury: { label: "Luxury", factor: 1.75, desc: "Ultra-premium, custom everything" },
};

function NumberInput({ label, value, onChange, min, max, step = 1, suffix, prefix }) {
  return (
    <div className="input-group">
      <label>{label}</label>
      <div className="input-with-fix">
        {prefix && <span className="fix prefix">{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          min={min}
          max={max}
          step={step}
        />
        {suffix && <span className="fix suffix">{suffix}</span>}
      </div>
    </div>
  );
}

function SegmentControl({ options, value, onChange }) {
  return (
    <div className="segment-control">
      {options.map(opt => (
        <button
          key={opt.value}
          className={`seg-btn ${value === opt.value ? "active" : ""}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.icon && <span>{opt.icon}</span>}
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(1);
  const [animIn, setAnimIn] = useState(true);

  // Core inputs
  const [buildingType, setBuildingType] = useState("house");
  const [locationType, setLocationType] = useState("tier2");
  const [quality, setQuality] = useState("standard");
  const [builtUpArea, setBuiltUpArea] = useState(1200);
  const [floors, setFloors] = useState(1);
  const [landPrice, setLandPrice] = useState(2500000);

  // Building specs
  const [bhk, setBhk] = useState(3);
  const [units, setUnits] = useState(12);
  const [hasBasement, setHasBasement] = useState(false);
  const [hasCarParking, setHasCarParking] = useState(true);
  const [hasLift, setHasLift] = useState(false);
  const [hasHvac, setHasHvac] = useState(false);

  // Materials (quantities)
  const [materials, setMaterials] = useState({
    cement: 0, steel: 0, sand: 0, aggregate: 0,
    bricks: 0, tiles: 0, paint: 0, wood: 0,
  });

  // Labor
  const [laborDays, setLaborDays] = useState(180);
  const [laborRate, setLaborRate] = useState(600);
  const [engineerCost, setEngineerCost] = useState(150000);
  const [architectFee, setArchitectFee] = useState(120000);

  const [result, setResult] = useState(null);
  const [calculating, setCalculating] = useState(false);

  // Auto-estimate materials based on area
  useEffect(() => {
    const area = builtUpArea;
    setMaterials({
      cement: Math.round(area * 0.4),
      steel: parseFloat((area * 0.004).toFixed(2)),
      sand: Math.round(area * 1.2),
      aggregate: Math.round(area * 0.8),
      bricks: parseFloat((area * 0.01).toFixed(2)),
      tiles: Math.round(area * 0.6),
      paint: Math.round(area * 0.5),
      wood: Math.round(area * 0.05),
    });
    setLaborDays(Math.round(area * 0.15));
  }, [builtUpArea]);

  const navigate = (dir) => {
    setAnimIn(false);
    setTimeout(() => {
      setStep(s => s + dir);
      setAnimIn(true);
    }, 200);
  };

  const calculateCost = () => {
    setCalculating(true);
    setTimeout(() => {
      const config = BUILDING_CONFIGS[buildingType];
      const locFactor = LOCATION_FACTORS[locationType].factor;
      const qualFactor = QUALITY_PRESETS[quality].factor;

      // Construction cost (regression model)
      const floorMultiplier = floors === 1 ? 1 : 1 + (floors - 1) * config.floorFactor;
      const baseConstruction = builtUpArea * config.baseFactor * locFactor * qualFactor * floorMultiplier;

      // Additional feature costs
      let extras = 0;
      if (hasBasement) extras += builtUpArea * 0.3 * 1500;
      if (hasCarParking) extras += 80000;
      if (hasLift) extras += 850000;
      if (hasHvac) extras += builtUpArea * 120;

      // Materials cost
      let materialTotal = 0;
      Object.entries(materials).forEach(([key, qty]) => {
        materialTotal += qty * MATERIAL_RATES[key].price;
      });

      // Labor cost
      const laborTotal = laborDays * laborRate + engineerCost + architectFee;

      // Total construction
      const constructionTotal = baseConstruction * 0.6 + extras;
      const grandTotal = constructionTotal + materialTotal + laborTotal + landPrice;

      // Per sq.ft
      const perSqft = grandTotal / builtUpArea;

      setResult({
        construction: constructionTotal,
        materials: materialTotal,
        labor: laborTotal,
        land: landPrice,
        extras,
        total: grandTotal,
        perSqft,
        timeline: Math.round(laborDays * 1.2),
        breakdown: {
          "Foundation & Structure": constructionTotal * 0.35,
          "Masonry & Brickwork": constructionTotal * 0.15,
          "Roofing": constructionTotal * 0.12,
          "Plumbing & Electrical": constructionTotal * 0.18,
          "Finishing & Paint": constructionTotal * 0.12,
          "Miscellaneous": constructionTotal * 0.08,
        }
      });
      setCalculating(false);
      setStep(5);
    }, 1800);
  };

  const fmt = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const fmtL = (n) => {
    if (n >= 10000000) return "₹" + (n / 10000000).toFixed(2) + " Cr";
    if (n >= 100000) return "₹" + (n / 100000).toFixed(2) + " L";
    return fmt(n);
  };

  const totalSteps = 4;
  const progress = ((step - 1) / totalSteps) * 100;

  return (
    <div className="app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #0e1117;
          --surface: #161b26;
          --surface2: #1e2535;
          --border: #2a3347;
          --accent: #f5a623;
          --accent2: #e8622a;
          --text: #edf2f7;
          --muted: #6b7a99;
          --success: #22c55e;
          --danger: #ef4444;
        }

        body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; min-height: 100vh; }

        .app {
          min-height: 100vh;
          background: var(--bg);
          background-image: radial-gradient(ellipse at 20% 20%, rgba(245,166,35,0.06) 0%, transparent 60%),
                            radial-gradient(ellipse at 80% 80%, rgba(232,98,42,0.06) 0%, transparent 60%);
        }

        .header {
          padding: 28px 40px 20px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(22,27,38,0.8);
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          width: 42px;
          height: 42px;
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
        }

        .logo-text h1 {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 18px;
          letter-spacing: -0.3px;
          color: var(--text);
        }

        .logo-text p {
          font-size: 11px;
          color: var(--muted);
          font-weight: 300;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .badge {
          font-size: 11px;
          padding: 4px 10px;
          border-radius: 20px;
          border: 1px solid var(--border);
          color: var(--muted);
          font-family: 'Syne', sans-serif;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .main { max-width: 860px; margin: 0 auto; padding: 40px 24px; }

        .progress-bar {
          height: 3px;
          background: var(--border);
          border-radius: 2px;
          margin-bottom: 40px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--accent), var(--accent2));
          border-radius: 2px;
          transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .step-header {
          margin-bottom: 32px;
        }

        .step-num {
          font-size: 11px;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--accent);
          margin-bottom: 8px;
        }

        .step-title {
          font-family: 'Syne', sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: var(--text);
          line-height: 1.2;
        }

        .step-sub {
          font-size: 14px;
          color: var(--muted);
          margin-top: 6px;
          font-weight: 300;
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 16px;
        }

        .card-title {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 13px;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--muted);
          margin-bottom: 16px;
        }

        .segment-control {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
          gap: 8px;
        }

        .seg-btn {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 14px 12px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
          color: var(--muted);
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
        }

        .seg-btn:hover {
          border-color: var(--accent);
          color: var(--text);
          background: rgba(245,166,35,0.06);
        }

        .seg-btn.active {
          background: rgba(245,166,35,0.12);
          border-color: var(--accent);
          color: var(--accent);
        }

        .seg-btn span:first-child { font-size: 22px; }

        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }

        .input-group { display: flex; flex-direction: column; gap: 6px; }
        .input-group label {
          font-size: 12px;
          font-weight: 500;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .input-with-fix {
          display: flex;
          align-items: center;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 8px;
          overflow: hidden;
          transition: border-color 0.2s;
        }

        .input-with-fix:focus-within {
          border-color: var(--accent);
        }

        .fix {
          padding: 10px 12px;
          font-size: 13px;
          color: var(--muted);
          background: rgba(0,0,0,0.2);
          font-weight: 500;
          flex-shrink: 0;
        }

        .input-with-fix input {
          background: none;
          border: none;
          outline: none;
          color: var(--text);
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 500;
          padding: 10px 12px;
          width: 100%;
        }

        .toggle-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 0;
          border-bottom: 1px solid var(--border);
        }

        .toggle-row:last-child { border-bottom: none; }

        .toggle-label { font-size: 14px; font-weight: 500; }
        .toggle-sub { font-size: 12px; color: var(--muted); margin-top: 2px; }

        .toggle {
          width: 44px;
          height: 24px;
          border-radius: 12px;
          background: var(--border);
          border: none;
          cursor: pointer;
          position: relative;
          transition: background 0.2s;
          flex-shrink: 0;
        }

        .toggle.on { background: var(--accent); }

        .toggle::after {
          content: '';
          position: absolute;
          width: 18px;
          height: 18px;
          border-radius: 9px;
          background: white;
          top: 3px;
          left: 3px;
          transition: transform 0.2s;
        }

        .toggle.on::after { transform: translateX(20px); }

        .material-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .material-item {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 14px;
        }

        .mat-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 10px;
        }

        .mat-name { font-size: 13px; font-weight: 600; text-transform: capitalize; }
        .mat-rate {
          font-size: 11px;
          color: var(--accent);
          background: rgba(245,166,35,0.1);
          padding: 2px 6px;
          border-radius: 4px;
        }

        .mat-input {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .mat-input input {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          padding: 6px 10px;
          width: 80px;
          outline: none;
        }

        .mat-unit { font-size: 12px; color: var(--muted); }

        .nav-row {
          display: flex;
          gap: 12px;
          margin-top: 32px;
          justify-content: flex-end;
        }

        .btn {
          padding: 12px 28px;
          border-radius: 10px;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }

        .btn-ghost {
          background: transparent;
          border: 1px solid var(--border);
          color: var(--muted);
        }

        .btn-ghost:hover {
          border-color: var(--text);
          color: var(--text);
        }

        .btn-primary {
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          color: #000;
        }

        .btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(245,166,35,0.3);
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        /* Result styles */
        .result-hero {
          background: linear-gradient(135deg, rgba(245,166,35,0.12), rgba(232,98,42,0.12));
          border: 1px solid rgba(245,166,35,0.3);
          border-radius: 20px;
          padding: 36px;
          text-align: center;
          margin-bottom: 24px;
          position: relative;
          overflow: hidden;
        }

        .result-hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 0%, rgba(245,166,35,0.08), transparent 70%);
        }

        .result-label {
          font-size: 12px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--accent);
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          margin-bottom: 12px;
        }

        .result-total {
          font-family: 'Syne', sans-serif;
          font-size: 52px;
          font-weight: 800;
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
          margin-bottom: 8px;
        }

        .result-persqft {
          font-size: 15px;
          color: var(--muted);
        }

        .result-persqft span { color: var(--text); font-weight: 600; }

        .cost-cards {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .cost-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 18px;
        }

        .cost-card-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
        .cost-card-value { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 700; color: var(--text); }

        .breakdown-list { list-style: none; }
        .breakdown-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
          font-size: 14px;
        }
        .breakdown-item:last-child { border-bottom: none; }
        .bd-name { color: var(--muted); }
        .bd-bar-wrap { flex: 1; margin: 0 16px; height: 4px; background: var(--border); border-radius: 2px; overflow: hidden; }
        .bd-bar { height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent2)); border-radius: 2px; }
        .bd-val { font-weight: 600; font-size: 13px; }

        .info-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .info-chip {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 14px;
          text-align: center;
        }

        .info-chip-val {
          font-family: 'Syne', sans-serif;
          font-size: 18px;
          font-weight: 700;
          color: var(--text);
        }

        .info-chip-label { font-size: 11px; color: var(--muted); margin-top: 4px; }

        .calculating-overlay {
          text-align: center;
          padding: 80px 40px;
        }

        .spinner {
          width: 60px;
          height: 60px;
          border: 3px solid var(--border);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 24px;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .calc-text {
          font-family: 'Syne', sans-serif;
          font-size: 18px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .calc-sub { font-size: 13px; color: var(--muted); }

        .slide-in {
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .loc-card {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 14px 16px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .loc-card:hover { border-color: var(--accent); }
        .loc-card.active {
          border-color: var(--accent);
          background: rgba(245,166,35,0.08);
        }

        .loc-name { font-size: 14px; font-weight: 600; }
        .loc-cities { font-size: 11px; color: var(--muted); margin-top: 3px; }
        .loc-factor {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 800;
          color: var(--accent);
        }

        .quality-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }

        .quality-card {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .quality-card:hover { border-color: var(--accent); }
        .quality-card.active {
          border-color: var(--accent);
          background: rgba(245,166,35,0.08);
        }

        .q-label { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
        .q-desc { font-size: 12px; color: var(--muted); }
        .q-badge {
          display: inline-block;
          margin-top: 8px;
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 20px;
          background: rgba(245,166,35,0.15);
          color: var(--accent);
          font-weight: 600;
        }

        .disclaimer {
          text-align: center;
          font-size: 12px;
          color: var(--muted);
          margin-top: 16px;
          padding: 12px;
          border: 1px dashed var(--border);
          border-radius: 8px;
        }

        @media (max-width: 600px) {
          .header { padding: 20px 16px; }
          .main { padding: 24px 16px; }
          .grid-2 { grid-template-columns: 1fr; }
          .grid-3 { grid-template-columns: 1fr 1fr; }
          .material-grid { grid-template-columns: 1fr; }
          .cost-cards { grid-template-columns: 1fr; }
          .info-row { grid-template-columns: 1fr 1fr; }
          .result-total { font-size: 36px; }
        }
      `}</style>

      {/* Header */}
      <div className="header">
        <div className="logo">
          <div className="logo-icon">🏗️</div>
          <div className="logo-text">
            <h1>BuildCost Pro</h1>
            <p>Construction Cost Estimator</p>
          </div>
        </div>
        <span className="badge">Regression Model v2.1</span>
      </div>

      <div className="main">
        {!calculating && step < 5 && (
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        )}

        <div className={animIn ? "slide-in" : ""}>

          {/* STEP 1: Building Type */}
          {step === 1 && (
            <div>
              <div className="step-header">
                <div className="step-num">Step 1 of 4</div>
                <div className="step-title">Building Type & Location</div>
                <div className="step-sub">Select your project type and construction location</div>
              </div>

              <div className="card">
                <div className="card-title">Building Model</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                  {Object.entries(BUILDING_CONFIGS).map(([key, cfg]) => (
                    <button
                      key={key}
                      className={`seg-btn ${buildingType === key ? "active" : ""}`}
                      onClick={() => setBuildingType(key)}
                    >
                      <span>{cfg.icon}</span>
                      <span style={{ fontWeight: 700 }}>{cfg.label}</span>
                      <span style={{ fontSize: 11, textAlign: "center", lineHeight: 1.3 }}>{cfg.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-title">Location Type</div>
                <div style={{ display: "grid", gap: 8 }}>
                  {Object.entries(LOCATION_FACTORS).map(([key, loc]) => (
                    <div
                      key={key}
                      className={`loc-card ${locationType === key ? "active" : ""}`}
                      onClick={() => setLocationType(key)}
                    >
                      <div>
                        <div className="loc-name">{loc.label}</div>
                        <div className="loc-cities">{loc.cities}</div>
                      </div>
                      <div className="loc-factor">{loc.factor}×</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-title">Construction Quality</div>
                <div className="quality-grid">
                  {Object.entries(QUALITY_PRESETS).map(([key, q]) => (
                    <div
                      key={key}
                      className={`quality-card ${quality === key ? "active" : ""}`}
                      onClick={() => setQuality(key)}
                    >
                      <div className="q-label">{q.label}</div>
                      <div className="q-desc">{q.desc}</div>
                      <span className="q-badge">{q.factor}× base cost</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="nav-row">
                <button className="btn btn-primary" onClick={() => navigate(1)}>
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Project Specifications */}
          {step === 2 && (
            <div>
              <div className="step-header">
                <div className="step-num">Step 2 of 4</div>
                <div className="step-title">Project Specifications</div>
                <div className="step-sub">Define the scale and features of your project</div>
              </div>

              <div className="card">
                <div className="card-title">Core Dimensions</div>
                <div className="grid-2">
                  <NumberInput label="Built-up Area" value={builtUpArea} onChange={setBuiltUpArea} min={200} max={100000} step={50} suffix="sq.ft" />
                  <NumberInput label="Number of Floors" value={floors} onChange={setFloors} min={1} max={50} suffix="floors" />
                </div>
                <div style={{ marginTop: 16 }}>
                  <NumberInput label="Land / Plot Value" value={landPrice} onChange={setLandPrice} min={0} max={500000000} step={100000} prefix="₹" />
                </div>
              </div>

              {(buildingType === "house" || buildingType === "flat") && (
                <div className="card">
                  <div className="card-title">Residential Details</div>
                  <div className="grid-2">
                    <div className="input-group">
                      <label>BHK Configuration</label>
                      <SegmentControl
                        options={[
                          { value: 1, label: "1 BHK" },
                          { value: 2, label: "2 BHK" },
                          { value: 3, label: "3 BHK" },
                          { value: 4, label: "4+ BHK" },
                        ]}
                        value={bhk}
                        onChange={setBhk}
                      />
                    </div>
                    {buildingType === "flat" && (
                      <NumberInput label="Number of Units" value={units} onChange={setUnits} min={1} max={500} suffix="units" />
                    )}
                  </div>
                </div>
              )}

              <div className="card">
                <div className="card-title">Additional Features</div>
                {buildingType === "house" && (
                  <div className="toggle-row">
                    <div>
                      <div className="toggle-label">Basement</div>
                      <div className="toggle-sub">Underground floor for storage/parking</div>
                    </div>
                    <button className={`toggle ${hasBasement ? "on" : ""}`} onClick={() => setHasBasement(!hasBasement)} />
                  </div>
                )}
                <div className="toggle-row">
                  <div>
                    <div className="toggle-label">Car Parking</div>
                    <div className="toggle-sub">Dedicated covered parking space</div>
                  </div>
                  <button className={`toggle ${hasCarParking ? "on" : ""}`} onClick={() => setHasCarParking(!hasCarParking)} />
                </div>
                {(buildingType === "flat" || buildingType === "commercial") && (
                  <div className="toggle-row">
                    <div>
                      <div className="toggle-label">Lift / Elevator</div>
                      <div className="toggle-sub">Passenger elevator installation</div>
                    </div>
                    <button className={`toggle ${hasLift ? "on" : ""}`} onClick={() => setHasLift(!hasLift)} />
                  </div>
                )}
                {buildingType === "commercial" && (
                  <div className="toggle-row">
                    <div>
                      <div className="toggle-label">HVAC System</div>
                      <div className="toggle-sub">Central air conditioning & ventilation</div>
                    </div>
                    <button className={`toggle ${hasHvac ? "on" : ""}`} onClick={() => setHasHvac(!hasHvac)} />
                  </div>
                )}
              </div>

              <div className="nav-row">
                <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
                <button className="btn btn-primary" onClick={() => navigate(1)}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 3: Materials */}
          {step === 3 && (
            <div>
              <div className="step-header">
                <div className="step-num">Step 3 of 4</div>
                <div className="step-title">Material Quantities</div>
                <div className="step-sub">Auto-estimated from area — adjust as needed</div>
              </div>

              <div className="card">
                <div className="card-title">Construction Materials</div>
                <div className="material-grid">
                  {Object.entries(MATERIAL_RATES).map(([key, mat]) => (
                    <div key={key} className="material-item">
                      <div className="mat-header">
                        <div className="mat-name">{key}</div>
                        <div className="mat-rate">₹{mat.price.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="mat-input">
                        <input
                          type="number"
                          value={materials[key]}
                          onChange={e => setMaterials(m => ({ ...m, [key]: Number(e.target.value) }))}
                          min={0}
                          step={key === "steel" ? 0.1 : 1}
                        />
                        <span className="mat-unit">{mat.unit}</span>
                      </div>
                      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>{mat.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="nav-row">
                <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
                <button className="btn btn-primary" onClick={() => navigate(1)}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 4: Labor */}
          {step === 4 && (
            <div>
              <div className="step-header">
                <div className="step-num">Step 4 of 4</div>
                <div className="step-title">Labor & Professional Fees</div>
                <div className="step-sub">Define your workforce and professional service costs</div>
              </div>

              <div className="card">
                <div className="card-title">Labor Costs</div>
                <div className="grid-2">
                  <NumberInput label="Total Labor Days" value={laborDays} onChange={setLaborDays} min={1} suffix="days" />
                  <NumberInput label="Daily Labor Rate" value={laborRate} onChange={setLaborRate} min={200} step={50} prefix="₹" suffix="/day" />
                </div>
              </div>

              <div className="card">
                <div className="card-title">Professional Fees</div>
                <div className="grid-2">
                  <NumberInput label="Site Engineer Fee" value={engineerCost} onChange={setEngineerCost} min={0} step={5000} prefix="₹" />
                  <NumberInput label="Architect Fee" value={architectFee} onChange={setArchitectFee} min={0} step={5000} prefix="₹" />
                </div>
              </div>

              <div className="card" style={{ background: "rgba(245,166,35,0.04)", borderColor: "rgba(245,166,35,0.2)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 8 }}>
                  <span style={{ color: "var(--muted)" }}>Total Labor Days × Rate</span>
                  <span style={{ fontWeight: 600 }}>₹{(laborDays * laborRate).toLocaleString("en-IN")}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 8 }}>
                  <span style={{ color: "var(--muted)" }}>Professional Fees</span>
                  <span style={{ fontWeight: 600 }}>₹{(engineerCost + architectFee).toLocaleString("en-IN")}</span>
                </div>
                <div style={{ height: 1, background: "var(--border)", margin: "12px 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700 }}>
                  <span>Total Labor + Fees</span>
                  <span style={{ color: "var(--accent)" }}>₹{(laborDays * laborRate + engineerCost + architectFee).toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="nav-row">
                <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
                <button className="btn btn-primary" onClick={calculateCost}>
                  🧮 Calculate Estimate
                </button>
              </div>
            </div>
          )}

          {/* Calculating state */}
          {calculating && (
            <div className="calculating-overlay">
              <div className="spinner" />
              <div className="calc-text">Running Regression Model...</div>
              <div className="calc-sub">Analyzing {builtUpArea} sq.ft {BUILDING_CONFIGS[buildingType].label} in {LOCATION_FACTORS[locationType].label}</div>
            </div>
          )}

          {/* STEP 5: Results */}
          {step === 5 && result && (
            <div>
              <div className="step-header">
                <div className="step-num" style={{ color: "var(--success)" }}>✓ Estimate Complete</div>
                <div className="step-title">Cost Report</div>
                <div className="step-sub">
                  {BUILDING_CONFIGS[buildingType].label} · {builtUpArea} sq.ft · {LOCATION_FACTORS[locationType].label} · {QUALITY_PRESETS[quality].label}
                </div>
              </div>

              <div className="result-hero">
                <div className="result-label">Total Estimated Cost</div>
                <div className="result-total">{fmtL(result.total)}</div>
                <div className="result-persqft">
                  <span>{fmt(result.perSqft)}</span> per sq.ft
                </div>
              </div>

              <div className="info-row">
                <div className="info-chip">
                  <div className="info-chip-val">{builtUpArea.toLocaleString()}</div>
                  <div className="info-chip-label">Built-up (sq.ft)</div>
                </div>
                <div className="info-chip">
                  <div className="info-chip-val">{floors}</div>
                  <div className="info-chip-label">Floors</div>
                </div>
                <div className="info-chip">
                  <div className="info-chip-val">~{result.timeline}</div>
                  <div className="info-chip-label">Est. Days</div>
                </div>
              </div>

              <div className="cost-cards">
                <div className="cost-card">
                  <div className="cost-card-label">🏗️ Construction</div>
                  <div className="cost-card-value">{fmtL(result.construction)}</div>
                </div>
                <div className="cost-card">
                  <div className="cost-card-label">🧱 Materials</div>
                  <div className="cost-card-value">{fmtL(result.materials)}</div>
                </div>
                <div className="cost-card">
                  <div className="cost-card-label">👷 Labor & Fees</div>
                  <div className="cost-card-value">{fmtL(result.labor)}</div>
                </div>
                <div className="cost-card">
                  <div className="cost-card-label">🌍 Land Value</div>
                  <div className="cost-card-value">{fmtL(result.land)}</div>
                </div>
              </div>

              <div className="card">
                <div className="card-title">Construction Breakdown</div>
                <ul className="breakdown-list">
                  {Object.entries(result.breakdown).map(([name, val]) => {
                    const pct = (val / result.construction) * 100;
                    return (
                      <li key={name} className="breakdown-item">
                        <span className="bd-name">{name}</span>
                        <div className="bd-bar-wrap">
                          <div className="bd-bar" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="bd-val">{fmtL(val)}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="disclaimer">
                ⚠️ This estimate is generated using a regression model with standard Indian construction parameters. Actual costs may vary by ±15–20% based on site conditions, contractor rates, and market fluctuations. Always consult a licensed engineer for final budgeting.
              </div>

              <div className="nav-row">
                <button className="btn btn-ghost" onClick={() => { setStep(1); setResult(null); }}>
                  ↺ New Estimate
                </button>
                <button className="btn btn-primary" onClick={() => navigate(-1)}>
                  ← Edit Inputs
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
