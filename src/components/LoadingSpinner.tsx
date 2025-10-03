"use client"

import React from 'react'
import CircularProgress from '@mui/material/CircularProgress'
import Box from '@mui/material/Box'

interface LoadingSpinnerProps {
  size?: number
  message?: string
  fullScreen?: boolean
}

export default function LoadingSpinner({ 
  size = 60, 
  message = 'Loading...', 
  fullScreen = false 
}: LoadingSpinnerProps) {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      <CircularProgress
        size={size}
        thickness={4}
        sx={{
          color: '#FF6B35',
          '& .MuiCircularProgress-circle': {
            strokeLinecap: 'round',
          },
        }}
      />
      {message && (
        <p className="text-gray-400 text-lg font-medium animate-pulse">
          {message}
        </p>
      )}
    </Box>
  )

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        {content}
      </div>
    )
  }

  return content
}

