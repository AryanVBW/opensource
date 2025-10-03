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

  useEffect(() => {
    if (!globeRef.current) return;

    // Create wireframe/digital globe material
    const globeInstance = new ThreeGlobe({
      waitForGlobeReady: true,
      animateIn: true,
    })
      .globeMaterial(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color('#0a0a1a'),
          transparent: true,
          opacity: 0.3,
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
            // Pixelated effect on hover - brighter fill
            if (hoveredPolygon && d.properties.ISO_A2 === hoveredPolygon.properties.ISO_A2) {
              return 'rgba(255, 107, 53, 0.4)'; // Orange glow on hover
            }
            return 'rgba(0, 0, 0, 0)'; // Transparent fill normally
          })
          .polygonSideColor(() => 'rgba(0, 0, 0, 0)') // Transparent sides
          .polygonStrokeColor((d: any) => {
            // Enhanced pixel-style borders with hover effect
            if (hoveredPolygon && d.properties.ISO_A2 === hoveredPolygon.properties.ISO_A2) {
              return '#FF6B35'; // Bright orange on hover
            }
            // Alternate between theme colors for variety
            const colors = ['#FF6B35', '#004E89', '#06D6A0', '#FFD60A'];
            return colors[Math.floor(Math.random() * colors.length)];
          })
          .polygonAltitude((d: any) => {
            // Raise altitude on hover for 3D pixel effect
            if (hoveredPolygon && d.properties.ISO_A2 === hoveredPolygon.properties.ISO_A2) {
              return 0.01; // Elevated on hover
            }
            return 0.002; // Normal altitude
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

    // Add pixelated hexagon overlay for enhanced visual effect
    const hexData = [...Array(800).keys()].map(() => ({
      lat: (Math.random() - 0.5) * 180,
      lng: (Math.random() - 0.5) * 360,
      altitude: Math.random() * 0.003,
    }));

    globeInstance
      .hexPolygonsData(hexData)
      .hexPolygonResolution(3)
      .hexPolygonMargin(0.7)
      .hexPolygonUseDots(false)
      .hexPolygonColor((d: any) => {
        const colors = ['rgba(255, 107, 53, 0.1)', 'rgba(0, 78, 137, 0.1)', 'rgba(6, 214, 160, 0.1)', 'rgba(255, 214, 10, 0.1)'];
        return colors[Math.floor(Math.random() * colors.length)];
      })
      .hexPolygonAltitude((d: any) => d.altitude);

    // Add glowing points with enhanced pixel effect
    if (data && data.length > 0) {
      globeInstance
        .pointsData(data)
        .pointAltitude('size')
        .pointColor('color')
        .pointRadius(globeConfig.pointSize || 0.8)
        .pointsMerge(false);
    }

    // Add glowing arcs
    if (arcs && arcs.length > 0) {
      globeInstance
        .arcsData(arcs)
        .arcColor('color')
        .arcDashLength(globeConfig.arcLength || 0.9)
        .arcDashGap(2)
        .arcDashInitialGap(1)
        .arcDashAnimateTime(globeConfig.arcTime || 2000)
        .arcsTransitionDuration(globeConfig.arcTime || 2000)
        .arcStroke(0.5);
    }

    setGlobe(globeInstance);
    globeRef.current.add(globeInstance);

    return () => {
      if (globeRef.current) {
        globeRef.current.remove(globeInstance);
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

  useFrame(() => {
    if (globe && globeConfig.autoRotate) {
      globe.rotation.y += (globeConfig.autoRotateSpeed || 0.002);
    }
  });

  return (
    <group ref={globeRef}>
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
    </group>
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

