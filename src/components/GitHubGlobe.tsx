'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';

interface Position {
  lat: number;
  lng: number;
  size: number;
  color: string;
  label?: string;
}

interface Arc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  color: string;
}

interface TechHub {
  lat: number;
  lng: number;
  name: string;
  size: number;
  color: string;
  pulse?: boolean;
}

interface DataStream {
  lat: number;
  lng: number;
  altitude: number;
  speed: number;
}

interface GlobeProps {
  globeConfig: {
    pointSize?: number;
    globeColor?: string;
    showAtmosphere?: boolean;
    atmosphereColor?: string;
    atmosphereAltitude?: number;
    emissive?: string;
    emissiveIntensity?: number;
    shininess?: number;
    polygonColor?: string;
    ambientLight?: string;
    directionalLeftLight?: string;
    directionalTopLight?: string;
    pointLight?: string;
    arcTime?: number;
    arcLength?: number;
    rings?: number;
    maxRings?: number;
    initialPosition?: {
      lat: number;
      lng: number;
    };
    autoRotate?: boolean;
    autoRotateSpeed?: number;
  };
  data: Position[];
  arcs?: Arc[];
}

function Globe({ globeConfig, data, arcs = [] }: GlobeProps) {
  const globeRef = useRef<any>(null);
  const [globe, setGlobe] = useState<any>(null);
  const [hoveredPolygon, setHoveredPolygon] = useState<any>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const ringsRef = useRef<THREE.Group | null>(null);
  const timeRef = useRef(0);
  const arcBurstsRef = useRef<Array<{ position: THREE.Vector3; startTime: number; duration: number }>>([]);
  const burstParticlesRef = useRef<THREE.Points | null>(null);

  // Major tech hubs with India highlighted
  const techHubs: TechHub[] = [
    // India - Special highlight
    { lat: 28.6139, lng: 77.2090, name: 'New Delhi', size: 0.8, color: '#FF6B35', pulse: true },
    { lat: 19.0760, lng: 72.8777, name: 'Mumbai', size: 0.7, color: '#FF6B35', pulse: true },
    { lat: 12.9716, lng: 77.5946, name: 'Bangalore', size: 0.7, color: '#FF6B35', pulse: true },
    { lat: 13.0827, lng: 80.2707, name: 'Chennai', size: 0.6, color: '#FF6B35', pulse: true },
    { lat: 22.5726, lng: 88.3639, name: 'Kolkata', size: 0.6, color: '#FF6B35', pulse: true },
    { lat: 17.3850, lng: 78.4867, name: 'Hyderabad', size: 0.6, color: '#FF6B35', pulse: true },

    // Other major tech hubs
    { lat: 37.7749, lng: -122.4194, name: 'San Francisco', size: 0.6, color: '#004E89', pulse: false },
    { lat: 47.6062, lng: -122.3321, name: 'Seattle', size: 0.5, color: '#004E89', pulse: false },
    { lat: 51.5074, lng: -0.1278, name: 'London', size: 0.5, color: '#004E89', pulse: false },
    { lat: 52.5200, lng: 13.4050, name: 'Berlin', size: 0.5, color: '#004E89', pulse: false },
    { lat: 35.6762, lng: 139.6503, name: 'Tokyo', size: 0.5, color: '#004E89', pulse: false },
    { lat: -33.8688, lng: 151.2093, name: 'Sydney', size: 0.4, color: '#004E89', pulse: false },
    { lat: 1.3521, lng: 103.8198, name: 'Singapore', size: 0.5, color: '#004E89', pulse: false },
  ];

  useEffect(() => {
    if (!globeRef.current) return;

    // Create wireframe/digital globe material with darker background for better border contrast
    const globeInstance = new ThreeGlobe({
      waitForGlobeReady: true,
      animateIn: true,
    })
      .globeMaterial(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color('#020208'), // Much darker background for maximum border contrast
          transparent: true,
          opacity: 0.5, // Increased opacity for better contrast
          wireframe: false,
        })
      )
      .showAtmosphere(globeConfig.showAtmosphere ?? true)
      .atmosphereColor(globeConfig.atmosphereColor || '#FF6B35')
      .atmosphereAltitude(globeConfig.atmosphereAltitude || 0.25);

    // Fetch and add country boundaries with interactive effects
    fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(countries => {
        globeInstance
          .polygonsData(countries.features.filter((d: any) => d.properties.ISO_A2 !== 'AQ'))
          .polygonCapColor((d: any) => {
            // Special highlight for India
            if (d.properties.ISO_A2 === 'IN') {
              return 'rgba(255, 107, 53, 0.3)'; // Bright orange for India
            }
            // Pixelated effect on hover - brighter fill
            if (hoveredPolygon && d.properties.ISO_A2 === hoveredPolygon.properties.ISO_A2) {
              return 'rgba(255, 107, 53, 0.4)'; // Orange glow on hover
            }
            return 'rgba(0, 0, 0, 0)'; // Transparent fill normally
          })
          .polygonSideColor((d: any) => {
            // Special glow for India sides
            if (d.properties.ISO_A2 === 'IN') {
              return 'rgba(255, 107, 53, 0.2)';
            }
            return 'rgba(0, 0, 0, 0)';
          })
          .polygonStrokeColor((d: any) => {
            // Special bright border for India with full opacity
            if (d.properties.ISO_A2 === 'IN') {
              return '#FF6B35'; // Bright orange border for India
            }
            // Enhanced pixel-style borders with hover effect
            if (hoveredPolygon && d.properties.ISO_A2 === hoveredPolygon.properties.ISO_A2) {
              return '#FFB84D'; // Brighter orange on hover for better visibility
            }
            // More visible borders for all countries - enhanced visibility with theme colors
            // Use solid colors with high opacity for maximum visibility
            const colors = ['#FF6B35', '#004E89', '#06D6A0'];
            const colorIndex = Math.abs(d.properties.ISO_A2?.charCodeAt(0) || 0) % colors.length;
            return colors[colorIndex];
          })
          .polygonLineWidth(1.5) // Further increased line width for maximum visibility
          .polygonAltitude((d: any) => {
            // India elevated higher
            if (d.properties.ISO_A2 === 'IN') {
              return 0.015; // India stands out
            }
            // Raise altitude on hover for 3D pixel effect
            if (hoveredPolygon && d.properties.ISO_A2 === hoveredPolygon.properties.ISO_A2) {
              return 0.01; // Elevated on hover
            }
            return 0.003; // Slightly increased normal altitude for better border visibility
          }) as any;

        // Add event handlers using type assertion to avoid TypeScript errors
        const globeWithEvents = globe as any;

        if (typeof globeWithEvents.onPolygonHover === 'function') {
          globeWithEvents.onPolygonHover((polygon: any) => {
            setHoveredPolygon(polygon);
          });
        }

        if (typeof globeWithEvents.onPolygonClick === 'function') {
          globeWithEvents.onPolygonClick((polygon: any) => {
            if (polygon) {
              console.log('Clicked country:', polygon.properties.ADMIN || polygon.properties.NAME);
              // Trigger pixel blast effect on click
              const event = new CustomEvent('countryClick', {
                detail: {
                  country: polygon.properties.ADMIN || polygon.properties.NAME,
                  iso: polygon.properties.ISO_A2
                }
              });
              window.dispatchEvent(event);
            }
          });
        }
      })
      .catch(err => {
        console.error('Error loading country data:', err);
        // Fallback to hexagon grid if country data fails to load
        globeInstance
          .hexPolygonsData([...Array(1000).keys()].map(() => ({
            lat: (Math.random() - 0.5) * 180,
            lng: (Math.random() - 0.5) * 360,
          })))
          .hexPolygonResolution(3)
          .hexPolygonMargin(0.3)
          .hexPolygonColor(() => `rgba(255, 107, 53, ${Math.random() * 0.3 + 0.1})`)
          .hexPolygonAltitude(0.001);
      });

    // Removed population density visualization (hexagons and population dots)

    // Add tech hub points with pulsing effect
    const techHubPoints = techHubs.map(hub => ({
      lat: hub.lat,
      lng: hub.lng,
      size: hub.size,
      color: hub.color,
      label: hub.name,
    }));

    // Combine all points: tech hubs and custom data (removed population dots)
    globeInstance
      .pointsData([...techHubPoints, ...(data || [])])
      .pointAltitude('size')
      .pointColor('color')
      .pointRadius(globeConfig.pointSize || 0.8)
      .pointsMerge(false);

    // Generate connection arcs between tech hubs (focusing on India connections)
    const techArcs: Arc[] = [];
    const indiaHubs = techHubs.filter(h => h.color === '#FF6B35');
    const otherHubs = techHubs.filter(h => h.color !== '#FF6B35');

    // Connect Indian cities to each other
    for (let i = 0; i < indiaHubs.length; i++) {
      for (let j = i + 1; j < indiaHubs.length; j++) {
        if (Math.random() > 0.5) { // Random connections for variety
          techArcs.push({
            startLat: indiaHubs[i].lat,
            startLng: indiaHubs[i].lng,
            endLat: indiaHubs[j].lat,
            endLng: indiaHubs[j].lng,
            color: 'rgba(255, 107, 53, 0.6)',
          });
        }
      }
    }

    // Connect India to other major tech hubs
    indiaHubs.slice(0, 3).forEach(indiaHub => {
      otherHubs.slice(0, 5).forEach(otherHub => {
        if (Math.random() > 0.6) {
          techArcs.push({
            startLat: indiaHub.lat,
            startLng: indiaHub.lng,
            endLat: otherHub.lat,
            endLng: otherHub.lng,
            color: 'rgba(0, 78, 137, 0.4)',
          });
        }
      });
    });

    // Add custom arcs if provided
    const allArcs = [...techArcs, ...(arcs || [])];

    globeInstance
      .arcsData(allArcs)
      .arcColor('color')
      .arcDashLength(globeConfig.arcLength || 0.4)
      .arcDashGap(0.2)
      .arcDashInitialGap(() => Math.random())
      .arcDashAnimateTime(globeConfig.arcTime || 3000)
      .arcsTransitionDuration(globeConfig.arcTime || 2000)
      .arcStroke(0.8)
      .arcAltitude(0.3)
      .arcAltitudeAutoScale(0.5);

    setGlobe(globeInstance);
    globeRef.current.add(globeInstance);

    // Create arc arrival burst animations
    const burstGeometry = new THREE.BufferGeometry();
    const burstCount = 50; // Number of particles per burst
    const burstPositions = new Float32Array(burstCount * 3);
    const burstColors = new Float32Array(burstCount * 3);
    const burstSizes = new Float32Array(burstCount);

    for (let i = 0; i < burstCount; i++) {
      burstPositions[i * 3] = 0;
      burstPositions[i * 3 + 1] = 0;
      burstPositions[i * 3 + 2] = 0;

      // Orange color for bursts
      burstColors[i * 3] = 1.0;     // R
      burstColors[i * 3 + 1] = 0.42; // G
      burstColors[i * 3 + 2] = 0.21; // B

      burstSizes[i] = Math.random() * 2 + 1;
    }

    burstGeometry.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
    burstGeometry.setAttribute('color', new THREE.BufferAttribute(burstColors, 3));
    burstGeometry.setAttribute('size', new THREE.BufferAttribute(burstSizes, 1));

    const burstMaterial = new THREE.PointsMaterial({
      size: 2,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const burstParticles = new THREE.Points(burstGeometry, burstMaterial);
    burstParticlesRef.current = burstParticles;
    globeRef.current.add(burstParticles);

    // Schedule burst animations at arc destinations
    const arcAnimationTime = globeConfig.arcTime || 3000;
    allArcs.forEach((arc, index) => {
      const delay = (index * 200) + Math.random() * 1000; // Stagger bursts

      setTimeout(() => {
        // Convert lat/lng to 3D position
        const phi = (90 - arc.endLat) * (Math.PI / 180);
        const theta = (arc.endLng + 180) * (Math.PI / 180);
        const radius = 100; // Globe radius

        const position = new THREE.Vector3(
          -radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta)
        );

        arcBurstsRef.current.push({
          position,
          startTime: Date.now(),
          duration: 800, // Burst duration in ms
        });
      }, delay);

      // Repeat bursts periodically
      setInterval(() => {
        const phi = (90 - arc.endLat) * (Math.PI / 180);
        const theta = (arc.endLng + 180) * (Math.PI / 180);
        const radius = 100;

        const position = new THREE.Vector3(
          -radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta)
        );

        arcBurstsRef.current.push({
          position,
          startTime: Date.now(),
          duration: 800,
        });
      }, arcAnimationTime + delay);
    });

    // Add orbital rings
    const ringsGroup = new THREE.Group();
    const ringGeometry = new THREE.RingGeometry(105, 106, 64);

    // Create multiple orbital rings
    for (let i = 0; i < 3; i++) {
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xFF6B35 : 0x004E89,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.15 - i * 0.03,
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = Math.PI / 2 + (i * 0.2);
      ring.rotation.y = i * 0.3;
      ringsGroup.add(ring);
    }

    ringsRef.current = ringsGroup;
    globeRef.current.add(ringsGroup);

    // Add flowing particles
    const particleCount = 2000;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 102 + Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);

      velocities[i3] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;

      // Color particles (orange or blue)
      const color = Math.random() > 0.5 ? new THREE.Color(0xFF6B35) : new THREE.Color(0x004E89);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particlesRef.current = particles;
    globeRef.current.add(particles);

    return () => {
      if (globeRef.current) {
        globeRef.current.remove(globeInstance);
        if (ringsRef.current) globeRef.current.remove(ringsRef.current);
        if (particlesRef.current) globeRef.current.remove(particlesRef.current);
      }
    };
  }, []);

  // Update globe when hoveredPolygon changes for pixel effect
  useEffect(() => {
    if (globe) {
      // Force re-render of polygons to show hover effects
      globe.polygonsData(globe.polygonsData());
    }
  }, [hoveredPolygon, globe]);

  useFrame((state, delta) => {
    timeRef.current += delta;

    // Rotate globe
    if (globe && globeConfig.autoRotate) {
      globe.rotation.y += (globeConfig.autoRotateSpeed || 0.002);
    }

    // Animate orbital rings
    if (ringsRef.current) {
      ringsRef.current.rotation.y += 0.001;
      ringsRef.current.rotation.z += 0.0005;

      // Pulse effect for rings
      ringsRef.current.children.forEach((ring, index) => {
        const scale = 1 + Math.sin(timeRef.current * 2 + index) * 0.02;
        ring.scale.set(scale, scale, 1);
      });
    }

    // Animate particles
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      const velocities = particlesRef.current.geometry.attributes.velocity.array as Float32Array;

      for (let i = 0; i < positions.length; i += 3) {
        // Update positions
        positions[i] += velocities[i];
        positions[i + 1] += velocities[i + 1];
        positions[i + 2] += velocities[i + 2];

        // Keep particles on sphere surface
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];
        const length = Math.sqrt(x * x + y * y + z * z);
        const targetRadius = 102 + Math.random() * 8;

        if (length > 0) {
          positions[i] = (x / length) * targetRadius;
          positions[i + 1] = (y / length) * targetRadius;
          positions[i + 2] = (z / length) * targetRadius;
        }

        // Add some randomness to velocity
        velocities[i] += (Math.random() - 0.5) * 0.001;
        velocities[i + 1] += (Math.random() - 0.5) * 0.001;
        velocities[i + 2] += (Math.random() - 0.5) * 0.001;

        // Limit velocity
        const velLength = Math.sqrt(
          velocities[i] * velocities[i] +
          velocities[i + 1] * velocities[i + 1] +
          velocities[i + 2] * velocities[i + 2]
        );
        if (velLength > 0.05) {
          velocities[i] = (velocities[i] / velLength) * 0.05;
          velocities[i + 1] = (velocities[i + 1] / velLength) * 0.05;
          velocities[i + 2] = (velocities[i + 2] / velLength) * 0.05;
        }
      }

      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // Update arc arrival burst animations
    if (burstParticlesRef.current && arcBurstsRef.current.length > 0) {
      const now = Date.now();
      const positions = burstParticlesRef.current.geometry.attributes.position.array as Float32Array;
      const sizes = burstParticlesRef.current.geometry.attributes.size.array as Float32Array;

      // Remove expired bursts
      arcBurstsRef.current = arcBurstsRef.current.filter(burst => {
        const elapsed = now - burst.startTime;
        return elapsed < burst.duration;
      });

      // Animate active bursts
      arcBurstsRef.current.forEach((burst, burstIndex) => {
        const elapsed = now - burst.startTime;
        const progress = elapsed / burst.duration;

        // Animate particles in this burst
        const particlesPerBurst = 50;
        const startIdx = (burstIndex % 10) * particlesPerBurst; // Cycle through particle slots

        for (let i = 0; i < particlesPerBurst; i++) {
          const idx = (startIdx + i) * 3;

          if (progress < 1) {
            // Expand outward from burst position
            const angle = (i / particlesPerBurst) * Math.PI * 2;
            const radius = progress * 5; // Expand 5 units

            const offset = new THREE.Vector3(
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              Math.sin(angle * 2) * radius
            );

            positions[idx] = burst.position.x + offset.x;
            positions[idx + 1] = burst.position.y + offset.y;
            positions[idx + 2] = burst.position.z + offset.z;

            // Fade out
            sizes[startIdx + i] = (1 - progress) * 3;
          } else {
            // Hide particle
            positions[idx] = 0;
            positions[idx + 1] = 0;
            positions[idx + 2] = 0;
            sizes[startIdx + i] = 0;
          }
        }
      });

      burstParticlesRef.current.geometry.attributes.position.needsUpdate = true;
      burstParticlesRef.current.geometry.attributes.size.needsUpdate = true;

      // Update material opacity based on active bursts
      if (burstParticlesRef.current.material instanceof THREE.PointsMaterial) {
        burstParticlesRef.current.material.opacity = arcBurstsRef.current.length > 0 ? 0.8 : 0;
      }
    }
  });

  return (
    <group ref={globeRef}>
      {/* Lighting setup */}
      <ambientLight color="#FF6B35" intensity={0.4} />
      <directionalLight
        color="#FF6B35"
        position={[5, 3, 5]}
        intensity={0.8}
      />
      <directionalLight
        color="#004E89"
        position={[-5, -3, -5]}
        intensity={0.6}
      />
      <pointLight
        color="#FF6B35"
        position={[2, 0, 2]}
        intensity={1.0}
      />
      <pointLight
        color="#004E89"
        position={[-2, 0, -2]}
        intensity={0.8}
      />

      {/* Technical grid lines */}
      <GridLines />

      {/* Pulsing marker for India */}
      <IndiaPulse />
    </group>
  );
}

// Grid lines component for technical appearance
function GridLines() {
  const gridRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!gridRef.current) return;

    const radius = 101;
    const segments = 64;

    // Create latitude lines
    for (let lat = -80; lat <= 80; lat += 20) {
      const phi = (90 - lat) * (Math.PI / 180);
      const circleRadius = radius * Math.sin(phi);
      const y = radius * Math.cos(phi);

      // Create circle using points
      const points = [];
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        points.push(new THREE.Vector3(
          circleRadius * Math.cos(theta),
          0,
          circleRadius * Math.sin(theta)
        ));
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: 0xFF6B35,
        transparent: true,
        opacity: 0.1,
      });

      const circle = new THREE.Line(geometry, material);
      circle.rotation.x = Math.PI / 2;
      circle.position.y = y;
      gridRef.current.add(circle);
    }

    // Create longitude lines
    for (let lng = 0; lng < 360; lng += 20) {
      const points = [];
      for (let lat = -90; lat <= 90; lat += 5) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = lng * (Math.PI / 180);

        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);

        points.push(new THREE.Vector3(x, y, z));
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: 0x004E89,
        transparent: true,
        opacity: 0.1,
      });

      const line = new THREE.Line(geometry, material);
      gridRef.current.add(line);
    }
  }, []);

  return <group ref={gridRef} />;
}

// Pulsing marker for India
function IndiaPulse() {
  const pulseRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);

  useFrame((state, delta) => {
    if (!pulseRef.current) return;

    timeRef.current += delta;

    // Pulsing scale effect
    const scale = 1 + Math.sin(timeRef.current * 3) * 0.3;
    pulseRef.current.scale.set(scale, scale, scale);

    // Pulsing opacity
    const material = pulseRef.current.material as THREE.MeshBasicMaterial;
    material.opacity = 0.3 + Math.sin(timeRef.current * 3) * 0.2;
  });

  // Position over India (approximate center)
  const indiaLat = 20.5937;
  const indiaLng = 78.9629;
  const radius = 102;

  const phi = (90 - indiaLat) * (Math.PI / 180);
  const theta = (indiaLng + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return (
    <mesh ref={pulseRef} position={[x, y, z]}>
      <sphereGeometry args={[3, 16, 16]} />
      <meshBasicMaterial
        color="#FF6B35"
        transparent
        opacity={0.5}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export function GitHubGlobe({ className = '' }: { className?: string }) {
  const globeConfig = {
    pointSize: 1.2,
    globeColor: '#0a0a1a',
    showAtmosphere: true,
    atmosphereColor: '#FF6B35',
    atmosphereAltitude: 0.25,
    emissive: '#FF6B35',
    emissiveIntensity: 0.2,
    shininess: 0.1,
    polygonColor: 'rgba(255, 107, 53, 0.3)',
    ambientLight: '#FF6B35',
    directionalLeftLight: '#FF6B35',
    directionalTopLight: '#004E89',
    pointLight: '#FF6B35',
    arcTime: 3000,
    arcLength: 0.9,
    rings: 1,
    maxRings: 3,
    initialPosition: { lat: 20, lng: 0 },
    autoRotate: true,
    autoRotateSpeed: 0.001,
  };

  // Sample data points representing GitHub activity hotspots with varied colors
  const colors = ['#FF6B35', '#004E89', '#06D6A0', '#FFD60A', '#EF476F'];
  const sampleData: Position[] = [
    { lat: 37.7749, lng: -122.4194, size: 0.15, color: colors[0], label: 'San Francisco' },
    { lat: 51.5074, lng: -0.1278, size: 0.15, color: colors[1], label: 'London' },
    { lat: 35.6762, lng: 139.6503, size: 0.15, color: colors[2], label: 'Tokyo' },
    { lat: 52.52, lng: 13.405, size: 0.15, color: colors[3], label: 'Berlin' },
    { lat: -33.8688, lng: 151.2093, size: 0.15, color: colors[4], label: 'Sydney' },
    { lat: 40.7128, lng: -74.006, size: 0.15, color: colors[0], label: 'New York' },
    { lat: 28.6139, lng: 77.209, size: 0.15, color: colors[1], label: 'New Delhi' },
    { lat: 19.076, lng: 72.8777, size: 0.15, color: colors[2], label: 'Mumbai' },
    { lat: 1.3521, lng: 103.8198, size: 0.15, color: colors[3], label: 'Singapore' },
    { lat: -23.5505, lng: -46.6333, size: 0.15, color: colors[4], label: 'São Paulo' },
  ];

  // Sample arcs representing connections with varied colors
  const sampleArcs: Arc[] = [
    {
      startLat: 37.7749,
      startLng: -122.4194,
      endLat: 51.5074,
      endLng: -0.1278,
      color: 'rgba(255, 107, 53, 0.6)',
    },
    {
      startLat: 51.5074,
      startLng: -0.1278,
      endLat: 35.6762,
      endLng: 139.6503,
      color: 'rgba(0, 78, 137, 0.6)',
    },
    {
      startLat: 28.6139,
      startLng: 77.209,
      endLat: 1.3521,
      endLng: 103.8198,
      color: 'rgba(6, 214, 160, 0.6)',
    },
    {
      startLat: 40.7128,
      startLng: -74.006,
      endLat: -23.5505,
      endLng: -46.6333,
      color: 'rgba(255, 214, 10, 0.6)',
    },
  ];

  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas camera={{ position: [0, 0, 300], fov: 45, near: 0.1, far: 1000 }}>
        <Globe globeConfig={globeConfig} data={sampleData} arcs={sampleArcs} />
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={200}
          maxDistance={500}
          autoRotate={false}
          autoRotateSpeed={1}
        />
      </Canvas>
    </div>
  );
}

