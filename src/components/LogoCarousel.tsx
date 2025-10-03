'use client';

import { useEffect, useRef } from 'react';
import CelebrationIcon from '@mui/icons-material/Celebration';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import DescriptionIcon from '@mui/icons-material/Description';
import PublicIcon from '@mui/icons-material/Public';
import SchoolIcon from '@mui/icons-material/School';
import CodeIcon from '@mui/icons-material/Code';
import FavoriteIcon from '@mui/icons-material/Favorite';
import LockOpenIcon from '@mui/icons-material/LockOpen';

interface Program {
  name: string;
  icon: React.ElementType;
  url: string;
  color: string;
  description: string;
}

const programs: Program[] = [
  {
    name: 'Hacktoberfest',
    icon: CelebrationIcon,
    url: 'https://hacktoberfest.com/',
    color: '#FF6B35',
    description: 'Annual celebration of open source',
  },
  {
    name: 'Google Summer of Code',
    icon: WbSunnyIcon,
    url: 'https://summerofcode.withgoogle.com/',
    color: '#FBBC04',
    description: 'Paid summer internship program',
  },
  {
    name: 'Google Season of Docs',
    icon: DescriptionIcon,
    url: 'https://developers.google.com/season-of-docs',
    color: '#4285F4',
    description: 'Technical writing program',
  },
  {
    name: 'Outreachy',
    icon: PublicIcon,
    url: 'https://www.outreachy.org/',
    color: '#7C3AED',
    description: 'Diversity in tech internships',
  },
  {
    name: 'MLH Fellowship',
    icon: SchoolIcon,
    url: 'https://fellowship.mlh.io/',
    color: '#E11D48',
    description: 'Remote software engineering program',
  },
  {
    name: 'LFX Mentorship',
    icon: CodeIcon,
    url: 'https://lfx.linuxfoundation.org/tools/mentorship/',
    color: '#0EA5E9',
    description: 'Linux Foundation mentorship',
  },
  {
    name: 'GitHub Sponsors',
    icon: FavoriteIcon,
    url: 'https://github.com/sponsors',
    color: '#EA4AAA',
    description: 'Support open source maintainers',
  },
  {
    name: 'Open Source Initiative',
    icon: LockOpenIcon,
    url: 'https://opensource.org/',
    color: '#10B981',
    description: 'Promoting open source software',
  },
];

export function LogoCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    let scrollPosition = 0;
    const scrollSpeed = 0.5;

    const animate = () => {
      scrollPosition += scrollSpeed;
      
      if (scrollPosition >= scrollContainer.scrollWidth / 2) {
        scrollPosition = 0;
      }
      
      scrollContainer.scrollLeft = scrollPosition;
      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="w-full overflow-hidden bg-gradient-to-r from-transparent via-muted/50 to-transparent py-8 my-12">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold mb-2">Supported Open Source Programs</h3>
        <p className="text-muted-foreground">
          Join these amazing programs and contribute to open source!
        </p>
      </div>
      
      <div
        ref={scrollRef}
        className="flex gap-8 overflow-hidden whitespace-nowrap"
        style={{ scrollBehavior: 'auto' }}
      >
        {/* Duplicate the programs array for seamless loop */}
        {[...programs, ...programs].map((program, index) => {
          const IconComponent = program.icon;
          return (
            <a
              key={`${program.name}-${index}`}
              href={program.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-col items-center justify-center min-w-[240px] p-6 rounded-lg border bg-card hover:bg-accent transition-all duration-300 hover:scale-105 hover:shadow-lg group"
              style={{
                borderColor: program.color + '40',
              }}
            >
              <div className="mb-3 transition-transform duration-300 group-hover:scale-110">
                <IconComponent
                  sx={{
                    fontSize: 72,
                    color: program.color,
                    filter: `drop-shadow(0 0 10px ${program.color})`
                  }}
                />
              </div>
              <div className="text-sm font-semibold text-center whitespace-normal mb-2">
                {program.name}
              </div>
              <div className="text-xs text-muted-foreground text-center whitespace-normal">
                {program.description}
              </div>
            </a>
          );
        })}
      </div>
      
      <div className="text-center mt-6 text-sm text-muted-foreground">
        <p>Click any program to learn more and start your open source journey!</p>
      </div>
    </div>
  );
}

