import { useState } from "react";
import { StripeMeshGradient, StripeMeshGradientPresets } from "./effects";
import "./App.css";

type PresetName = keyof typeof StripeMeshGradientPresets;

function App() {
  const [activePreset, setActivePreset] = useState<PresetName>("stripeClassic");
  const [speed, setSpeed] = useState(0.8);
  const [amplitude, setAmplitude] = useState(320);
  const [density, setDensity] = useState(0.06);
  const [animate, setAnimate] = useState(true);
  const [blur, setBlur] = useState(0);

  const presetColors = StripeMeshGradientPresets[activePreset];

  return (
    <div className="app">
      {/* Full-screen effect background */}
      <div className="effect-container">
        <StripeMeshGradient
          {...presetColors}
          speed={speed}
          amplitude={amplitude}
          density={density}
          animate={animate}
          blur={blur}
        />
      </div>

      {/* Controls panel */}
      <div className="controls-panel">
        <h1>FramerFX</h1>
        <h2>StripeMeshGradient</h2>

        <div className="control-group">
          <label>Preset</label>
          <div className="preset-buttons">
            {(Object.keys(StripeMeshGradientPresets) as PresetName[]).map((preset) => (
              <button
                key={preset}
                className={`preset-button ${activePreset === preset ? "active" : ""}`}
                onClick={() => setActivePreset(preset)}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label>
            Speed: {speed.toFixed(1)}
          </label>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label>
            Amplitude: {amplitude}
          </label>
          <input
            type="range"
            min="100"
            max="500"
            step="10"
            value={amplitude}
            onChange={(e) => setAmplitude(parseInt(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label>
            Density: {density.toFixed(2)}
          </label>
          <input
            type="range"
            min="0.01"
            max="0.2"
            step="0.01"
            value={density}
            onChange={(e) => setDensity(parseFloat(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label>
            Blur: {blur}px
          </label>
          <input
            type="range"
            min="0"
            max="20"
            step="1"
            value={blur}
            onChange={(e) => setBlur(parseInt(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={animate}
              onChange={(e) => setAnimate(e.target.checked)}
            />
            Animate
          </label>
        </div>

        <div className="color-preview">
          <h3>Colors</h3>
          <div className="color-swatches">
            <div
              className="swatch"
              style={{ backgroundColor: presetColors.color1 }}
              title={presetColors.color1}
            />
            <div
              className="swatch"
              style={{ backgroundColor: presetColors.color2 }}
              title={presetColors.color2}
            />
            <div
              className="swatch"
              style={{ backgroundColor: presetColors.color3 }}
              title={presetColors.color3}
            />
            <div
              className="swatch"
              style={{ backgroundColor: presetColors.color4 }}
              title={presetColors.color4}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
