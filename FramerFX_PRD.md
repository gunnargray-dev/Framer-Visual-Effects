# FramerFX — Visual Effects Component Pack PRD

## Product Overview

### Vision
A premium collection of shader-based visual effects components for Framer, delivering the visual sophistication of sites like Stripe, Linear, and Vercel — without writing code.

### Product Name
**FramerFX** — "Framer Effects" abbreviated, signals premium quality

### Positioning Statement
For designers and Framer users who want stunning visual effects (animated gradients, glass, particles, interactive backgrounds) without learning WebGL or shader programming. Unlike the generic CSS-based effects flooding the marketplace, FramerFX delivers GPU-accelerated, production-quality visuals that look like they belong on a $50M startup's landing page.

### Differentiation
1. **Shader-based quality** — WebGL/Canvas effects that CSS can't replicate
2. **Performance-first** — GPU-accelerated, 60fps, respects reduced-motion
3. **Designer-friendly controls** — Intuitive props, no code knowledge required
4. **Cohesive system** — Effects designed to work together (grain over gradients, glow with particles)
5. **From a designer who ships** — Built by someone who understands both aesthetics and production constraints

---

## Target Users

### Primary: Framer Designers
- **Profile**: Freelancers and agency designers building client sites in Framer
- **Pain points**: Want premium effects but can't code shaders, existing options look amateur
- **Key needs**: Drop-in components, easy customization, professional output
- **Price sensitivity**: Moderate ($49-99 acceptable for quality)

### Secondary: Startup Founders & Marketers
- **Profile**: Non-technical founders building landing pages, marketing teams
- **Pain points**: Want their site to look as good as Stripe/Linear without hiring developers
- **Key needs**: Templates and components that "just work"
- **Price tolerance**: Higher ($99-149 if it saves hiring a dev)

### Tertiary: Developers Using Framer
- **Profile**: Developers who use Framer for rapid prototyping or production sites
- **Pain points**: Could code these but don't want to spend the time
- **Key needs**: Well-architected components, clean code, customization options
- **Price tolerance**: Moderate (values time savings)

---

## Technical Architecture

### Rendering Approach

Each effect category uses the optimal rendering technology:

| Category | Technology | Rationale |
|----------|------------|-----------|
| Mesh Gradients | WebGL (Three.js or vanilla) | Required for smooth color blending and noise |
| Noise/Grain | WebGL fragment shaders | GPU-accelerated noise generation |
| Blur/Glass | CSS filters + backdrop-filter | Native browser support, performant |
| Particles | Canvas 2D or WebGL | Depends on particle count and complexity |
| Cursor Effects | CSS + JS events | Lightweight, responsive |

### Framer Component Structure

Each effect is a **code component** with this structure:

```
/FramerFX
  /components
    /gradients
      StripeMeshGradient.tsx
      AuroraBackground.tsx
      LiquidGradient.tsx
      ...
    /noise
      AnimatedGrain.tsx
      PerlinNoiseFlow.tsx
      ...
    /glass
      FrostedGlass.tsx
      ...
    /particles
      Starfield.tsx
      FloatingParticles.tsx
      ...
    /cursor
      CursorGlow.tsx
      CursorRipple.tsx
      ...
  /lib
    /shaders
      noise.glsl
      gradient.glsl
      ...
    /utils
      webgl.ts
      animation.ts
      color.ts
```

### Performance Requirements

- **Frame rate**: 60fps on modern devices, graceful degradation on older
- **CPU usage**: < 5% idle, < 15% during animation
- **Memory**: < 50MB per effect
- **Load time**: < 100ms to first render
- **Accessibility**: Respects `prefers-reduced-motion`
- **Mobile**: All effects must work on iOS Safari and Chrome Android

### Framer-Specific Considerations

1. **Property Controls**: Use Framer's `addPropertyControls` for all customization
2. **Responsive**: Effects must scale with container, not fixed dimensions
3. **Dark/Light Mode**: Provide presets or auto-detect where relevant
4. **SSR Safe**: Handle server-side rendering gracefully (no window/document errors)
5. **Remix-Friendly**: Components should be self-contained, no external dependencies that break on remix

---

## Effect Specifications

### Category 1: Mesh & Flow Gradients

---

#### 1.1 StripeMeshGradient

**Description**: The iconic animated mesh gradient popularized by Stripe. Smooth, flowing color transitions using WebGL noise functions.

**Visual Reference**: stripe.com homepage, whatamesh.vercel.app

**Technical Approach**:
- WebGL fragment shader with simplex noise
- 4 color stops blended via noise functions
- Animated time uniform for movement
- Canvas element sized to container

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `color1` | Color | `#a960ee` | First gradient color |
| `color2` | Color | `#ff333d` | Second gradient color |
| `color3` | Color | `#90e0ff` | Third gradient color |
| `color4` | Color | `#ffcb57` | Fourth gradient color |
| `speed` | Number (0.1-2) | `0.8` | Animation speed multiplier |
| `amplitude` | Number (100-500) | `320` | Wave amplitude (how "wavy") |
| `density` | Number (0.01-0.2) | `0.06` | Mesh density (detail level) |
| `seed` | Number | `0` | Random seed for variation |
| `animate` | Boolean | `true` | Enable/disable animation |
| `blur` | Number (0-20) | `0` | Optional blur overlay |

**Property Controls**:
```typescript
addPropertyControls(StripeMeshGradient, {
  color1: { type: ControlType.Color, title: "Color 1", defaultValue: "#a960ee" },
  color2: { type: ControlType.Color, title: "Color 2", defaultValue: "#ff333d" },
  color3: { type: ControlType.Color, title: "Color 3", defaultValue: "#90e0ff" },
  color4: { type: ControlType.Color, title: "Color 4", defaultValue: "#ffcb57" },
  speed: { type: ControlType.Number, title: "Speed", min: 0.1, max: 2, step: 0.1, defaultValue: 0.8 },
  amplitude: { type: ControlType.Number, title: "Amplitude", min: 100, max: 500, step: 10, defaultValue: 320 },
  density: { type: ControlType.Number, title: "Density", min: 0.01, max: 0.2, step: 0.01, defaultValue: 0.06 },
  seed: { type: ControlType.Number, title: "Seed", min: 0, max: 100, step: 1, defaultValue: 0 },
  animate: { type: ControlType.Boolean, title: "Animate", defaultValue: true },
  blur: { type: ControlType.Number, title: "Blur", min: 0, max: 20, step: 1, defaultValue: 0 },
})
```

**Presets** (via Framer variants):
- Stripe Classic: Purple, red, cyan, yellow
- Ocean: Deep blue, teal, seafoam, white
- Sunset: Orange, pink, purple, dark blue
- Forest: Dark green, lime, teal, cream
- Monochrome: Black, dark gray, light gray, white

**Implementation Notes**:
- Use the proven Stripe gradient.js approach (MiniGL pattern)
- Canvas should be absolutely positioned within container
- Handle resize with ResizeObserver
- Pause animation when not in viewport (IntersectionObserver)
- Fallback to static gradient image if WebGL unavailable

---

#### 1.2 AuroraBackground

**Description**: Northern lights inspired flowing colors with vertical wave movement. More ethereal and organic than mesh gradient.

**Visual Reference**: Aurora borealis, Vercel's dark backgrounds

**Technical Approach**:
- WebGL with layered noise functions
- Vertical wave distortion
- Color bands that shift and blend
- Optional stars overlay

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `colorTop` | Color | `#0f0f23` | Background color (top) |
| `colorBottom` | Color | `#1a1a2e` | Background color (bottom) |
| `auroraColor1` | Color | `#00ff87` | Primary aurora color |
| `auroraColor2` | Color | `#60efff` | Secondary aurora color |
| `auroraColor3` | Color | `#ff00ff` | Tertiary aurora color (optional) |
| `speed` | Number (0.1-2) | `0.5` | Animation speed |
| `intensity` | Number (0.1-1) | `0.6` | Aurora brightness/opacity |
| `waviness` | Number (1-10) | `5` | How wavy the aurora bands are |
| `showStars` | Boolean | `true` | Show star particles |
| `starCount` | Number (50-500) | `150` | Number of stars if enabled |

**Property Controls**:
```typescript
addPropertyControls(AuroraBackground, {
  colorTop: { type: ControlType.Color, title: "Background Top", defaultValue: "#0f0f23" },
  colorBottom: { type: ControlType.Color, title: "Background Bottom", defaultValue: "#1a1a2e" },
  auroraColor1: { type: ControlType.Color, title: "Aurora 1", defaultValue: "#00ff87" },
  auroraColor2: { type: ControlType.Color, title: "Aurora 2", defaultValue: "#60efff" },
  auroraColor3: { type: ControlType.Color, title: "Aurora 3", defaultValue: "#ff00ff" },
  speed: { type: ControlType.Number, title: "Speed", min: 0.1, max: 2, step: 0.1, defaultValue: 0.5 },
  intensity: { type: ControlType.Number, title: "Intensity", min: 0.1, max: 1, step: 0.1, defaultValue: 0.6 },
  waviness: { type: ControlType.Number, title: "Waviness", min: 1, max: 10, step: 1, defaultValue: 5 },
  showStars: { type: ControlType.Boolean, title: "Show Stars", defaultValue: true },
  starCount: { type: ControlType.Number, title: "Star Count", min: 50, max: 500, step: 10, defaultValue: 150, hidden: (props) => !props.showStars },
})
```

**Presets**:
- Northern Classic: Green/cyan aurora on dark blue
- Cosmic: Pink/purple aurora on black
- Ice: White/blue aurora on deep navy
- Fire: Orange/red aurora on dark purple

---

#### 1.3 LiquidGradient

**Description**: Slow, organic blob-like color movement. Like lava lamp meets gradient.

**Visual Reference**: Lava lamps, iOS dynamic wallpapers

**Technical Approach**:
- WebGL with metaball-style blending
- Multiple color "blobs" that drift and merge
- Smooth interpolation between positions

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `colors` | Color[] | `["#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4"]` | Array of blob colors (2-6) |
| `backgroundColor` | Color | `#1a1a2e` | Base background color |
| `speed` | Number (0.1-2) | `0.3` | Movement speed |
| `blobSize` | Number (0.2-0.8) | `0.4` | Size of color blobs (relative) |
| `blobCount` | Number (2-6) | `4` | Number of blobs |
| `softness` | Number (0.1-1) | `0.5` | Edge softness of blobs |
| `animate` | Boolean | `true` | Enable animation |

**Property Controls**:
```typescript
addPropertyControls(LiquidGradient, {
  colors: { 
    type: ControlType.Array, 
    title: "Colors",
    control: { type: ControlType.Color },
    defaultValue: ["#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4"],
    maxCount: 6,
  },
  backgroundColor: { type: ControlType.Color, title: "Background", defaultValue: "#1a1a2e" },
  speed: { type: ControlType.Number, title: "Speed", min: 0.1, max: 2, step: 0.1, defaultValue: 0.3 },
  blobSize: { type: ControlType.Number, title: "Blob Size", min: 0.2, max: 0.8, step: 0.05, defaultValue: 0.4 },
  blobCount: { type: ControlType.Number, title: "Blob Count", min: 2, max: 6, step: 1, defaultValue: 4 },
  softness: { type: ControlType.Number, title: "Softness", min: 0.1, max: 1, step: 0.1, defaultValue: 0.5 },
  animate: { type: ControlType.Boolean, title: "Animate", defaultValue: true },
})
```

---

#### 1.4 RadialPulse

**Description**: Gradient that pulses outward from center or a specified point. Great for drawing attention.

**Technical Approach**:
- CSS radial gradient with animated size
- Optional WebGL for smoother animation
- Configurable pulse origin

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `colorInner` | Color | `#6366f1` | Center color |
| `colorOuter` | Color | `#0f172a` | Edge color |
| `pulseSpeed` | Number (0.5-5) | `2` | Seconds per pulse cycle |
| `pulseScale` | Number (1.1-2) | `1.3` | How much the gradient grows |
| `originX` | Number (0-100) | `50` | Pulse origin X (percentage) |
| `originY` | Number (0-100) | `50` | Pulse origin Y (percentage) |
| `animate` | Boolean | `true` | Enable pulsing |

---

#### 1.5 ColorShift

**Description**: Smooth hue rotation across the entire canvas. Simple but effective.

**Technical Approach**:
- CSS hue-rotate filter on gradient
- Or WebGL for more control

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `baseColor` | Color | `#6366f1` | Starting color |
| `gradientType` | Enum | `"linear"` | `"linear"`, `"radial"`, `"conic"` |
| `angle` | Number (0-360) | `135` | Gradient angle (for linear) |
| `shiftSpeed` | Number (5-60) | `20` | Seconds for full hue rotation |
| `animate` | Boolean | `true` | Enable color shifting |

---

### Category 2: Noise & Texture

---

#### 2.1 AnimatedGrain

**Description**: Film grain overlay with customizable intensity and animation. Adds texture and sophistication to any background.

**Visual Reference**: Film photography, analog texture

**Technical Approach**:
- Canvas with noise generation
- Animated via requestAnimationFrame
- Blend mode overlay on parent

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `intensity` | Number (0-1) | `0.15` | Grain visibility |
| `size` | Number (1-4) | `1` | Grain particle size |
| `speed` | Number (0-1) | `0.5` | Animation speed (0 = static) |
| `color` | Color | `#ffffff` | Grain color |
| `blendMode` | Enum | `"overlay"` | CSS blend mode |
| `animate` | Boolean | `true` | Animate grain |

**Property Controls**:
```typescript
addPropertyControls(AnimatedGrain, {
  intensity: { type: ControlType.Number, title: "Intensity", min: 0, max: 1, step: 0.05, defaultValue: 0.15 },
  size: { type: ControlType.Number, title: "Size", min: 1, max: 4, step: 0.5, defaultValue: 1 },
  speed: { type: ControlType.Number, title: "Speed", min: 0, max: 1, step: 0.1, defaultValue: 0.5 },
  color: { type: ControlType.Color, title: "Color", defaultValue: "#ffffff" },
  blendMode: { 
    type: ControlType.Enum, 
    title: "Blend Mode",
    options: ["overlay", "soft-light", "multiply", "screen", "normal"],
    defaultValue: "overlay"
  },
  animate: { type: ControlType.Boolean, title: "Animate", defaultValue: true },
})
```

**Implementation Notes**:
- Generate noise texture once, animate by shifting UV coordinates
- Use CSS `pointer-events: none` so it doesn't block interaction
- Position absolute, full size of parent
- Consider using a small tiled texture for performance

---

#### 2.2 PerlinNoiseFlow

**Description**: Flowing Perlin noise pattern. Creates organic, smoke-like movement.

**Visual Reference**: Smoke, clouds, abstract art

**Technical Approach**:
- WebGL fragment shader with Perlin noise
- Animated time uniform
- Color mapping from noise values

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `colorLight` | Color | `#ffffff` | Color for high noise values |
| `colorDark` | Color | `#000000` | Color for low noise values |
| `scale` | Number (0.5-10) | `3` | Noise scale (zoom level) |
| `speed` | Number (0.1-2) | `0.5` | Flow speed |
| `complexity` | Number (1-5) | `3` | Octaves of noise (detail level) |
| `contrast` | Number (0.5-2) | `1` | Contrast between light/dark |
| `direction` | Enum | `"horizontal"` | Flow direction |
| `animate` | Boolean | `true` | Enable flow animation |

**Property Controls**:
```typescript
addPropertyControls(PerlinNoiseFlow, {
  colorLight: { type: ControlType.Color, title: "Light Color", defaultValue: "#ffffff" },
  colorDark: { type: ControlType.Color, title: "Dark Color", defaultValue: "#000000" },
  scale: { type: ControlType.Number, title: "Scale", min: 0.5, max: 10, step: 0.5, defaultValue: 3 },
  speed: { type: ControlType.Number, title: "Speed", min: 0.1, max: 2, step: 0.1, defaultValue: 0.5 },
  complexity: { type: ControlType.Number, title: "Complexity", min: 1, max: 5, step: 1, defaultValue: 3 },
  contrast: { type: ControlType.Number, title: "Contrast", min: 0.5, max: 2, step: 0.1, defaultValue: 1 },
  direction: { 
    type: ControlType.Enum, 
    title: "Direction",
    options: ["horizontal", "vertical", "diagonal", "radial"],
    defaultValue: "horizontal"
  },
  animate: { type: ControlType.Boolean, title: "Animate", defaultValue: true },
})
```

---

#### 2.3 StaticGrain

**Description**: Simple, non-animated noise texture. Lighter weight than AnimatedGrain.

**Technical Approach**:
- SVG filter with feTurbulence
- Or pre-generated PNG texture
- CSS background-image

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `intensity` | Number (0-1) | `0.1` | Grain visibility |
| `size` | Number (0.5-3) | `1` | Grain size |
| `color` | Color | `#808080` | Grain color |
| `blendMode` | Enum | `"overlay"` | CSS blend mode |

---

#### 2.4 NoiseGradient

**Description**: Gradient with integrated noise texture for a more organic look.

**Technical Approach**:
- Combine gradient shader with noise
- Single WebGL render pass

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `colorStart` | Color | `#1a1a2e` | Gradient start |
| `colorEnd` | Color | `#16213e` | Gradient end |
| `angle` | Number (0-360) | `180` | Gradient angle |
| `noiseIntensity` | Number (0-0.5) | `0.15` | Noise amount |
| `noiseScale` | Number (1-10) | `4` | Noise detail level |
| `animate` | Boolean | `false` | Animate noise |
| `animationSpeed` | Number (0.1-1) | `0.3` | If animated, speed |

---

### Category 3: Blur & Glass

---

#### 3.1 FrostedGlass

**Description**: Realistic frosted glass effect with blur and optional tint.

**Visual Reference**: iOS glassmorphism, macOS translucency

**Technical Approach**:
- CSS backdrop-filter: blur()
- Optional color overlay
- Border for glass edge effect

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `blur` | Number (4-40) | `16` | Blur amount in pixels |
| `tintColor` | Color | `#ffffff` | Glass tint color |
| `tintOpacity` | Number (0-0.5) | `0.1` | Tint strength |
| `saturation` | Number (0.5-2) | `1.2` | Color saturation boost |
| `borderColor` | Color | `#ffffff` | Border color |
| `borderOpacity` | Number (0-0.5) | `0.2` | Border visibility |
| `borderWidth` | Number (0-2) | `1` | Border thickness |
| `borderRadius` | Number (0-32) | `16` | Corner radius |

**Property Controls**:
```typescript
addPropertyControls(FrostedGlass, {
  blur: { type: ControlType.Number, title: "Blur", min: 4, max: 40, step: 2, defaultValue: 16 },
  tintColor: { type: ControlType.Color, title: "Tint Color", defaultValue: "#ffffff" },
  tintOpacity: { type: ControlType.Number, title: "Tint Opacity", min: 0, max: 0.5, step: 0.05, defaultValue: 0.1 },
  saturation: { type: ControlType.Number, title: "Saturation", min: 0.5, max: 2, step: 0.1, defaultValue: 1.2 },
  borderColor: { type: ControlType.Color, title: "Border Color", defaultValue: "#ffffff" },
  borderOpacity: { type: ControlType.Number, title: "Border Opacity", min: 0, max: 0.5, step: 0.05, defaultValue: 0.2 },
  borderWidth: { type: ControlType.Number, title: "Border Width", min: 0, max: 2, step: 0.5, defaultValue: 1 },
  borderRadius: { type: ControlType.Number, title: "Border Radius", min: 0, max: 32, step: 4, defaultValue: 16 },
})
```

**Implementation Notes**:
- Use `backdrop-filter: blur() saturate()` as primary
- Add pseudo-element for border glow
- Consider fallback for browsers without backdrop-filter support

---

#### 3.2 ProgressiveBlur

**Description**: Blur that increases toward edges. Creates depth effect.

**Technical Approach**:
- Multiple layered elements with varying blur
- Mask gradient to control blur distribution
- Or WebGL for smooth gradient blur

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `maxBlur` | Number (4-40) | `20` | Maximum blur at edges |
| `direction` | Enum | `"bottom"` | Where blur is strongest |
| `spread` | Number (0.2-0.8) | `0.5` | How far blur extends |
| `falloff` | Enum | `"linear"` | `"linear"`, `"ease"`, `"sharp"` |

---

#### 3.3 GlassCard

**Description**: Pre-styled card with glass effect, borders, and shadow.

**Technical Approach**:
- Combines FrostedGlass with card styling
- Includes content slot for children

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `blur` | Number (8-32) | `20` | Glass blur |
| `tint` | Color | `#ffffff` | Glass tint |
| `tintOpacity` | Number (0-0.3) | `0.1` | Tint strength |
| `borderRadius` | Number (8-32) | `20` | Corner radius |
| `padding` | Number (16-48) | `24` | Internal padding |
| `shadow` | Boolean | `true` | Show drop shadow |
| `shadowColor` | Color | `#000000` | Shadow color |
| `shadowOpacity` | Number (0-0.5) | `0.1` | Shadow strength |

---

#### 3.4 DepthBlur

**Description**: Simulated depth-of-field effect. Foreground sharp, background blurred.

**Technical Approach**:
- Multiple blur layers with masks
- Z-index based blur assignment
- Or WebGL depth simulation

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `focalPoint` | Number (0-100) | `30` | Where focus is (percentage from top) |
| `focalRange` | Number (10-50) | `20` | Size of focused area |
| `maxBlur` | Number (4-20) | `10` | Blur outside focal range |
| `falloff` | Enum | `"smooth"` | `"smooth"`, `"sharp"` |

---

### Category 4: Particles & Fields

---

#### 4.1 Starfield

**Description**: Parallax star background with depth. Classic space effect.

**Visual Reference**: Space backgrounds, parallax scrolling

**Technical Approach**:
- Canvas 2D for performance
- Multiple layers at different speeds
- Optional twinkle animation

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `starCount` | Number (50-500) | `200` | Number of stars |
| `starColor` | Color | `#ffffff` | Star color |
| `backgroundColor` | Color | `#0a0a0f` | Background color |
| `speed` | Number (0-2) | `0.5` | Movement speed |
| `direction` | Enum | `"up"` | `"up"`, `"down"`, `"left"`, `"right"` |
| `depth` | Number (1-5) | `3` | Number of parallax layers |
| `twinkle` | Boolean | `true` | Stars twinkle |
| `twinkleSpeed` | Number (0.5-3) | `1` | Twinkle speed |
| `maxStarSize` | Number (1-4) | `2` | Largest star size |

**Property Controls**:
```typescript
addPropertyControls(Starfield, {
  starCount: { type: ControlType.Number, title: "Star Count", min: 50, max: 500, step: 25, defaultValue: 200 },
  starColor: { type: ControlType.Color, title: "Star Color", defaultValue: "#ffffff" },
  backgroundColor: { type: ControlType.Color, title: "Background", defaultValue: "#0a0a0f" },
  speed: { type: ControlType.Number, title: "Speed", min: 0, max: 2, step: 0.1, defaultValue: 0.5 },
  direction: { 
    type: ControlType.Enum, 
    title: "Direction",
    options: ["up", "down", "left", "right"],
    defaultValue: "up"
  },
  depth: { type: ControlType.Number, title: "Depth Layers", min: 1, max: 5, step: 1, defaultValue: 3 },
  twinkle: { type: ControlType.Boolean, title: "Twinkle", defaultValue: true },
  twinkleSpeed: { type: ControlType.Number, title: "Twinkle Speed", min: 0.5, max: 3, step: 0.5, defaultValue: 1, hidden: (props) => !props.twinkle },
  maxStarSize: { type: ControlType.Number, title: "Max Star Size", min: 1, max: 4, step: 0.5, defaultValue: 2 },
})
```

---

#### 4.2 FloatingParticles

**Description**: Gentle ambient particles floating upward or in random directions. Adds life without distraction.

**Visual Reference**: Dust in sunlight, bubbles

**Technical Approach**:
- Canvas 2D
- Simple physics (velocity, slight randomness)
- Fade in/out at edges

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `particleCount` | Number (20-200) | `50` | Number of particles |
| `particleColor` | Color | `#ffffff` | Particle color |
| `particleSize` | Number (2-10) | `4` | Particle diameter |
| `sizeVariation` | Number (0-1) | `0.5` | Size randomness |
| `speed` | Number (0.1-2) | `0.5` | Movement speed |
| `direction` | Enum | `"up"` | Primary direction |
| `spread` | Number (0-1) | `0.3` | Horizontal drift amount |
| `opacity` | Number (0.1-1) | `0.6` | Particle opacity |
| `opacityVariation` | Number (0-0.5) | `0.2` | Opacity randomness |
| `blur` | Number (0-4) | `0` | Particle blur (depth effect) |

**Property Controls**:
```typescript
addPropertyControls(FloatingParticles, {
  particleCount: { type: ControlType.Number, title: "Count", min: 20, max: 200, step: 10, defaultValue: 50 },
  particleColor: { type: ControlType.Color, title: "Color", defaultValue: "#ffffff" },
  particleSize: { type: ControlType.Number, title: "Size", min: 2, max: 10, step: 1, defaultValue: 4 },
  sizeVariation: { type: ControlType.Number, title: "Size Variation", min: 0, max: 1, step: 0.1, defaultValue: 0.5 },
  speed: { type: ControlType.Number, title: "Speed", min: 0.1, max: 2, step: 0.1, defaultValue: 0.5 },
  direction: { 
    type: ControlType.Enum, 
    title: "Direction",
    options: ["up", "down", "random"],
    defaultValue: "up"
  },
  spread: { type: ControlType.Number, title: "Spread", min: 0, max: 1, step: 0.1, defaultValue: 0.3 },
  opacity: { type: ControlType.Number, title: "Opacity", min: 0.1, max: 1, step: 0.1, defaultValue: 0.6 },
  opacityVariation: { type: ControlType.Number, title: "Opacity Variation", min: 0, max: 0.5, step: 0.1, defaultValue: 0.2 },
  blur: { type: ControlType.Number, title: "Blur", min: 0, max: 4, step: 0.5, defaultValue: 0 },
})
```

---

#### 4.3 ConnectedDots

**Description**: Particles with connecting lines when close to each other. Classic "network" effect.

**Visual Reference**: Tech company backgrounds, network visualizations

**Technical Approach**:
- Canvas 2D
- Distance-based line drawing
- Line opacity based on proximity

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `particleCount` | Number (20-150) | `60` | Number of dots |
| `particleColor` | Color | `#ffffff` | Dot color |
| `lineColor` | Color | `#ffffff` | Connection line color |
| `particleSize` | Number (2-6) | `3` | Dot size |
| `lineWidth` | Number (0.5-2) | `1` | Line thickness |
| `connectionDistance` | Number (50-200) | `100` | Max distance for connections |
| `speed` | Number (0.1-1) | `0.3` | Dot movement speed |
| `interactive` | Boolean | `true` | Dots react to cursor |
| `interactionRadius` | Number (50-200) | `100` | Cursor influence area |

---

#### 4.4 GravityWells

**Description**: Particles attracted to specified points, creating dynamic clusters.

**Technical Approach**:
- Canvas 2D or WebGL for many particles
- Physics simulation with attraction forces
- Multiple configurable "wells"

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `particleCount` | Number (50-500) | `200` | Number of particles |
| `particleColor` | Color | `#6366f1` | Particle color |
| `wellCount` | Number (1-5) | `3` | Number of gravity wells |
| `wellStrength` | Number (0.1-2) | `0.5` | Attraction force |
| `particleSize` | Number (1-4) | `2` | Particle size |
| `friction` | Number (0.9-0.99) | `0.97` | Movement dampening |
| `interactive` | Boolean | `true` | Cursor acts as a well |

---

### Category 5: Cursor & Interactive

---

#### 5.1 CursorGlow

**Description**: Soft light that follows the cursor. Subtle but engaging.

**Visual Reference**: Spotlight effect, hover highlights

**Technical Approach**:
- CSS radial gradient positioned via JS
- Or pseudo-element with transform
- Smooth transition for natural feel

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `glowColor` | Color | `#6366f1` | Glow color |
| `glowSize` | Number (100-500) | `300` | Glow diameter |
| `intensity` | Number (0.1-0.5) | `0.2` | Glow opacity |
| `blur` | Number (20-100) | `60` | Glow softness |
| `smoothing` | Number (0.05-0.3) | `0.1` | Movement smoothing (higher = laggier) |
| `blendMode` | Enum | `"normal"` | CSS blend mode |

**Property Controls**:
```typescript
addPropertyControls(CursorGlow, {
  glowColor: { type: ControlType.Color, title: "Color", defaultValue: "#6366f1" },
  glowSize: { type: ControlType.Number, title: "Size", min: 100, max: 500, step: 25, defaultValue: 300 },
  intensity: { type: ControlType.Number, title: "Intensity", min: 0.1, max: 0.5, step: 0.05, defaultValue: 0.2 },
  blur: { type: ControlType.Number, title: "Blur", min: 20, max: 100, step: 10, defaultValue: 60 },
  smoothing: { type: ControlType.Number, title: "Smoothing", min: 0.05, max: 0.3, step: 0.05, defaultValue: 0.1 },
  blendMode: { 
    type: ControlType.Enum, 
    title: "Blend Mode",
    options: ["normal", "screen", "overlay", "soft-light"],
    defaultValue: "normal"
  },
})
```

**Implementation Notes**:
- Use `pointer-events: none`
- Track mouse position with `mousemove`
- Apply easing/smoothing for natural feel
- Consider touch support (follow last touch point)

---

#### 5.2 CursorRipple

**Description**: Ripple effect on click. Satisfying micro-interaction.

**Visual Reference**: Material Design ripples, water drops

**Technical Approach**:
- CSS animations triggered on click
- Create element at click position
- Animate scale and opacity
- Remove after animation completes

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `rippleColor` | Color | `#ffffff` | Ripple color |
| `maxSize` | Number (100-500) | `200` | Maximum ripple diameter |
| `duration` | Number (0.3-1.5) | `0.6` | Animation duration (seconds) |
| `opacity` | Number (0.1-0.5) | `0.3` | Initial ripple opacity |
| `easing` | Enum | `"ease-out"` | Animation easing |

**Property Controls**:
```typescript
addPropertyControls(CursorRipple, {
  rippleColor: { type: ControlType.Color, title: "Color", defaultValue: "#ffffff" },
  maxSize: { type: ControlType.Number, title: "Max Size", min: 100, max: 500, step: 25, defaultValue: 200 },
  duration: { type: ControlType.Number, title: "Duration", min: 0.3, max: 1.5, step: 0.1, defaultValue: 0.6 },
  opacity: { type: ControlType.Number, title: "Opacity", min: 0.1, max: 0.5, step: 0.05, defaultValue: 0.3 },
  easing: { 
    type: ControlType.Enum, 
    title: "Easing",
    options: ["ease-out", "ease-in-out", "linear"],
    defaultValue: "ease-out"
  },
})
```

---

#### 5.3 CursorTrail

**Description**: Fading trail following cursor movement.

**Technical Approach**:
- Array of previous positions
- Render with decreasing opacity
- Canvas or DOM elements

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `trailColor` | Color | `#6366f1` | Trail color |
| `trailLength` | Number (5-30) | `15` | Number of trail segments |
| `segmentSize` | Number (4-20) | `10` | Size of trail dots |
| `fadeRate` | Number (0.5-0.95) | `0.8` | How quickly trail fades |
| `smoothing` | Number (0.1-0.5) | `0.2` | Movement smoothing |

---

#### 5.4 MagneticDistortion

**Description**: Content warps/distorts toward cursor position.

**Technical Approach**:
- WebGL with displacement shader
- Or CSS transforms on grid of elements

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `strength` | Number (0.1-1) | `0.3` | Distortion intensity |
| `radius` | Number (100-400) | `200` | Effect radius from cursor |
| `smoothing` | Number (0.05-0.3) | `0.1` | Movement smoothing |

---

### Category 6: Special Effects

---

#### 6.1 ChromaticAberration

**Description**: RGB color split effect, especially at edges or around cursor.

**Technical Approach**:
- Canvas with separate R, G, B draws offset
- Or WebGL shader

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `offset` | Number (2-20) | `5` | RGB separation distance |
| `angle` | Number (0-360) | `45` | Direction of separation |
| `intensity` | Number (0.5-1) | `1` | Effect strength |
| `edgesOnly` | Boolean | `true` | Only apply at edges |
| `animated` | Boolean | `false` | Animate the offset |
| `animationSpeed` | Number (0.5-3) | `1` | If animated, speed |

---

#### 6.2 GlitchOverlay

**Description**: Subtle digital glitch effect. RGB shifts and slice offsets.

**Technical Approach**:
- CSS clip-path with keyframe animation
- Random slice offsets
- RGB channel shifts

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `intensity` | Number (0.1-1) | `0.3` | Glitch severity |
| `frequency` | Number (1-10) | `3` | How often glitches occur |
| `duration` | Number (0.05-0.3) | `0.1` | Glitch duration |
| `colorShift` | Boolean | `true` | Include RGB shifts |
| `slices` | Boolean | `true` | Include slice offsets |
| `continuous` | Boolean | `false` | Constant glitching vs. intermittent |

---

#### 6.3 ScanLines

**Description**: Retro CRT monitor scanline effect.

**Technical Approach**:
- CSS repeating gradient
- Optional animation for scroll effect

**Props**:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `lineColor` | Color | `#000000` | Scanline color |
| `lineOpacity` | Number (0.05-0.3) | `0.1` | Line visibility |
| `lineSpacing` | Number (2-8) | `4` | Pixels between lines |
| `lineWidth` | Number (1-3) | `1` | Line thickness |
| `animate` | Boolean | `false` | Scrolling animation |
| `animationSpeed` | Number (0.5-3) | `1` | Scroll speed |

---

## Build Priorities

### MVP (Version 1.0) — 12 Effects

**Goal**: Ship a polished, valuable pack that establishes quality bar

| Priority | Effect | Category | Est. Hours |
|----------|--------|----------|------------|
| 1 | StripeMeshGradient | Gradients | 6-8 |
| 2 | AnimatedGrain | Noise | 2-3 |
| 3 | AuroraBackground | Gradients | 5-6 |
| 4 | FrostedGlass | Glass | 2-3 |
| 5 | Starfield | Particles | 3-4 |
| 6 | CursorGlow | Cursor | 2-3 |
| 7 | LiquidGradient | Gradients | 5-6 |
| 8 | PerlinNoiseFlow | Noise | 4-5 |
| 9 | StaticGrain | Noise | 1-2 |
| 10 | FloatingParticles | Particles | 3-4 |
| 11 | CursorRipple | Cursor | 2-3 |
| 12 | CursorTrail | Cursor | 2-3 |

**Total MVP estimate**: 38-50 hours

### Version 1.1 — 12 Additional Effects

| Effect | Category |
|--------|----------|
| RadialPulse | Gradients |
| ColorShift | Gradients |
| NoiseGradient | Noise |
| ProgressiveBlur | Glass |
| GlassCard | Glass |
| DepthBlur | Glass |
| ConnectedDots | Particles |
| GravityWells | Particles |
| MagneticDistortion | Cursor |
| ChromaticAberration | Special |
| GlitchOverlay | Special |
| ScanLines | Special |

---

## Shared Utilities

### WebGL Setup (`/lib/utils/webgl.ts`)

```typescript
// Reusable WebGL initialization
export function createWebGLContext(canvas: HTMLCanvasElement): WebGLRenderingContext | null

// Compile shader programs
export function createShaderProgram(gl: WebGLRenderingContext, vertexSource: string, fragmentSource: string): WebGLProgram

// Resize handler
export function resizeCanvasToDisplaySize(canvas: HTMLCanvasElement): boolean

// Animation loop helper
export function createAnimationLoop(callback: (time: number) => void): { start: () => void, stop: () => void }
```

### Noise Functions (`/lib/shaders/noise.glsl`)

```glsl
// Simplex noise
float snoise(vec2 v)
float snoise(vec3 v)

// Perlin noise
float pnoise(vec2 v)
float pnoise(vec3 v)

// Fractional Brownian Motion
float fbm(vec2 v, int octaves)
```

### Color Utilities (`/lib/utils/color.ts`)

```typescript
// Parse CSS color to RGB array
export function parseColor(color: string): [number, number, number]

// Normalize to 0-1 range for shaders
export function normalizeColor(color: string): [number, number, number]

// Interpolate between colors
export function lerpColor(a: string, b: string, t: number): string
```

### Animation Utilities (`/lib/utils/animation.ts`)

```typescript
// Smooth value transition
export function lerp(a: number, b: number, t: number): number

// Easing functions
export const easings: {
  linear: (t: number) => number
  easeInOut: (t: number) => number
  easeOut: (t: number) => number
}

// Check for reduced motion preference
export function prefersReducedMotion(): boolean
```

---

## Accessibility Requirements

All effects MUST:

1. **Respect `prefers-reduced-motion`**
   - Check `window.matchMedia('(prefers-reduced-motion: reduce)')`
   - Either pause animation or show static version

2. **Not cause seizures**
   - No flashing faster than 3 times per second
   - Glitch effects must be subtle

3. **Not block interaction**
   - All overlays use `pointer-events: none`
   - Don't trap focus

4. **Degrade gracefully**
   - Fallback for no WebGL support
   - Fallback for no backdrop-filter support

---

## Performance Guidelines

1. **Use `requestAnimationFrame`** for all animations
2. **Pause when not visible** using IntersectionObserver
3. **Throttle resize handlers** (debounce 100ms)
4. **Dispose WebGL resources** on unmount
5. **Use `will-change` sparingly** and only where measured improvement
6. **Test on low-end devices** (aim for 30fps minimum)

---

## File Delivery Structure

```
/FramerFX
  /gradients
    StripeMeshGradient.tsx
    AuroraBackground.tsx
    LiquidGradient.tsx
    RadialPulse.tsx
    ColorShift.tsx
  /noise
    AnimatedGrain.tsx
    PerlinNoiseFlow.tsx
    StaticGrain.tsx
    NoiseGradient.tsx
  /glass
    FrostedGlass.tsx
    ProgressiveBlur.tsx
    GlassCard.tsx
    DepthBlur.tsx
  /particles
    Starfield.tsx
    FloatingParticles.tsx
    ConnectedDots.tsx
    GravityWells.tsx
  /cursor
    CursorGlow.tsx
    CursorRipple.tsx
    CursorTrail.tsx
    MagneticDistortion.tsx
  /special
    ChromaticAberration.tsx
    GlitchOverlay.tsx
    ScanLines.tsx
  /lib
    /shaders
      noise.glsl
      gradient.glsl
    /utils
      webgl.ts
      animation.ts
      color.ts
  README.md
```

---

## Pricing Strategy

| Tier | Contents | Price |
|------|----------|-------|
| **Essentials** | 6 effects (Mesh Gradient, Aurora, Grain, Noise, Starfield, Cursor Glow) | $49 |
| **Pro** | All 24 effects + future updates for 1 year | $99 |
| **Bundle** | Pro + TextFX plugin | $119 |
| **Lifetime** | All effects + all future effects forever | $149 |

**Launch discount**: 30% off for first week

---

## Success Metrics

### Product Quality
- All effects render at 60fps on M1 MacBook
- All effects work in Safari, Chrome, Firefox
- All effects work on iOS Safari
- Zero console errors in production
- All props have sensible defaults

### Sales Targets
- **Week 1**: 30 sales ($2,000-3,000)
- **Month 1**: 100 sales ($6,000-8,000)
- **Month 3**: 250 cumulative sales

### User Feedback
- 4.5+ star average rating
- "Finally, effects that don't look like templates" sentiment
- Feature requests for additional effects (signals demand)

---

## Launch Checklist

### Pre-Launch
- [ ] All 12 MVP effects complete and tested
- [ ] Demo site with live examples
- [ ] Product page with preview videos
- [ ] Documentation for each effect
- [ ] Lemon Squeezy product configured
- [ ] Email to existing TextFX customers

### Launch
- [ ] Twitter announcement with demo video
- [ ] Post in Framer community
- [ ] Email to full list
- [ ] Reach out to affiliates

### Post-Launch
- [ ] Monitor for bugs
- [ ] Collect testimonials
- [ ] Plan v1.1 based on feedback

---

## Implementation Notes for Claude Code

### Getting Started

1. Start with `StripeMeshGradient` — it's the hero effect and proves the technical approach
2. Use the Stripe gradient.js code as reference (MIT licensed, widely documented)
3. Create shared utilities first (`/lib/utils/webgl.ts`, `/lib/shaders/noise.glsl`)
4. Test each effect in isolation before integrating

### Framer Component Template

```typescript
import { addPropertyControls, ControlType } from "framer"
import { useEffect, useRef, useState } from "react"

interface Props {
  // Define props here
}

export function EffectName(props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    // Setup WebGL/Canvas
    // Animation loop
    // Cleanup on unmount
    
    return () => {
      // Cleanup
    }
  }, [/* dependencies */])
  
  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
      }}
    />
  )
}

// Set default props
EffectName.defaultProps = {
  // defaults
}

addPropertyControls(EffectName, {
  // controls
})
```

### Testing Checklist per Effect

- [ ] Renders without errors
- [ ] All props work as expected
- [ ] Responsive to container size
- [ ] Pauses when not in viewport
- [ ] Respects reduced motion
- [ ] Works in Framer preview
- [ ] Works in published site
- [ ] No memory leaks on unmount

---

*Document Version: 1.0*
*Created: December 2024*
*Status: Ready for implementation*
