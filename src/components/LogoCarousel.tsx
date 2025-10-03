'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';

interface Program {
  name: string;
  logo: string;
  url: string;
  description: string;
}

const programs: Program[] = [
  {
    name: 'Hacktoberfest',
    logo: '/logos/hacktoberfest.svg',
    url: 'https://hacktoberfest.com/',
    description: 'Annual celebration of open source',
  },
  {
    name: 'Google Summer of Code',
    logo: '/logos/GSoC.png',
    url: 'https://summerofcode.withgoogle.com/',
    description: 'Paid summer internship program',
  },
  {
    name: 'Google Season of Docs',
    logo: '/logos/SeasonOfDocs.png',
    url: 'https://developers.google.com/season-of-docs',
    description: 'Technical writing program',
  },
  {
    name: 'Outreachy',
    logo: '/logos/Outreachy.svg',
    url: 'https://www.outreachy.org/',
    description: 'Diversity in tech internships',
  },
  {
    name: 'MLH Fellowship',
    logo: '/logos/mlh.svg',
    url: 'https://fellowship.mlh.io/',
    description: 'Remote software engineering program',
  },
  {
    name: 'LFX Mentorship',
    logo: '/logos/lfx.svg',
    url: 'https://lfx.linuxfoundation.org/tools/mentorship/',
    description: 'Linux Foundation mentorship',
  },
  {
    name: 'Open Source Initiative',
    logo: '/logos/open_source_initiative.webp',
    url: 'https://opensource.org/',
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
    <div className="w-full overflow-hidden py-12 my-12">
      <div className="text-center mb-8">
        <h3 className="text-3xl font-bold mb-3 bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 bg-clip-text text-transparent">
          Supported Open Source Programs
        </h3>
        <p className="text-muted-foreground text-lg">
          Join these amazing programs and contribute to open source!
        </p>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-12 overflow-hidden whitespace-nowrap px-4"
        style={{ scrollBehavior: 'auto' }}
      >
        {/* Duplicate the programs array for seamless loop */}
        {[...programs, ...programs].map((program, index) => (
          <a
            key={`${program.name}-${index}`}
            href={program.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-col items-center justify-center min-w-[200px] transition-all duration-300 hover:scale-110 group"
          >
            <div className="mb-4 transition-transform duration-300 group-hover:scale-110 relative w-32 h-32 flex items-center justify-center">
              <Image
                src={program.logo}
                alt={program.name}
                width={128}
                height={128}
                className="object-contain filter group-hover:drop-shadow-2xl transition-all duration-300"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                }}
              />
            </div>
            <div className="text-base font-bold text-center whitespace-normal mb-2 group-hover:text-orange-500 transition-colors">
              {program.name}
            </div>
            <div className="text-xs text-muted-foreground text-center whitespace-normal max-w-[180px]">
              {program.description}
            </div>
          </a>
        ))}
      </div>

      <div className="text-center mt-8 text-sm text-muted-foreground">
        <p>Click any program to learn more and start your open source journey!</p>
      </div>
    </div>
  );
}

