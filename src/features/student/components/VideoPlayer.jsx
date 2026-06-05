import React, {useRef, useEffect} from 'react';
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
  );
}

export default VideoPlayer;
