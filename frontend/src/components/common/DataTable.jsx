import {Table} from 'antd';

// DataTable — Ant Design Table wrapper with built-in pagination,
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
