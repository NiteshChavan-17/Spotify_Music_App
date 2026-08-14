import React, { useRef, useEffect } from 'react';
import { useAudio } from '../context/AudioContext';

export const VisualizerOverlay = () => {
  const {
    isVisualizerOpen,
    setIsVisualizerOpen,
    visualizerStyle,
    setVisualizerStyle,
    getFrequencyData,
    currentTrack
  } = useAudio();

  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    if (!isVisualizerOpen) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const handleResize = () => {
      canvas.width = canvas.parentElement.clientWidth * window.devicePixelRatio;
      canvas.height = canvas.parentElement.clientHeight * window.devicePixelRatio;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const render = () => {
      animFrameRef.current = requestAnimationFrame(render);
      const freqData = getFrequencyData();
      const width = canvas.width;
      const height = canvas.height;
      const activeColor = currentTrack?.accentColor || '#1ed760';

      ctx.clearRect(0, 0, width, height);

      if (visualizerStyle === 'bars') {
        const barCount = 48;
        const barWidth = width / barCount;
        for (let i = 0; i < barCount; i++) {
          const val = freqData[i % freqData.length] / 255;
          const barHeight = Math.max(8, val * height * 0.85);

          const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
          gradient.addColorStop(0, activeColor);
          gradient.addColorStop(1, '#ffffff');

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.roundRect(i * barWidth + 4, height - barHeight, barWidth - 8, barHeight, [4, 4, 0, 0]);
          ctx.fill();
        }
      } else if (visualizerStyle === 'wave') {
        ctx.beginPath();
        ctx.lineWidth = 4 * window.devicePixelRatio;
        ctx.strokeStyle = activeColor;
        ctx.shadowBlur = 16;
        ctx.shadowColor = activeColor;

        const sliceWidth = width / freqData.length;
        let x = 0;
        for (let i = 0; i < freqData.length; i++) {
          const v = freqData[i] / 128.0;
          const y = (v * height) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (visualizerStyle === 'radial') {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.25;
        const numPoints = 64;

        ctx.beginPath();
        for (let i = 0; i < numPoints; i++) {
          const angle = (i / numPoints) * Math.PI * 2;
          const val = freqData[i % freqData.length] / 255;
          const r = radius + val * 70 * window.devicePixelRatio;
          const x = centerX + Math.cos(angle) * r;
          const y = centerY + Math.sin(angle) * r;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = 3 * window.devicePixelRatio;
        ctx.shadowBlur = 20;
        ctx.shadowColor = activeColor;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    };

    render();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [isVisualizerOpen, visualizerStyle, getFrequencyData, currentTrack]);

  if (!isVisualizerOpen) return null;

  return (
    <div className="visualizer-overlay">
      <div className="visualizer-top">
        <div className="visualizer-title">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          <span>Live 3D Audio Spectrum Visualizer</span>
        </div>
        <div className="visualizer-modes">
          <button
            className={`vis-mode-btn ${visualizerStyle === 'bars' ? 'active' : ''}`}
            onClick={() => setVisualizerStyle('bars')}
          >
            Equalizer Bars
          </button>
          <button
            className={`vis-mode-btn ${visualizerStyle === 'wave' ? 'active' : ''}`}
            onClick={() => setVisualizerStyle('wave')}
          >
            Oscilloscope Wave
          </button>
          <button
            className={`vis-mode-btn ${visualizerStyle === 'radial' ? 'active' : ''}`}
            onClick={() => setVisualizerStyle('radial')}
          >
            Radial Aura
          </button>
          <button
            className="icon-pill-btn"
            onClick={() => setIsVisualizerOpen(false)}
            title="Close Visualizer"
          >
            ✕
          </button>
        </div>
      </div>
      <div className="canvas-container">
        <canvas ref={canvasRef} className="visualizer-canvas-el"></canvas>
      </div>
    </div>
  );
};
