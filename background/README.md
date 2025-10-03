# Particle Background

A beautiful Three.js particle background animation with WebGL shaders. This is a standalone version extracted from a larger project, containing only the background components.

## Features

- Animated particle system with noise-based movement
- Depth of field effects
- Sparkle animations
- Vignette post-processing
- Interactive controls via Leva
- Reveal animation on load

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the particle background.

### Production

```bash
npm run build
npm start
```

## Project Structure

```
├── app/
│   ├── globals.css          # Basic styling
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main page with background
├── components/
│   └── gl/
│       ├── index.tsx        # Main GL component with controls
│       ├── particles.tsx    # Particle system logic
│       └── shaders/
│           ├── pointMaterial.ts      # Point rendering shader
│           ├── simulationMaterial.ts # Particle simulation shader
│           ├── vignetteShader.ts     # Post-processing effect
│           └── utils.ts              # Shader utilities
└── package.json             # Minimal dependencies
```

## Customization

The particle system can be customized through the Leva controls (press the control panel button) or by modifying the default values in `components/gl/index.tsx`:

- **Speed**: Animation speed
- **Noise Scale**: Size of noise patterns
- **Noise Intensity**: Strength of particle movement
- **Point Size**: Size of individual particles
- **Opacity**: Particle transparency
- **Focus/Aperture**: Depth of field settings
- **Vignette**: Post-processing darkness effect

## Dependencies

- **Next.js**: React framework
- **React Three Fiber**: React renderer for Three.js
- **Three.js**: 3D graphics library
- **@react-three/drei**: Three.js helpers
- **Leva**: Control panel for real-time tweaking
- **Maath**: Math utilities for animations

## License

MIT License
