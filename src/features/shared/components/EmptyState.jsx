import {Button, Typography} from 'antd';
import {InboxOutlined} from '@ant-design/icons';

/**
 * EmptyState — placeholder shown when a list/table has no data.
 *
 * @param {string}          [title]       - Heading text
 * @param {string}          [description] - Supporting text
 * @param {React.ReactNode} [icon]        - Custom icon (defaults to InboxOutlined)
 * @param {string}          [actionLabel] - CTA button label
 * @param {Function}        [onAction]    - CTA button handler
 */
function EmptyState({
  title = 'Nothing here yet',
  description = 'Get started by adding your first item.',
  icon,
  actionLabel,
  onAction,
}) {
  return (
    <div className='flex flex-col items-center justify-center gap-3 py-16 text-center'>
      <span className='text-5xl text-text3'>
        {icon ?? <InboxOutlined />}
      </span>
      <Typography.Title level={4} className='!mb-0 !text-text2'>
        {title}
      </Typography.Title>
      <Typography.Text className='max-w-xs text-sm text-text3'>
        {description}
      </Typography.Text>
      {actionLabel && onAction && (
        <Button type='primary' onClick={onAction} className='mt-2'>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
