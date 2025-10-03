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
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import RemoveIcon from '@mui/icons-material/Remove';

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
  const [currentStep, setCurrentStep] = useState(0);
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

    // Load minimized state from localStorage
    const savedMinimized = localStorage.getItem('progress-tracker-minimized');
    if (savedMinimized) {
      setIsMinimized(JSON.parse(savedMinimized));
    }

    // Find current step
    const stepIndex = learningSteps.findIndex((step) => pathname.includes(step.path));
    if (stepIndex !== -1) {
      setCurrentStep(stepIndex);
    }
  }, [pathname]);

  const markComplete = (stepId: string) => {
    const newCompleted = [...completedSteps, stepId];
    setCompletedSteps(newCompleted);
    localStorage.setItem('hacktoberfest-progress', JSON.stringify(newCompleted));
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

  const toggleMinimize = () => {
    const newMinimized = !isMinimized;
    setIsMinimized(newMinimized);
    localStorage.setItem('progress-tracker-minimized', JSON.stringify(newMinimized));
  };

  const progress = (completedSteps.length / learningSteps.length) * 100;

  return (
    <div 
      className="fixed bottom-4 right-4 z-50 transition-all duration-300"
      style={{ 
        width: isMinimized ? '200px' : `${size.width}px`,
        height: isMinimized ? 'auto' : (size.height === 'auto' ? 'auto' : `${size.height}px`),
      }}
    >
      <div className={`bg-card border-2 border-orange-500/20 rounded-lg shadow-2xl backdrop-blur-sm h-full overflow-y-auto relative transition-all duration-300 ${isResizing ? 'select-none' : ''} ${isMinimized ? 'p-3' : 'p-5'}`}>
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
              onClick={toggleMinimize}
              className="ml-2 p-1 rounded hover:bg-orange-500/20 transition-colors"
              title={isMinimized ? 'Expand' : 'Minimize'}
            >
              {isMinimized ? (
                <OpenInFullIcon sx={{ fontSize: 18, color: '#FF6B35' }} />
              ) : (
                <RemoveIcon sx={{ fontSize: 18, color: '#FF6B35' }} />
              )}
            </button>
          </div>
        </div>

        {!isMinimized && (
          <>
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
                },
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold text-orange-500">
                {Math.round(progress)}%
              </span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-muted rounded-full h-2 mb-4 overflow-hidden">
          <div
            className="bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 h-2 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Current step */}
        {currentStep >= 0 && (
          <div className="mb-4 p-4 bg-gradient-to-r from-orange-500/10 to-blue-500/10 rounded-lg border border-orange-500/30 animate-pulse-slow">
            <div className="flex items-center gap-3 mb-2">
              {(() => {
                const IconComponent = learningSteps[currentStep].icon;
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
                className="mt-2 w-full text-sm font-bold bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg hover:scale-105 transition-transform duration-300 shadow-lg flex items-center justify-center gap-2"
              >
                <CheckCircleIcon sx={{ fontSize: 18 }} />
                Mark as Complete
              </button>
            )}
            {completedSteps.includes(learningSteps[currentStep].id) && (
              <div className="mt-2 w-full text-sm font-bold bg-green-500/20 text-green-600 dark:text-green-400 px-4 py-2 rounded-lg flex items-center justify-center gap-2">
                <CheckCircleIcon sx={{ fontSize: 18 }} />
                Completed!
              </div>
            )}
          </div>
        )}

        {/* Next step */}
        {currentStep < learningSteps.length - 1 && (
          <div className="text-xs">
            <div className="mb-2 text-muted-foreground font-medium">Next up:</div>
            <a
              href={learningSteps[currentStep + 1].path}
              className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-orange-500/10 to-blue-500/10 hover:from-orange-500/20 hover:to-blue-500/20 transition-all duration-300 hover:scale-105 border border-orange-500/30 hover:border-orange-500/50 group"
            >
              {(() => {
                const IconComponent = learningSteps[currentStep + 1].icon;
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

        {/* Completion message */}
        {completedSteps.length === learningSteps.length && (
          <div className="text-center p-4 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-lg border-2 border-green-500/30 animate-bounce-slow">
            <div className="mb-2 flex justify-center">
              <CheckCircleIcon sx={{ fontSize: 48, color: '#06D6A0' }} />
            </div>
            <div className="font-bold text-base text-green-600 dark:text-green-400 mb-1">
              Congratulations! 🎉
            </div>
            <div className="text-xs text-muted-foreground">
              You've completed all steps!
            </div>
          </div>
        )}

        {/* Resize Handles - Edges */}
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
        
        {/* Resize Handles - All Four Corners */}
        {/* Top-left corner */}
        <div
          className="absolute top-0 left-0 w-4 h-4 cursor-nwse-resize hover:bg-orange-500/70 transition-colors group z-10"
          onMouseDown={(e) => handleResize(e, 'both')}
          title="Drag to resize from top-left"
        >
          <div className="w-full h-full bg-orange-500/40 group-hover:bg-orange-500 transition-colors rounded-tl-lg rounded-br" />
        </div>
        
        {/* Top-right corner */}
        <div
          className="absolute top-0 right-0 w-4 h-4 cursor-nesw-resize hover:bg-orange-500/70 transition-colors group z-10"
          onMouseDown={(e) => handleResize(e, 'both')}
          title="Drag to resize from top-right"
        >
          <div className="w-full h-full bg-orange-500/40 group-hover:bg-orange-500 transition-colors rounded-tr-lg rounded-bl" />
        </div>
        
        {/* Bottom-left corner */}
        <div
          className="absolute bottom-0 left-0 w-4 h-4 cursor-nesw-resize hover:bg-orange-500/70 transition-colors group z-10"
          onMouseDown={(e) => handleResize(e, 'both')}
          title="Drag to resize from bottom-left"
        >
          <div className="w-full h-full bg-orange-500/40 group-hover:bg-orange-500 transition-colors rounded-bl-lg rounded-tr" />
        </div>
        
        {/* Bottom-right corner */}
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize hover:bg-orange-500/70 transition-colors group z-10"
          onMouseDown={(e) => handleResize(e, 'both')}
          title="Drag to resize from bottom-right"
        >
          <div className="w-full h-full bg-orange-500/40 group-hover:bg-orange-500 transition-colors rounded-br-lg rounded-tl" />
        </div>
        </>
        )}
      </div>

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

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

