import {Typography} from 'antd';

/**
 * PageHeader — standard page title + subtitle + optional action slot.
 *
 * @param {string}          title       - Page heading (h1)
 * @param {string}          [subtitle]  - Subtext below the heading
 * @param {React.ReactNode} [action]    - Button(s) rendered on the right
 */
function PageHeader({title, subtitle, action}) {
  return (
    <div className='mb-6 flex items-start justify-between gap-4'>
      <div>
        <Typography.Title level={2} className='!mb-0 !text-text1'>
          {title}
        </Typography.Title>
        {subtitle && (
          <Typography.Text className='mt-1 block text-sm text-text3'>
            {subtitle}
          </Typography.Text>
        )}
      </div>

      {action && (
        <div className='shrink-0'>{action}</div>
      )}
    </div>
  );
}

export default PageHeader;
