import React, {useRef, useEffect} from 'react';
import {Card, List, Typography} from 'antd';
import {LinkOutlined} from '@ant-design/icons';
import {watchProgress, markComplete} from '../../../services/progressService';

function VideoPlayer({lesson, enrolmentId, initialWatchedSeconds = 0, onComplete}) {
  const videoRef = useRef(null);
  const lastSentTime = useRef(0);

  // Reset lastSentTime when lesson changes
  useEffect(() => {
    lastSentTime.current = initialWatchedSeconds;
  }, [lesson, initialWatchedSeconds]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (video && initialWatchedSeconds > 0) {
      video.currentTime = initialWatchedSeconds;
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const currentTime = video.currentTime;
    // Log progress every 10 seconds of playback
    if (Math.abs(currentTime - lastSentTime.current) >= 10) {
      lastSentTime.current = currentTime;
      watchProgress(lesson._id, enrolmentId, Math.floor(currentTime)).catch(() => {
        // Silent error
      });
    }
  };

  const handlePause = () => {
    const video = videoRef.current;
    if (!video) return;

    const currentTime = video.currentTime;
    lastSentTime.current = currentTime;
    watchProgress(lesson._id, enrolmentId, Math.floor(currentTime)).catch(() => {
      // Silent error
    });
  };

  const handleEnded = () => {
    markComplete(lesson._id, enrolmentId)
        .then(() => {
          if (onComplete) onComplete(lesson._id);
        })
        .catch(() => {
        // Silent error
        });
  };

  return (
    <div className="flex flex-col gap-6">
      <div
        className={
          'relative w-full aspect-video bg-black rounded-xl ' +
          'overflow-hidden shadow-lg border border-border/30'
        }
      >
        {lesson.videoUrl ? (
          <video
            ref={videoRef}
            src={lesson.videoUrl}
            controls
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            onPause={handlePause}
            onEnded={handleEnded}
            className="w-full h-full object-contain"
          />
        ) : (
          <div
            className={
              'absolute inset-0 flex flex-col items-center ' +
              'justify-center text-text3 gap-2 bg-surface2/50'
            }
          >
            <span className="text-4xl">🎬</span>
            <span className="text-sm font-semibold">
              No video URL provided for this lesson.
            </span>
          </div>
        )}
      </div>

      {(lesson.textContent || (lesson.resources && lesson.resources.length > 0)) && (
        <Card className="border-border bg-surface shadow-sm text-left">
          {lesson.textContent && (
            <div className="prose prose-invert max-w-none text-text2 leading-relaxed mb-6">
              <h3 className="text-base font-bold text-text1 mb-3">About this Lesson</h3>
              <div className="whitespace-pre-wrap text-sm md:text-base">
                {lesson.textContent}
              </div>
            </div>
          )}
          {lesson.resources && lesson.resources.length > 0 && (
            <div className={lesson.textContent ? 'border-t border-border/50 pt-6' : ''}>
              <h4 className="text-sm font-bold text-text1 mb-3">Lesson Resources</h4>
              <List
                size="small"
                bordered
                dataSource={lesson.resources}
                className="bg-surface2/30 border-border/50 rounded-lg overflow-hidden"
                renderItem={(item) => (
                  <List.Item
                    className={
                      'border-border/30 hover:bg-surface2/50 ' +
                      'transition-colors px-4 py-3 flex justify-between items-center'
                    }
                  >
                    <span className="text-sm font-semibold text-text1 truncate flex-1 mr-4">
                      {item.label || 'Resource Attachment'}
                    </span>
                    <Typography.Link
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        'flex items-center gap-1.5 text-xs text-primary ' +
                        'font-semibold hover:text-primary-hover'
                      }
                    >
                      <LinkOutlined /> Open Resource
                    </Typography.Link>
                  </List.Item>
                )}
              />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

export default VideoPlayer;
