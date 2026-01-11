import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'green' | 'cyan' | 'amber' | 'purple';
}

const colorClasses = {
  green: 'from-accent-green/20 to-transparent text-accent-green',
  cyan: 'from-accent-cyan/20 to-transparent text-accent-cyan',
  amber: 'from-accent-amber/20 to-transparent text-accent-amber',
  purple: 'from-accent-purple/20 to-transparent text-accent-purple',
};

export default function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  color = 'green',
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 relative overflow-hidden group"
    >
      {/* Background gradient */}
      <div
        className={clsx(
          'absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300',
          colorClasses[color].split(' ')[0],
          colorClasses[color].split(' ')[1]
        )}
      />

      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <span className="text-text-secondary text-sm">{label}</span>
          <Icon className={clsx('w-5 h-5', colorClasses[color].split(' ').pop())} />
        </div>
        
        <div className="text-3xl font-bold mb-1">{value}</div>
        
        {subtext && (
          <div className="text-sm text-text-muted">{subtext}</div>
        )}
      </div>
    </motion.div>
  );
}
