const COLORS = [
  'bg-violet-600', 'bg-blue-600', 'bg-green-600',
  'bg-amber-600', 'bg-red-600', 'bg-pink-600', 'bg-teal-600'
]

function colorFor(name = '') {
  let hash = 0
  for (let c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash)
  return COLORS[Math.abs(hash) % COLORS.length]
}

export default function Avatar({ name = '', size = 'sm', online = false }) {
  const s = size === 'lg' ? 'w-10 h-10 text-sm' : size === 'md' ? 'w-8 h-8 text-xs' : 'w-7 h-7 text-xs'
  const dot = size === 'lg' ? 'w-3 h-3 border-2' : 'w-2.5 h-2.5 border-2'
  return (
    <div className="relative flex-shrink-0">
      <div className={`${s} ${colorFor(name)} rounded-xl flex items-center justify-center font-semibold text-white`}>
        {name.charAt(0).toUpperCase()}
      </div>
      {online !== null && (
        <div className={`absolute -bottom-0.5 -right-0.5 ${dot} rounded-full border-gray-800 ${online ? 'bg-green-500' : 'bg-gray-600'}`} />
      )}
    </div>
  )
}
