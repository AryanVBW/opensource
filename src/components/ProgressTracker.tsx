'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import WavingHandIcon from '@mui/icons-material/WavingHand';
import StarIcon from '@mui/icons-material/Star';
import SettingsIcon from '@mui/icons-material/Settings';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ForkRightIcon from '@mui/icons-material/ForkRight';
import DownloadIcon from '@mui/icons-material/Download';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CircularProgress from '@mui/material/CircularProgress';
import MinimizeIcon from '@mui/icons-material/Minimize';
import MaximizeIcon from '@mui/icons-material/Maximize';
import styles from './ProgressTracker.module.css';

interface Step {
  id: string;
  title: string;
  path: string;
  icon: React.ElementType;
  color: string;
}

const learningSteps: Step[] = [
  { id: '1', title: 'Introduction', path: '/docs/getting-started', icon: WavingHandIcon, color: '#FF6B35' },
  { id: '2', title: 'Open Source Programs', path: '/docs/getting-started/programs', icon: StarIcon, color: '#FFD60A' },
  { id: '3', title: 'Setup Git', path: '/docs/getting-started/setup-git', icon: SettingsIcon, color: '#004E89' },
  { id: '4', title: 'GitHub Basics', path: '/docs/getting-started/what-is-github', icon: MenuBookIcon, color: '#7C3AED' },
  { id: '5', title: 'Fork Repository', path: '/docs/tutorials/fork-repository', icon: ForkRightIcon, color: '#06D6A0' },
  { id: '6', title: 'Clone Repository', path: '/docs/tutorials/clone-repository', icon: DownloadIcon, color: '#004E89' },
  { id: '7', title: 'Create Branch', path: '/docs/tutorials/create-branch', icon: AccountTreeIcon, color: '#10B981' },
  { id: '8', title: 'Make Changes', path: '/docs/tutorials/make-changes', icon: EditIcon, color: '#FF6B35' },
  { id: '9', title: 'Commit Changes', path: '/docs/tutorials/commit-changes', icon: SaveIcon, color: '#7C3AED' },
  { id: '10', title: 'Push Changes', path: '/docs/tutorials/push-changes', icon: RocketLaunchIcon, color: '#EF476F' },
  { id: '11', title: 'Create Pull Request', path: '/docs/tutorials/create-pr', icon: TrackChangesIcon, color: '#FFD60A' },
  { id: '12', title: 'Code Review', path: '/docs/tutorials/respond-feedback', icon: VisibilityIcon, color: '#06D6A0' },
];

export function ProgressTracker() {
  const pathname = usePathname();
  const [currentStep, setCurrentStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [size, setSize] = useState({ width: 384, height: 'auto' as string | number });
  const [isResizing, setIsResizing] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    // Load completed steps from localStorage
    const saved = localStorage.getItem('hacktoberfest-progress');
    if (saved) {
      setCompletedSteps(JSON.parse(saved));
    }

    // Load saved size from localStorage
    const savedSize = localStorage.getItem('progress-tracker-size');
    if (savedSize) {
      setSize(JSON.parse(savedSize));
    }

    // Load minimized state
    const savedMinimized = localStorage.getItem('progress-tracker-minimized');
    if (savedMinimized) {
      setIsMinimized(JSON.parse(savedMinimized));
    }
  }, []);

  useEffect(() => {
    // Find current step based on pathname - use exact matching for more precision
    // Sort by path length (longest first) to match more specific paths first
    const sortedSteps = [...learningSteps].sort((a, b) => b.path.length - a.path.length);
    const stepIndex = sortedSteps.findIndex((step) => pathname === step.path || pathname.startsWith(step.path + '/'));
    
    // Get the actual index in the original learningSteps array
    const actualStepIndex = stepIndex >= 0 
      ? learningSteps.findIndex(step => step.id === sortedSteps[stepIndex].id)
      : -1;
    
    setCurrentStep(actualStepIndex);
  }, [pathname, completedSteps]);

  const markComplete = (stepId: string) => {
    if (!completedSteps.includes(stepId)) {
      const newCompleted = [...completedSteps, stepId];
      setCompletedSteps(newCompleted);
      localStorage.setItem('hacktoberfest-progress', JSON.stringify(newCompleted));
      
      // Automatically move to next step if available
      if (currentStep >= 0 && currentStep < learningSteps.length - 1) {
        // Navigate to next step after a short delay
        setTimeout(() => {
          const nextStep = learningSteps[currentStep + 1];
          if (nextStep) {
            window.location.href = nextStep.path;
          }
        }, 1000);
      }
    }
  };

  const toggleMinimize = () => {
    const newMinimized = !isMinimized;
    setIsMinimized(newMinimized);
    localStorage.setItem('progress-tracker-minimized', JSON.stringify(newMinimized));
  };

  const resetProgress = () => {
    if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
      setCompletedSteps([]);
      localStorage.removeItem('hacktoberfest-progress');
    }
  };

  const handleResize = (e: React.MouseEvent, direction: 'width' | 'height' | 'both') => {
    e.preventDefault();
    setIsResizing(true);

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = typeof size.width === 'number' ? size.width : 384;
    const startHeight = typeof size.height === 'number' ? size.height : 500;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = startX - moveEvent.clientX;
      const deltaY = moveEvent.clientY - startY;

      const newSize = { ...size };

      if (direction === 'width' || direction === 'both') {
        const newWidth = Math.max(300, Math.min(600, startWidth + deltaX));
        newSize.width = newWidth;
      }

      if (direction === 'height' || direction === 'both') {
        const newHeight = Math.max(400, Math.min(800, startHeight + deltaY));
        newSize.height = newHeight;
      }

      setSize(newSize);
    };

    const onMouseUp = () => {
      setIsResizing(false);
      localStorage.setItem('progress-tracker-size', JSON.stringify(size));
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const progress = (completedSteps.length / learningSteps.length) * 100;

  return (
    <div 
      className="fixed bottom-4 right-4 z-50 transition-all duration-500 ease-in-out"
      style={{ 
        width: isMinimized ? '120px' : `${size.width}px`,
        height: isMinimized ? '120px' : (size.height === 'auto' ? 'auto' : `${size.height}px`),
      }}
    >
      {/* Minimized View */}
      {isMinimized ? (
        <div
          onClick={toggleMinimize}
          className={`w-full h-full border-2 border-orange-500/30 rounded-2xl shadow-2xl cursor-pointer hover:scale-105 transition-all duration-300 flex items-center justify-center relative overflow-hidden group ${styles.minimizedContainer}`}
        >
          {/* Animated background gradient - more transparent */}
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-blue-500/5 animate-pulse-slow" />

          {/* Subtle grid pattern overlay */}
          <div className={`absolute inset-0 opacity-10 ${styles.minimizedGridPattern}`} />
          
          {/* Circular Progress in Minimized View */}
          <div className="relative z-10">
            <CircularProgress
              variant="determinate"
              value={progress}
              size={80}
              thickness={5}
              sx={{
                color: '#FF6B35',
                '& .MuiCircularProgress-circle': {
                  strokeLinecap: 'round',
                  filter: 'drop-shadow(0 0 8px rgba(255, 107, 53, 0.8))',
                },
              }}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-purple-500 bg-clip-text text-transparent">
                {Math.round(progress)}%
              </span>
              <span className="text-[8px] text-muted-foreground mt-0.5">
                {completedSteps.length}/{learningSteps.length}
              </span>
            </div>
          </div>

          {/* Expand hint */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-orange-500 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
            Click to expand
          </div>
        </div>
      ) : (
        /* Expanded View - Enhanced Transparency */
        <div
          className={`h-full overflow-y-auto relative rounded-2xl border-2 border-orange-500/20 shadow-2xl transition-all duration-300 ${isResizing ? 'select-none' : ''} ${styles.expandedContainer}`}
        >
          {/* Enhanced glass effect overlay with subtle gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/3 via-transparent to-transparent pointer-events-none rounded-2xl" />

          {/* Subtle grid pattern for modern UI feel */}
          <div className={`absolute inset-0 opacity-5 pointer-events-none rounded-2xl ${styles.gridPattern}`} />

          {/* Animated shimmer effect */}
          <div className={`absolute inset-0 pointer-events-none rounded-2xl overflow-hidden ${styles.shimmerEffect}`} />
          
          <div className="relative z-10 p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrackChangesIcon sx={{ fontSize: 20, color: '#FF6B35' }} />
              <h4 className="font-bold text-base">Your Progress</h4>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-orange-500">
                {completedSteps.length}/{learningSteps.length}
              </span>
              <button
                onClick={resetProgress}
                className="p-1.5 hover:bg-red-500/20 rounded-lg transition-all duration-300 hover:scale-110 text-sm group"
                title="Reset Progress"
              >
                <span className="group-hover:rotate-180 transition-transform duration-500 inline-block">↺</span>
              </button>
              <button
                onClick={toggleMinimize}
                className="p-1 hover:bg-orange-500/20 rounded-lg transition-all duration-300 hover:scale-110"
                title="Minimize"
              >
                <MinimizeIcon sx={{ fontSize: 18, color: '#FF6B35' }} />
              </button>
            </div>
          </div>

          {/* Circular Progress */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              <CircularProgress
                variant="determinate"
                value={progress}
                size={80}
                thickness={4}
                sx={{
                  color: '#FF6B35',
                  '& .MuiCircularProgress-circle': {
                    strokeLinecap: 'round',
                    filter: 'drop-shadow(0 0 6px rgba(255, 107, 53, 0.6))',
                  },
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold bg-gradient-to-r from-orange-500 to-purple-500 bg-clip-text text-transparent">
                  {Math.round(progress)}%
                </span>
              </div>
            </div>
          </div>

          {/* Progress bar - Enhanced with more transparency */}
          <div className="w-full bg-white/5 backdrop-blur-sm rounded-full h-2 mb-4 overflow-hidden border border-orange-500/15">
            <div
              className="bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 h-2 rounded-full transition-all duration-700 ease-out relative"
              style={{
                width: `${progress}%`,
                boxShadow: '0 0 12px rgba(255, 107, 53, 0.5)',
              }}
            >
              {/* Animated shimmer on progress bar */}
              <div className={`absolute inset-0 ${styles.progressBarShimmer}`} />
            </div>
          </div>

          {/* Current step - More transparent */}
          {currentStep >= 0 && (
            <div className="mb-4 p-4 bg-gradient-to-r from-orange-500/8 to-blue-500/8 backdrop-blur-md rounded-lg border border-orange-500/25 animate-pulse-slow shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              {(() => {
                const IconComponent = learningSteps[currentStep].icon as any;
                return (
                  <IconComponent
                    sx={{
                      fontSize: 32,
                      color: learningSteps[currentStep].color
                    }}
                  />
                );
              })()}
              <div className="flex-1">
                <div className="text-xs text-muted-foreground font-medium">Current Step</div>
                <div className="font-bold text-sm">{learningSteps[currentStep].title}</div>
              </div>
            </div>
              {!completedSteps.includes(learningSteps[currentStep].id) && (
                <button
                  onClick={() => markComplete(learningSteps[currentStep].id)}
                  className="mt-2 w-full text-sm font-bold bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg hover:scale-105 transition-transform duration-300 shadow-lg flex items-center justify-center gap-2 backdrop-blur-sm"
                  style={{
                    boxShadow: '0 4px 15px rgba(255, 107, 53, 0.4)',
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 18 }} />
                  Mark as Complete
                </button>
              )}
              {completedSteps.includes(learningSteps[currentStep].id) && (
                <div className="mt-2 w-full text-sm font-bold bg-green-500/20 backdrop-blur-sm text-green-600 dark:text-green-400 px-4 py-2 rounded-lg flex items-center justify-center gap-2 border border-green-500/30">
                  <CheckCircleIcon sx={{ fontSize: 18 }} />
                  Completed!
                </div>
              )}
            </div>
          )}

          {/* Next step - More transparent */}
          {currentStep < learningSteps.length - 1 && (
            <div className="text-xs mb-4">
              <div className="mb-2 text-muted-foreground font-medium">Next up:</div>
              <a
                href={learningSteps[currentStep + 1].path}
                className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-orange-500/8 to-blue-500/8 hover:from-orange-500/15 hover:to-blue-500/15 backdrop-blur-md transition-all duration-300 hover:scale-105 border border-orange-500/25 hover:border-orange-500/40 group shadow-md"
            >
              {(() => {
                const IconComponent = learningSteps[currentStep + 1].icon as any;
                return (
                  <IconComponent
                    sx={{
                      fontSize: 28,
                      color: learningSteps[currentStep + 1].color
                    }}
                  />
                );
              })()}
                <div className="flex-1">
                  <span className="font-bold text-sm block group-hover:text-orange-500 transition-colors">
                    {learningSteps[currentStep + 1].title}
                  </span>
                  <span className="text-xs text-muted-foreground">Click to continue →</span>
                </div>
              </a>
            </div>
          )}

          {/* Completion message - More transparent */}
          {completedSteps.length === learningSteps.length && (
            <div className="text-center p-4 bg-gradient-to-r from-green-500/12 to-blue-500/12 backdrop-blur-md rounded-lg border-2 border-green-500/30 animate-bounce-slow shadow-xl">
              <div className="mb-2 flex justify-center">
                <CheckCircleIcon sx={{ fontSize: 48, color: '#06D6A0', filter: 'drop-shadow(0 0 8px rgba(6, 214, 160, 0.6))' }} />
              </div>
              <div className="font-bold text-base text-green-600 dark:text-green-400 mb-1">
                Congratulations! 🎉
              </div>
              <div className="text-xs text-muted-foreground">
                You've completed all steps!
              </div>
            </div>
          )}
          </div>

          {/* Resize Handles */}
          <div
            className="absolute left-0 top-0 bottom-0 w-1 cursor-ew-resize hover:bg-orange-500/50 transition-colors group"
            onMouseDown={(e) => handleResize(e, 'width')}
            title="Drag to resize width"
          >
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-orange-500/30 group-hover:bg-orange-500 transition-colors rounded-r" />
          </div>
          <div
            className="absolute bottom-0 left-0 right-0 h-1 cursor-ns-resize hover:bg-orange-500/50 transition-colors group"
            onMouseDown={(e) => handleResize(e, 'height')}
            title="Drag to resize height"
          >
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1 w-12 bg-orange-500/30 group-hover:bg-orange-500 transition-colors rounded-t" />
          </div>
          <div
            className="absolute bottom-0 left-0 w-3 h-3 cursor-nesw-resize hover:bg-orange-500/50 transition-colors"
            onMouseDown={(e) => handleResize(e, 'both')}
            title="Drag to resize both"
          >
            <div className="w-full h-full bg-orange-500/30 hover:bg-orange-500 transition-colors rounded-tl" />
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.95;
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

