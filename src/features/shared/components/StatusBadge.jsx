import {Tag} from 'antd';

/**
 * Status → Ant Design Tag color mapping.
 * Covers all status values used across the platform.
 */
const STATUS_COLORS = {
  // Tenant / User statuses
  active: 'green',
  suspended: 'red',
  inactive: 'default',
  // Course statuses
  published: 'green',
  draft: 'orange',
  archived: 'default',
  // Enrolment statuses
  enrolled: 'blue',
  completed: 'green',
  dropped: 'red',
  // Quiz statuses
  passed: 'green',
  failed: 'red',
  // Generic
  pending: 'orange',
  approved: 'green',
  rejected: 'red',
};

/**
 * StatusBadge — colored Ant Design Tag for status values.
 *
 * @param {string} status   - Status string (e.g. 'active', 'published')
 * @param {string} [label]  - Override display label (defaults to capitalised status)
 */
function StatusBadge({status, label}) {
  const displayLabel = label ?? (status ? status.charAt(0).toUpperCase() + status.slice(1) : '—');
  const color = STATUS_COLORS[status?.toLowerCase()] ?? 'default';

  return (
    <Tag color={color} className='m-0 font-mono'>
      {displayLabel}
    </Tag>
  );
}

export default StatusBadge;
