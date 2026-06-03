import {Modal, Typography} from 'antd';
import {ExclamationCircleOutlined} from '@ant-design/icons';

/**
 * ConfirmModal — reusable confirmation dialog for destructive actions.
 *
 * @param {boolean}  open              - Visibility state
 * @param {Function} onConfirm         - Called when user confirms
 * @param {Function} onCancel          - Called when user cancels
 * @param {string}   [title]           - Modal heading
 * @param {string}   [description]     - Body text explaining the action
 * @param {string}   [confirmLabel]    - Confirm button text (default 'Confirm')
 * @param {boolean}  [danger]          - Use danger (red) style for confirm button
 * @param {boolean}  [loading]         - Show loading spinner on confirm button
 */
function ConfirmModal({
  open,
  onConfirm,
  onCancel,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  danger = true,
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onOk={onConfirm}
      onCancel={onCancel}
      okText={confirmLabel}
      okButtonProps={{danger, loading}}
      cancelButtonProps={{disabled: loading}}
      closable={!loading}
      maskClosable={!loading}
      centered
    >
      <div className='flex items-start gap-3 py-2'>
        <ExclamationCircleOutlined className='mt-0.5 text-xl text-amber-400' />
        <div>
          <Typography.Text className='block font-semibold text-text1'>
            {title}
          </Typography.Text>
          <Typography.Text className='mt-1 block text-sm text-text3'>
            {description}
          </Typography.Text>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
