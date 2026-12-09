export default function StatCard({ title, value, sub, icon: Icon, iconColor = 'text-primary', iconBg = 'bg-blue-50' }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`${iconBg} p-3 rounded-xl`}>
        <Icon size={22} className={iconColor} />
      </div>
      <div>
        <p className="text-xs font-medium text-muted uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-semibold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
