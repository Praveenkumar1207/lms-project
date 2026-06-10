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
      <style>{`
        .custom-search-container {
          background-color: #1a1a1f;
          border: 1px solid #27272a;
          border-radius: 0.75rem;
          padding: 0.25rem;
        }
        .custom-search-input.ant-input-affix-wrapper {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        .custom-search-input input {
          background-color: transparent !important;
          color: white !important;
        }
        .custom-dark-select .ant-select-selector {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          color: white !important;
        }
        .custom-dark-select .ant-select-selection-placeholder {
          color: #a1a1aa !important;
        }
        .custom-dark-select .ant-select-arrow,
        .custom-dark-select .ant-select-clear {
          color: #a1a1aa !important;
        }
      `}</style>
      <div className="custom-search-container flex flex-col md:flex-row items-center gap-1 flex-1 max-w-2xl">
        <Input
          placeholder="Search courses..."
          size="large"
          prefix={<SearchOutlined className="text-text3 mr-1" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 custom-search-input text-text1 h-10"
          allowClear
        />
        <div className="hidden md:block w-px h-6 bg-white/10 mx-1"></div>
        <Select
          size="large"
          placeholder="Filter by category"
          className="w-full md:w-48 custom-dark-select"
          onChange={handleCategoryChange}
          value={categoryId || undefined}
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
