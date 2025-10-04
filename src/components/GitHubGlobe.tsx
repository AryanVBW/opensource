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
  const ripplesRef = useRef<THREE.Group>(null);
  const arcLightsRef = useRef<THREE.Group>(null);
  const burstParticlesRef = useRef<THREE.Group>(null);
  const activeBurstsRef = useRef<Array<{
    position: THREE.Vector3;
    startTime: number;
    duration: number;
    color: string;
    particles: THREE.Mesh[];
  }>>([]);

  useEffect(() => {
    if (!globeRef.current) return;

    // GitHub-style globe with site color theme
    const globeInstance = new ThreeGlobe({
      waitForGlobeReady: true,
      animateIn: true,
    })
      .globeMaterial(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color('#0d1117'), // GitHub dark background
          transparent: true,
          opacity: 0.8, // Reduced transparency from 0.1 to 0.8 (more solid)
          wireframe: false,
        })
      )
      .showAtmosphere(globeConfig.showAtmosphere ?? true)
      .atmosphereColor(globeConfig.atmosphereColor || '#FF6B35') // Site orange
      .atmosphereAltitude(globeConfig.atmosphereAltitude || 0.15);

    // Load countries data from local file
    fetch('/data/countries.geojson')
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(countries => {
        globeInstance
          .polygonsData(countries.features.filter((d: any) => d.properties.ISO_A2 !== 'AQ'))
          .polygonCapColor((d: any) => {
            // Special bright highlight for India
            if (d.properties.ISO_A2 === 'IN') {
              return 'rgba(255, 107, 53, 0.5)'; // Bright orange for India
            }
            return 'rgba(255, 107, 53, 0.1)'; // Subtle for others
          })
          .polygonSideColor((d: any) => {
            if (d.properties.ISO_A2 === 'IN') {
              return 'rgba(255, 107, 53, 0.3)'; // Glowing sides for India
            }
            return 'rgba(0, 0, 0, 0)';
          })
          .polygonStrokeColor((d: any) => {
            if (d.properties.ISO_A2 === 'IN') {
              return '#FFB84D'; // Extra bright border for India
            }
            return '#FF6B35'; // Normal orange for others
          })
          .polygonAltitude((d: any) => {
            if (d.properties.ISO_A2 === 'IN') {
              return 0.02; // India elevated higher
            }
            return 0.01;
          })
          .polygonsTransitionDuration(300);
      })
      .catch(err => {
        console.warn('Country data unavailable:', err.message);
      });

    // Create digital ripple effects instead of cylinder points
    const ripplesGroup = new THREE.Group();
    
    data.forEach((point, index) => {
      // Convert lat/lng to 3D position
      const phi = (90 - point.lat) * (Math.PI / 180);
      const theta = (point.lng + 180) * (Math.PI / 180);
      const radius = 100;

      const x = -radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.sin(theta);

      // Create multiple ripple rings for each point
      for (let i = 0; i < 3; i++) {
        const ringGeometry = new THREE.RingGeometry(1.0, 1.5, 32); // Increased size from 0.5-0.7 to 1.0-1.5
        const ringMaterial = new THREE.MeshBasicMaterial({
          color: new THREE.Color(point.color),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9, // Increased brightness from 0.7 to 0.9
          blending: THREE.AdditiveBlending,
        });
        
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        
        // Position on globe surface
        ring.position.set(x, y, z);
        
        // Orient ring to face outward from globe center
        ring.lookAt(0, 0, 0);
        ring.rotateX(Math.PI);
        
        // Store animation data
        (ring as any).userData = {
          startDelay: index * 200 + i * 400,
          animationOffset: i * 0.5,
          baseScale: 1,
          color: point.color,
          originalOpacity: 0.9 - i * 0.15, // Increased brightness
        };
        
        ripplesGroup.add(ring);
      }

      // Add a small glowing dot at the center
      const dotGeometry = new THREE.SphereGeometry(0.5, 16, 16); // Increased size from 0.3 to 0.5
      const dotMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color(point.color),
        transparent: true,
        opacity: 1.0, // Maximum brightness
        blending: THREE.AdditiveBlending,
      });
      
      const dot = new THREE.Mesh(dotGeometry, dotMaterial);
      dot.position.set(x, y, z);
      
      (dot as any).userData = {
        isPulseDot: true,
        baseScale: 1,
        color: point.color,
      };
      
      ripplesGroup.add(dot);
    });

    ripplesRef.current = ripplesGroup;
    globeRef.current.add(ripplesGroup);

    // Simple arcs with site color theme
    if (arcs && arcs.length > 0) {
      globeInstance
        .arcsData(arcs)
        .arcColor('color')
        .arcDashLength(globeConfig.arcLength || 0.4)
        .arcDashGap(0.2)
        .arcDashInitialGap(() => Math.random())
        .arcDashAnimateTime(globeConfig.arcTime || 2000)
        .arcsTransitionDuration(1000)
        .arcStroke(1.5) // Thicker arcs for better visibility
        .arcAltitude(0.3)
        .arcAltitudeAutoScale(0.3);

      // Create traveling light particles along arcs
      const arcLightsGroup = new THREE.Group();
      
      arcs.forEach((arc, arcIndex) => {
        // Create multiple light particles per arc with trail effect
        const particlesPerArc = 5; // More particles for better flow
        
        for (let i = 0; i < particlesPerArc; i++) {
          // Main particle
          const particleGeometry = new THREE.SphereGeometry(1.0, 16, 16);
          const particleMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color(arc.color),
            transparent: true,
            opacity: 1.0,
            blending: THREE.AdditiveBlending,
          });
          
          const particle = new THREE.Mesh(particleGeometry, particleMaterial);
          
          // Store arc data for animation
          (particle as any).userData = {
            startLat: arc.startLat,
            startLng: arc.startLng,
            endLat: arc.endLat,
            endLng: arc.endLng,
            progress: i / particlesPerArc, // Evenly stagger particles
            speed: 0.001, // Slightly faster
            color: arc.color,
            arcIndex: arcIndex,
            isMainParticle: true,
          };
          
          arcLightsGroup.add(particle);
          
          // Add trail particles (smaller, following particles)
          for (let t = 1; t <= 3; t++) {
            const trailGeometry = new THREE.SphereGeometry(0.7 - t * 0.15, 12, 12);
            const trailMaterial = new THREE.MeshBasicMaterial({
              color: new THREE.Color(arc.color),
              transparent: true,
              opacity: 0.7 - t * 0.2,
              blending: THREE.AdditiveBlending,
            });
            
            const trail = new THREE.Mesh(trailGeometry, trailMaterial);
            
            (trail as any).userData = {
              startLat: arc.startLat,
              startLng: arc.startLng,
              endLat: arc.endLat,
              endLng: arc.endLng,
              progress: i / particlesPerArc,
              speed: 0.001,
              color: arc.color,
              arcIndex: arcIndex,
              isTrail: true,
              trailDelay: t * 0.02, // Trail follows behind
              trailOpacity: 0.7 - t * 0.2,
            };
            
            arcLightsGroup.add(trail);
          }
        }
        
        // Add glow effect at arc endpoints
        [
          { lat: arc.startLat, lng: arc.startLng },
          { lat: arc.endLat, lng: arc.endLng }
        ].forEach(point => {
          const glowGeometry = new THREE.SphereGeometry(0.6, 16, 16);
          const glowMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color(arc.color),
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
          });
          
          const glow = new THREE.Mesh(glowGeometry, glowMaterial);
          
          const phi = (90 - point.lat) * (Math.PI / 180);
          const theta = (point.lng + 180) * (Math.PI / 180);
          const radius = 100;
          
          glow.position.set(
            -radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
          );
          
          (glow as any).userData = {
            isEndpointGlow: true,
            baseScale: 1,
          };
          
          arcLightsGroup.add(glow);
        });
      });
      
      arcLightsRef.current = arcLightsGroup;
      globeRef.current.add(arcLightsGroup);
    }

    // Create burst particles pool
    const burstGroup = new THREE.Group();
    burstParticlesRef.current = burstGroup;
    globeRef.current.add(burstGroup);

    setGlobe(globeInstance);
    globeRef.current.add(globeInstance);

    return () => {
      if (globeRef.current && globeInstance) {
        globeRef.current.remove(globeInstance);
      }
      if (globeRef.current && ripplesRef.current) {
        globeRef.current.remove(ripplesRef.current);
      }
      if (globeRef.current && arcLightsRef.current) {
        globeRef.current.remove(arcLightsRef.current);
      }
      if (globeRef.current && burstParticlesRef.current) {
        globeRef.current.remove(burstParticlesRef.current);
      }
    };
  }, [data, arcs, globeConfig]);

  // Animation loop for ripples, arc lights, and rotation
  useFrame((state) => {
    if (globe && globeConfig.autoRotate) {
      globe.rotation.y += (globeConfig.autoRotateSpeed || 0.002);
    }

    // Animate ripple rings
    if (ripplesRef.current) {
      const time = state.clock.elapsedTime;

      ripplesRef.current.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        const userData = mesh.userData;

        if (userData.isPulseDot) {
          // Pulse the center dots
          const pulse = 1 + Math.sin(time * 3) * 0.2;
          mesh.scale.set(pulse, pulse, pulse);
          
          // Gentle glow pulse
          if (mesh.material instanceof THREE.MeshBasicMaterial) {
            mesh.material.opacity = 0.8 + Math.sin(time * 3) * 0.2;
          }
        } else {
          // Ripple animation
          const animTime = (time + userData.animationOffset) % 2; // 2 second loop
          const scale = 1 + animTime * 2; // Expand outward
          const opacity = userData.originalOpacity * (1 - animTime / 2); // Fade out
          
          mesh.scale.set(scale, scale, 1);
          
          if (mesh.material instanceof THREE.MeshBasicMaterial) {
            mesh.material.opacity = Math.max(0, opacity);
          }
        }
      });
    }

    // Animate traveling lights along arcs
    if (arcLightsRef.current && burstParticlesRef.current) {
      const time = state.clock.elapsedTime;

      // Function to create burst explosion
      const createBurst = (position: THREE.Vector3, color: string) => {
        const burstParticles: THREE.Mesh[] = [];
        const particleCount = 20; // Number of particles in burst
        
        for (let i = 0; i < particleCount; i++) {
          const size = Math.random() * 0.4 + 0.2;
          const geometry = new THREE.SphereGeometry(size, 8, 8);
          const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color(color),
            transparent: true,
            opacity: 1.0,
            blending: THREE.AdditiveBlending,
          });
          
          const particle = new THREE.Mesh(geometry, material);
          particle.position.copy(position);
          
          // Random direction for explosion
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          const speed = Math.random() * 0.5 + 0.3;
          
          (particle as any).userData = {
            velocity: new THREE.Vector3(
              Math.sin(phi) * Math.cos(theta) * speed,
              Math.sin(phi) * Math.sin(theta) * speed,
              Math.cos(phi) * speed
            ),
            startSize: size,
          };
          
          burstParticlesRef.current!.add(particle);
          burstParticles.push(particle);
        }
        
        activeBurstsRef.current.push({
          position,
          startTime: Date.now(),
          duration: 800, // Burst lasts 800ms
          color,
          particles: burstParticles,
        });
      };

      arcLightsRef.current.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        const userData = mesh.userData;

        if (userData.isEndpointGlow) {
          // Pulse endpoint glows
          const pulse = 1 + Math.sin(time * 4 + userData.baseScale) * 0.3;
          mesh.scale.set(pulse, pulse, pulse);
        } else {
          // Animate particle along arc path
          if (userData.isTrail) {
            // Trail particles follow with delay
            userData.progress += userData.speed;
            if (userData.progress > 1 + userData.trailDelay) {
              userData.progress = 0;
            }
            const progress = Math.max(0, userData.progress - userData.trailDelay);
            if (progress <= 0) {
              mesh.visible = false;
              return;
            } else {
              mesh.visible = true;
            }
            userData.currentProgress = Math.min(1, progress);
          } else {
            // Main particle
            const oldProgress = userData.progress;
            userData.progress += userData.speed;
            
            // Trigger burst when reaching destination (progress crosses 1.0)
            if (oldProgress < 1.0 && userData.progress >= 1.0 && userData.isMainParticle) {
              // Calculate destination position
              const phi = (90 - userData.endLat) * (Math.PI / 180);
              const theta = (userData.endLng + 180) * (Math.PI / 180);
              const radius = 100;
              
              const burstPos = new THREE.Vector3(
                -radius * Math.sin(phi) * Math.cos(theta),
                radius * Math.cos(phi),
                radius * Math.sin(phi) * Math.sin(theta)
              );
              
              createBurst(burstPos, userData.color);
            }
            
            if (userData.progress > 1) {
              userData.progress = 0;
            }
            userData.currentProgress = userData.progress;
          }

          const progress = userData.currentProgress;
          
          // Calculate position along arc using cubic bezier curve
          const startLat = userData.startLat;
          const startLng = userData.startLng;
          const endLat = userData.endLat;
          const endLng = userData.endLng;
          
          // Interpolate lat/lng
          const lat = startLat + (endLat - startLat) * progress;
          const lng = startLng + (endLng - startLng) * progress;
          
          // Add arc altitude (parabolic curve)
          const arcAltitude = Math.sin(progress * Math.PI) * 30; // Peak altitude
          
          const phi = (90 - lat) * (Math.PI / 180);
          const theta = (lng + 180) * (Math.PI / 180);
          const radius = 100 + arcAltitude;
          
          mesh.position.set(
            -radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
          );
          
          // Scale and opacity based on position (fade at ends, bright in middle)
          const fadeProgress = Math.sin(progress * Math.PI);
          const scale = 0.5 + fadeProgress * 0.8;
          mesh.scale.set(scale, scale, scale);
          
          if (mesh.material instanceof THREE.MeshBasicMaterial) {
            mesh.material.opacity = 0.6 + fadeProgress * 0.4;
          }
        }
      });
      
      // Animate active bursts
      const now = Date.now();
      activeBurstsRef.current = activeBurstsRef.current.filter(burst => {
        const elapsed = now - burst.startTime;
        const progress = elapsed / burst.duration;
        
        if (progress >= 1) {
          // Remove expired burst particles
          burst.particles.forEach(particle => {
            burstParticlesRef.current?.remove(particle);
            particle.geometry.dispose();
            (particle.material as THREE.Material).dispose();
          });
          return false; // Remove from active bursts
        }
        
        // Animate burst particles
        burst.particles.forEach(particle => {
          const userData = (particle as any).userData;
          
          // Move particles outward
          particle.position.add(userData.velocity);
          
          // Slow down over time
          userData.velocity.multiplyScalar(0.95);
          
          // Fade out and shrink
          const fadeProgress = 1 - progress;
          if (particle.material instanceof THREE.MeshBasicMaterial) {
            particle.material.opacity = fadeProgress;
          }
          
          const scale = fadeProgress * 1.5; // Grow slightly then fade
          particle.scale.set(scale, scale, scale);
        });
        
        return true; // Keep in active bursts
      });
    }
  });

  return (
    <group ref={globeRef}>
      {/* GitHub-style lighting with site colors */}
      <ambientLight color="#FFFFFF" intensity={0.6} />
      <directionalLight
        color="#FF6B35"
        position={[-2, 0.5, 1.5]}
        intensity={0.8}
      />
    </group>
  );
}

export function GitHubGlobe({ className = '' }: { className?: string }) {
  const globeConfig = {
    pointSize: 1.2,
    globeColor: '#0d1117',
    showAtmosphere: true,
    atmosphereColor: '#FF6B35',
    atmosphereAltitude: 0.15,
    emissive: '#FF6B35',
    emissiveIntensity: 0.2,
    shininess: 0.1,
    polygonColor: 'rgba(255, 107, 53, 0.1)',
    ambientLight: '#FFFFFF',
    directionalLeftLight: '#FF6B35',
    directionalTopLight: '#004E89',
    pointLight: '#FF6B35',
    arcTime: 2000,
    arcLength: 0.4,
    rings: 1,
    maxRings: 3,
    initialPosition: { lat: 20, lng: 0 },
    autoRotate: true,
    autoRotateSpeed: 0.001,
  };

  // Sample data points representing GitHub activity hotspots with site colors
  const colors = ['#FF6B35', '#004E89', '#06D6A0', '#FFD60A', '#EF476F'];
  const sampleData: Position[] = [
    // North America
    { lat: 37.7749, lng: -122.4194, size: 0.15, color: colors[0], label: 'San Francisco' },
    { lat: 40.7128, lng: -74.006, size: 0.15, color: colors[1], label: 'New York' },
    { lat: 43.6532, lng: -79.3832, size: 0.15, color: colors[2], label: 'Toronto' },
    { lat: 47.6062, lng: -122.3321, size: 0.15, color: colors[3], label: 'Seattle' },
    { lat: 34.0522, lng: -118.2437, size: 0.15, color: colors[4], label: 'Los Angeles' },
    { lat: 25.7617, lng: -80.1918, size: 0.15, color: colors[0], label: 'Miami' },
    
    // Europe
    { lat: 51.5074, lng: -0.1278, size: 0.15, color: colors[1], label: 'London' },
    { lat: 52.52, lng: 13.405, size: 0.15, color: colors[2], label: 'Berlin' },
    { lat: 48.8566, lng: 2.3522, size: 0.15, color: colors[3], label: 'Paris' },
    { lat: 41.9028, lng: 12.4964, size: 0.15, color: colors[4], label: 'Rome' },
    { lat: 40.4168, lng: -3.7038, size: 0.15, color: colors[0], label: 'Madrid' },
    { lat: 52.3676, lng: 4.9041, size: 0.15, color: colors[1], label: 'Amsterdam' },
    { lat: 55.7558, lng: 37.6173, size: 0.15, color: colors[2], label: 'Moscow' },
    { lat: 50.0755, lng: 14.4378, size: 0.15, color: colors[3], label: 'Prague' },
    { lat: 59.3293, lng: 18.0686, size: 0.15, color: colors[4], label: 'Stockholm' },
    
    // Asia
    { lat: 35.6762, lng: 139.6503, size: 0.15, color: colors[0], label: 'Tokyo' },
    { lat: 28.6139, lng: 77.209, size: 0.15, color: colors[1], label: 'New Delhi' },
    { lat: 19.076, lng: 72.8777, size: 0.15, color: colors[2], label: 'Mumbai' },
    { lat: 12.9716, lng: 77.5946, size: 0.15, color: colors[3], label: 'Bangalore' },
    { lat: 1.3521, lng: 103.8198, size: 0.15, color: colors[4], label: 'Singapore' },
    { lat: 39.9042, lng: 116.4074, size: 0.15, color: colors[0], label: 'Beijing' },
    { lat: 31.2304, lng: 121.4737, size: 0.15, color: colors[1], label: 'Shanghai' },
    { lat: 37.5665, lng: 126.978, size: 0.15, color: colors[2], label: 'Seoul' },
    { lat: 22.3193, lng: 114.1694, size: 0.15, color: colors[3], label: 'Hong Kong' },
    { lat: 13.7563, lng: 100.5018, size: 0.15, color: colors[4], label: 'Bangkok' },
    { lat: 25.2048, lng: 55.2708, size: 0.15, color: colors[0], label: 'Dubai' },
    { lat: 32.0853, lng: 34.7818, size: 0.15, color: colors[1], label: 'Tel Aviv' },
    
    // Oceania
    { lat: -33.8688, lng: 151.2093, size: 0.15, color: colors[2], label: 'Sydney' },
    { lat: -37.8136, lng: 144.9631, size: 0.15, color: colors[3], label: 'Melbourne' },
    { lat: -36.8485, lng: 174.7633, size: 0.15, color: colors[4], label: 'Auckland' },
    
    // South America
    { lat: -23.5505, lng: -46.6333, size: 0.15, color: colors[0], label: 'São Paulo' },
    { lat: -22.9068, lng: -43.1729, size: 0.15, color: colors[1], label: 'Rio de Janeiro' },
    { lat: -34.6037, lng: -58.3816, size: 0.15, color: colors[2], label: 'Buenos Aires' },
    { lat: 4.7110, lng: -74.0721, size: 0.15, color: colors[3], label: 'Bogotá' },
    
    // Africa
    { lat: -26.2041, lng: 28.0473, size: 0.15, color: colors[4], label: 'Johannesburg' },
    { lat: 30.0444, lng: 31.2357, size: 0.15, color: colors[0], label: 'Cairo' },
    { lat: -1.2921, lng: 36.8219, size: 0.15, color: colors[1], label: 'Nairobi' },
    { lat: 33.9716, lng: -6.8498, size: 0.15, color: colors[2], label: 'Rabat' },
  ];

  // Sample arcs representing connections with site colors
  // Special focus on Indian cities with bright orange connections
  const sampleArcs: Arc[] = [
    // Indian city connections (bright orange)
    {
      startLat: 28.6139, // New Delhi
      startLng: 77.209,
      endLat: 19.076, // Mumbai
      endLng: 72.8777,
      color: 'rgba(255, 184, 77, 0.8)', // Bright orange for India
    },
    {
      startLat: 19.076, // Mumbai
      startLng: 72.8777,
      endLat: 12.9716, // Bangalore
      endLng: 77.5946,
      color: 'rgba(255, 184, 77, 0.8)',
    },
    {
      startLat: 12.9716, // Bangalore
      startLng: 77.5946,
      endLat: 28.6139, // New Delhi
      endLng: 77.209,
      color: 'rgba(255, 184, 77, 0.8)',
    },
    // India to international hubs
    {
      startLat: 28.6139, // New Delhi
      startLng: 77.209,
      endLat: 1.3521, // Singapore
      endLng: 103.8198,
      color: 'rgba(255, 107, 53, 0.7)',
    },
    {
      startLat: 19.076, // Mumbai
      startLng: 72.8777,
      endLat: 25.2048, // Dubai
      endLng: 55.2708,
      color: 'rgba(255, 107, 53, 0.7)',
    },
    {
      startLat: 12.9716, // Bangalore
      startLng: 77.5946,
      endLat: 37.7749, // San Francisco
      endLng: -122.4194,
      color: 'rgba(255, 107, 53, 0.7)',
    },
    // Global connections
    {
      startLat: 37.7749,
      startLng: -122.4194,
      endLat: 51.5074,
      endLng: -0.1278,
      color: 'rgba(0, 78, 137, 0.6)',
    },
    {
      startLat: 51.5074,
      startLng: -0.1278,
      endLat: 35.6762,
      endLng: 139.6503,
      color: 'rgba(6, 214, 160, 0.6)',
    },
    {
      startLat: 40.7128,
      startLng: -74.006,
      endLat: -23.5505,
      endLng: -46.6333,
      color: 'rgba(255, 214, 10, 0.6)',
    },
    {
      startLat: 35.6762,
      startLng: 139.6503,
      endLat: 37.5665,
      endLng: 126.978,
      color: 'rgba(239, 71, 111, 0.6)',
    },
    {
      startLat: -33.8688, // Sydney
      startLng: 151.2093,
      endLat: 1.3521, // Singapore
      endLng: 103.8198,
      color: 'rgba(6, 214, 160, 0.6)',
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
