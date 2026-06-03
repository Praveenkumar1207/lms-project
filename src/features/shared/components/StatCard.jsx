import {Card, Typography} from 'antd';
import {ArrowDownOutlined, ArrowUpOutlined} from '@ant-design/icons';

/**
 * StatCard — reusable dashboard stat card.
 *
 * @param {React.ReactNode} icon        - Ant Design icon element
 * @param {string|number}   value       - Main metric value
 * @param {string}          label       - Label below the value
 * @param {string}          [color]     - Tailwind text color class (e.g. 'text-primary')
 * @param {number}          [trend]     - Optional percentage change (positive = up, negative = down)
 * @param {boolean}         [loading]   - Show skeleton while loading
 */
function StatCard({icon, value, label, color = 'text-primary', trend, loading = false}) {
  return (
    <Card
      loading={loading}
      className='border-border bg-surface shadow-sm'
    >
      <div className='flex items-center justify-between'>
        <div className='flex flex-col gap-1'>
          <Typography.Text className='text-xs uppercase tracking-wider text-text3'>
            {label}
          </Typography.Text>
          <Typography.Text className={`text-3xl font-bold ${color}`}>
            {value ?? '—'}
          </Typography.Text>

          {trend !== undefined && trend !== null && (
            <span
              className={[
                'flex items-center gap-0.5 text-xs font-medium',
                trend >= 0 ? 'text-green-500' : 'text-red-400',
              ].join(' ')}
            >
              {trend >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              {Math.abs(trend)}%
            </span>
          )}
        </div>

        <div
          className={[
            'flex h-12 w-12 shrink-0 items-center justify-center',
            'rounded-xl bg-surface2 text-2xl',
            color,
          ].join(' ')}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}

export default StatCard;
