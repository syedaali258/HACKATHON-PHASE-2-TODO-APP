// Loading spinner component

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  message?: string
}

export default function LoadingSpinner({ size = "md", message }: LoadingSpinnerProps) {
  const sizeStyles = {
    sm: "h-5 w-5",
    md: "h-10 w-10",
    lg: "h-16 w-16",
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative">
        <div className={`${sizeStyles[size]} rounded-full border-4 border-gray-200`}></div>
        <svg
          className={`animate-spin ${sizeStyles[size]} absolute top-0 left-0`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="url(#gradient)"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="url(#gradient)"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="50%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {message && (
        <p className="mt-4 text-base font-medium text-gray-700">{message}</p>
      )}
    </div>
  )
}
