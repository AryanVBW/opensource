"use client"

import React from 'react'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import RefreshIcon from '@mui/icons-material/Refresh'
import HomeIcon from '@mui/icons-material/Home'
import Link from 'next/link'

interface ErrorMessageProps {
  title?: string
  message?: string
  error?: Error | string
  onRetry?: () => void
  showHomeButton?: boolean
  fullScreen?: boolean
}

export default function ErrorMessage({
  title = 'Something went wrong',
  message = 'We encountered an error while loading this content.',
  error,
  onRetry,
  showHomeButton = true,
  fullScreen = false
}: ErrorMessageProps) {
  const content = (
    <div className="max-w-2xl w-full bg-gray-800/50 backdrop-blur-sm border border-red-500/30 rounded-2xl p-8 shadow-2xl">
      {/* Error Icon */}
      <div className="flex justify-center mb-6">
        <div className="p-4 bg-red-500/20 rounded-full">
          <ErrorOutlineIcon sx={{ fontSize: 48, color: '#EF4444' }} />
        </div>
      </div>

      {/* Error Title */}
      <h2 className="text-2xl font-bold text-center mb-4 bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
        {title}
      </h2>

      {/* Error Message */}
      <p className="text-gray-300 text-center mb-6">
        {message}
      </p>

      {/* Error Details (Development Only) */}
      {process.env.NODE_ENV === 'development' && error && (
        <div className="mb-6 p-4 bg-black/50 rounded-lg border border-red-500/20">
          <p className="text-red-400 font-mono text-sm break-all">
            <strong>Error:</strong> {error.toString()}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-lg hover:scale-105 transition-transform duration-300 shadow-lg"
          >
            <RefreshIcon /> Try Again
          </button>
        )}

        {showHomeButton && (
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-colors duration-300"
          >
            <HomeIcon /> Go Home
          </Link>
        )}
      </div>
    </div>
  )

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center p-4">
        {content}
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center p-4">
      {content}
    </div>
  )
}

