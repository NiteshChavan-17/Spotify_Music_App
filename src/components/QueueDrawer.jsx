import React from 'react';
import { SONGS_DATA } from '../data/songsData';
import { useAudio } from '../context/AudioContext';

export const QueueDrawer = () => {
  const { queue, currentTrack, isQueueOpen, setIsQueueOpen, togglePlay } = useAudio();

  if (!isQueueOpen) return null;

  return (
    <div className="queue-drawer">
      <div className="queue-header">
        <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Up Next in Queue</h3>
        <button
          className="icon-pill-btn"
          onClick={() => setIsQueueOpen(false)}
          title="Close Queue"
        >
          ✕
        </button>
      </div>

      <div className="queue-list">
        {queue.map(id => {
          const track = SONGS_DATA.find(t => t.id === id);
          if (!track) return null;
          const isCurrent = track.id === currentTrack?.id;

          return (
            <div
              key={track.id}
              className={`playlist-item ${isCurrent ? 'active' : ''}`}
              onClick={() => togglePlay(track.id)}
            >
              <img src={track.cover} alt={track.title} />
              <div className="playlist-info">
                <span className="playlist-name">{track.title}</span>
                <span className="playlist-meta">{track.artist}</span>
              </div>
              {isCurrent && (
                <div className="eq-bars" style={{ marginLeft: 'auto' }}>
                  <div className="eq-bar"></div>
                  <div className="eq-bar"></div>
                  <div className="eq-bar"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
