import React, {useState} from 'react';
import {Button, Input} from 'antd';
import {PlusOutlined, DeleteOutlined, LinkOutlined} from '@ant-design/icons';

function LessonResourcesPanel({resources, onAdd, onRemove}) {
  const [url, setUrl] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');

  const handleAdd = () => {
    if (!url.trim()) {
      setError('URL is required.');
      return;
    }
    try {
      new URL(url.trim());
    } catch {
      setError('Please enter a valid URL (https://...).');
      return;
    }
    setError('');
    onAdd({url: url.trim(), label: label.trim() || url.trim()});
    setUrl('');
    setLabel('');
  };

  return (
    <div className="flex flex-col gap-4 border border-border rounded-lg bg-surface p-5">
      <h3 className="text-sm font-semibold text-text1 flex items-center gap-2 m-0">
        <LinkOutlined className="text-emerald-400" />
        Resources & Downloads
      </h3>

      {resources.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {resources.map((r, i) => (
            <li key={i} className={
              'flex items-center justify-between gap-2 px-3 py-2 ' +
              'rounded-md bg-surface2 border border-border/60'
            }>
              <div className="flex items-center gap-2 min-w-0">
                <LinkOutlined className="text-text3 flex-shrink-0 text-xs" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-text2 m-0 truncate">{r.label}</p>
                  <p className="text-[10px] text-text3 m-0 truncate">{r.url}</p>
                </div>
              </div>
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                size="small"
                onClick={() => onRemove(i)}
                className="flex-shrink-0"
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-text3 italic m-0">No resources added yet.</p>
      )}

      <div className="border-t border-border/50 pt-4 flex flex-col gap-2">
        <p className="text-[10px] uppercase font-semibold tracking-widest text-text3 m-0">
          Add Resource
        </p>
        <Input
          placeholder="Label (e.g. Course Slides)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          size="small"
          className="rounded-md"
        />
        <Input
          placeholder="URL (https://...)"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setError('');
          }}
          size="small"
          className="rounded-md"
        />
        {error && <p className="text-[10px] text-danger m-0">{error}</p>}
        <Button
          icon={<PlusOutlined />}
          size="small"
          onClick={handleAdd}
          className="w-full rounded-md border-border text-text2 hover:border-primary hover:text-primary"
        >
          Add Resource
        </Button>
      </div>
    </div>
  );
}

export default LessonResourcesPanel;
