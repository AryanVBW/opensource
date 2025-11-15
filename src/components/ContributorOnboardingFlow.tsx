'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { IoMdCheckmark } from 'react-icons/io';
import { LuLoader } from 'react-icons/lu';
import { cn } from '@/lib/utils';
import styles from './ContributorOnboardingFlow.module.css';

interface StepConfig {
  id: string;
  title: string;
  description: string;
  accent: string;
  showLineLoader?: boolean;
}

type StepState = 'upcoming' | 'active' | 'done';
type AccentStyle = CSSProperties & { '--accent'?: string };

const STEP_DURATION_MS = 2600;

const steps: StepConfig[] = [
  {
    id: 'sync',
    title: 'Syncing live stats',
    description: 'Contacting GitHub & Supabase for the latest contributor signals.',
    accent: '#f97316',
  },
  {
    id: 'contributors',
    title: 'Loading contributors',
    description: 'Building contributor graphs, badges, and PR breakdowns.',
    accent: '#c084fc',
    showLineLoader: true,
  },
  {
    id: 'hall-of-fame',
    title: 'Polishing the Hall of Fame',
    description: 'Staging podium animations and celebratory overlays.',
    accent: '#0dd394',
  },
];

export function ContributorOnboardingFlow() {
  const [activeStep, setActiveStep] = useState(0);
  const [lineProgress, setLineProgress] = useState(12);
  const [genericProgress, setGenericProgress] = useState(10);

  useEffect(() => {
    const timers = steps.map((_step, index) =>
      window.setTimeout(() => {
        setActiveStep(index);
      }, index * STEP_DURATION_MS)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (activeStep === 1) {
      setLineProgress(12);
      const interval = window.setInterval(() => {
        setLineProgress((prev) => {
          if (prev >= 96) {
            clearInterval(interval);
            return 96;
          }
          return Math.min(96, prev + Math.random() * 8 + 4);
        });
      }, 220);

      return () => clearInterval(interval);
    }

    if (activeStep > 1) {
      setLineProgress(100);
    }
  }, [activeStep]);

  useEffect(() => {
    if (activeStep === 1) {
      return;
    }

    setGenericProgress(12);
    const interval = window.setInterval(() => {
      setGenericProgress((prev) => {
        if (prev >= 98) {
          clearInterval(interval);
          return 98;
        }
        return Math.min(98, prev + Math.random() * 10 + 6);
      });
    }, 220);

    return () => clearInterval(interval);
  }, [activeStep]);

  const isComplete = activeStep === steps.length - 1 && genericProgress >= 95;

  const getCardState = (index: number): StepState => {
    if (index < activeStep) return 'done';
    if (index === activeStep) return 'active';
    return 'upcoming';
  };

  const getProgressForStep = (state: StepState, step: StepConfig) => {
    if (state === 'done') {
      return 100;
    }

    if (state === 'active') {
      return step.showLineLoader ? Math.min(lineProgress, 100) : Math.min(genericProgress, 100);
    }

    return 18;
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.glow} />
      <div className={styles.grid} />
      <div className={styles.shell}>
        <div className={styles.badge}>Contributor onboarding</div>
        <h1 className={styles.title}>Preparing your Hall of Fame moment</h1>
        <p className={styles.subtitle}>
          We’re syncing live GitHub activity, assembling contributor stats, and polishing the podium reveal.
        </p>

        <div className={styles.stack}>
          <div className={styles.fadeTop} />
          <div className={styles.fadeBottom} />
          {steps.map((step, index) => {
            const state = getCardState(index);
            const accentStyle: AccentStyle = { '--accent': step.accent };
            const progressWidth = getProgressForStep(state, step);

            return (
              <div
                key={step.id}
                className={cn(
                  styles.card,
                  state === 'active' && styles.cardActive,
                  state === 'done' && styles.cardDone,
                  state === 'upcoming' && styles.cardMuted,
                )}
                style={accentStyle}
              >
                <div className={styles.cardHeader}>
                  <div
                    className={cn(
                      styles.statusIconWrap,
                      state === 'done' && styles.statusIconDone,
                      state === 'active' && styles.statusIconActive,
                    )}
                  >
                    {state === 'done' ? (
                      <IoMdCheckmark />
                    ) : (
                      <LuLoader className={cn(styles.loaderIcon, state === 'active' && styles.spin)} />
                    )}
                  </div>
                  <div>
                    <p className={styles.cardTitle}>{step.title}</p>
                    <p className={styles.cardSubtitle}>{step.description}</p>
                  </div>
                </div>
                <div className={styles.barTrack}>
                  <motion.div
                    className={styles.barFill}
                    animate={{ width: `${progressWidth}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.helper}>
          {isComplete ? 'All set — contributors are ready to shine ✨' : 'Hang tight while we stage the experience.'}
        </div>
      </div>
    </div>
  );
}
