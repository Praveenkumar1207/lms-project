import {Table} from 'antd';

/**
 * DataTable — Ant Design Table wrapper with built-in pagination,
 * loading skeleton, and empty state.
 *
 * @param {Array}    columns          - Ant Design column definitions
 * @param {Array}    dataSource       - Table rows
 * @param {boolean}  [loading]        - Show loading skeleton
 * @param {number}   [total]          - Total record count (for server-side pagination)
 * @param {number}   [page]           - Current page (controlled)
 * @param {number}   [pageSize]       - Rows per page (default 20)
 * @param {Function} [onPageChange]   - Callback (page, pageSize) => void
 * @param {string}   [rowKey]         - Unique row key field (default '_id')
 * @param {string}   [emptyText]      - Custom empty state message
 * @param {Function} [onRow]          - onRow handler for row click etc.
 */
function DataTable({
  columns,
  dataSource,
  loading = false,
  total,
  page = 1,
  pageSize = 20,
  onPageChange,
  rowKey = '_id',
  emptyText = 'No records found.',
  onRow,
}) {
  return (
    <Table
      columns={columns}
      dataSource={dataSource}
      loading={loading}
      rowKey={rowKey}
      onRow={onRow}
      locale={{emptyText}}
      scroll={{x: 'max-content'}}
      pagination={
        total !== undefined ?
          {
            current: page,
            pageSize,
            total,
            showSizeChanger: false,
            showTotal: (t) => `${t} total records`,
            onChange: onPageChange,
          } :
          false
      }
      className='[&_.ant-table]:!bg-surface [&_.ant-table-thead_th]:!bg-surface2'
    />
  );
}

export default DataTable;
