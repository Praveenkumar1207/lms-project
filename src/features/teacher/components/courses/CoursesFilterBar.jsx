import React from 'react';
import {Input, Select, Radio} from 'antd';
import {SearchOutlined, FilterOutlined} from '@ant-design/icons';

function CoursesFilterBar({
  search,
  setSearch,
  categoryId,
  handleCategoryChange,
  categories,
  status,
  handleStatusChange,
}) {
  const filtersBarClass = 'bg-surface border border-border p-4 rounded-lg ' +
    'flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between';

  return (
    <div className={filtersBarClass}>
      <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
        <Input
          placeholder="Search courses..."
          prefix={<SearchOutlined className="text-text3" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-md flex-1 bg-surface2 h-10"
          allowClear
        />
        <Select
          placeholder="Filter by category"
          className="rounded-md w-full sm:w-48 h-10 select-category-height"
          onChange={handleCategoryChange}
          value={categoryId}
          allowClear
          options={categories.map((c) => ({
            value: c._id,
            label: c.name,
          }))}
        />
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-text3 flex items-center gap-1 font-medium whitespace-nowrap">
          <FilterOutlined /> Status:
        </span>
        <Radio.Group
          value={status}
          onChange={handleStatusChange}
          optionType="button"
          buttonStyle="solid"
          className="radio-group-theme"
        >
          <Radio.Button value="all" className="rounded-l-md font-mono text-xs">
            ALL
          </Radio.Button>
          <Radio.Button value="draft" className="font-mono text-xs">
            DRAFT
          </Radio.Button>
          <Radio.Button value="published" className="font-mono text-xs">
            PUBLISHED
          </Radio.Button>
          <Radio.Button value="archived" className="rounded-r-md font-mono text-xs">
            ARCHIVED
          </Radio.Button>
        </Radio.Group>
      </div>
    </div>
  );
}

export default CoursesFilterBar;
