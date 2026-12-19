export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  const sizes = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-16 h-16' }
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative">
        <div
          className={`${sizes[size]} rounded-full border-2 border-white/10 border-t-violet-500 animate-spin`}
        />
        <div
          className={`absolute inset-0 ${sizes[size]} rounded-full border-2 border-transparent border-r-blue-500 animate-spin`}
          style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}
        />
      </div>
      {text && <p className="text-white/50 text-sm animate-pulse">{text}</p>}
    </div>
  )
}
