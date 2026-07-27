import React, {useRef} from 'react';
import {Button} from 'antd';
import {UploadOutlined, PlayCircleOutlined} from '@ant-design/icons';

function LessonVideoPanel({lesson, videoFile, onFileChange}) {
  const fileInputRef = useRef(null);
  const hasExistingVideo = !!(lesson?.videoUrl);
  const previewSrc = videoFile ? URL.createObjectURL(videoFile) : lesson?.videoUrl;

  return (
    <div className="flex flex-col gap-4 border border-border rounded-lg bg-surface p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text1 flex items-center gap-2">
          <PlayCircleOutlined className="text-cyan-400" />
          Video Lecture
        </h3>
        <Button
          icon={<UploadOutlined />}
          size="small"
          onClick={() => fileInputRef.current?.click()}
          className="border-border text-text2 hover:border-primary hover:text-primary"
        >
          {hasExistingVideo ? 'Replace Video' : 'Upload Video'}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) onFileChange(e.target.files[0]);
          }}
        />
      </div>

      {videoFile && (
        <div className="rounded-md bg-cyan-950/20 border border-cyan-800/30 px-3 py-2 text-xs text-cyan-300">
          <span className="font-semibold">New file staged: </span>{videoFile.name}
          {' '}({(videoFile.size / 1024 / 1024).toFixed(1)} MB)
          — will upload on Save.
        </div>
      )}

      {previewSrc ? (
        <div className="lesson-video-preview">
          <video key={previewSrc} src={previewSrc} controls className="w-full h-full" />
        </div>
      ) : (
        <div className={
          'lesson-video-preview flex-col gap-3 text-center cursor-pointer ' +
          'hover:border-border2 transition-colors'
        } onClick={() => fileInputRef.current?.click()}>
          <PlayCircleOutlined className="text-4xl text-text3" />
          <p className="text-sm text-text3 m-0">No video uploaded yet.</p>
          <p className="text-xs text-text3 m-0">Click to upload a video file</p>
        </div>
      )}
    </div>
  );
}

export default LessonVideoPanel;
