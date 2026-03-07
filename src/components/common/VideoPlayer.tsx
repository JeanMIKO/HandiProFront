import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, Subtitles, Maximize, Minimize } from 'lucide-react';
import { cn } from '@/utils/helpers';

interface Subtitle {
  id: number;
  startTime: number; 
  endTime: number; 
  text: string;
  language: string;
}

interface VideoPlayerProps {
  src: string;
  subtitles?: Subtitle[];
  title?: string;
  className?: string;
  autoPlay?: boolean;
  showControls?: boolean;
  onTimeUpdate?: (currentTime: number) => void;
  onComplete?: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  subtitles = [],
  title,
  className,
  autoPlay = false,
  showControls = true,
  onTimeUpdate,
  onComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [currentSubtitle, setCurrentSubtitle] = useState<Subtitle | null>(null);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Initialisation
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handleTimeUpdate = () => {
      const time = video.currentTime;
      setCurrentTime(time);
      onTimeUpdate?.(time);

      // Gestion des sous-titres
      if (showSubtitles && subtitles.length > 0) {
        const subtitle = subtitles.find(
          sub => time >= sub.startTime && time <= sub.endTime
        );
        setCurrentSubtitle(subtitle || null);
      }

      // Vérifier si la vidéo est terminée
      if (time >= duration - 0.5 && duration > 0) {
        onComplete?.();
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      onComplete?.();
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [subtitles, showSubtitles, duration, onTimeUpdate, onComplete]);

  // Contrôles de lecture
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (time: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (value: number) => {
    const video = videoRef.current;
    if (!video) return;

    const newVolume = Math.max(0, Math.min(1, value));
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isMuted) {
      video.volume = volume || 0.5;
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full bg-black rounded-xl overflow-hidden',
        className
      )}
    >
      {/* Vidéo */}
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full"
        autoPlay={autoPlay}
        playsInline
      />

      {/* Sous-titres */}
      {showSubtitles && currentSubtitle && (
        <div className="absolute bottom-24 left-0 right-0 px-4">
          <div className="bg-black/70 text-white p-3 rounded-lg text-center max-w-2xl mx-auto">
            <p className="text-lg font-medium">{currentSubtitle.text}</p>
            {subtitles.length > 1 && (
              <p className="text-sm text-gray-300 mt-1">
                {currentSubtitle.language.toUpperCase()}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Contrôles */}
      {showControls && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
          {/* Barre de progression */}
          <div className="mb-4">
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={(e) => handleSeek(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary-500"
            />
            <div className="flex justify-between text-sm text-gray-300 mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Contrôles principaux */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Play/Pause */}
              <button
                onClick={togglePlay}
                className="p-2 rounded-full bg-primary-600 hover:bg-primary-700 transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-white" />
                ) : (
                  <Play className="w-5 h-5 text-white" />
                )}
              </button>

              {/* Volume */}
              <div className="flex items-center space-x-2">
                <button onClick={toggleMute} className="p-1">
                  <Volume2 className="w-5 h-5 text-gray-300" />
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="w-20 h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gray-300"
                />
              </div>

              {/* Sous-titres */}
              {subtitles.length > 0 && (
                <button
                    onClick={() => setShowSubtitles(!showSubtitles)}
                    className={cn(
                    'p-2 rounded',
                    showSubtitles
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    )}
                >
                    <Subtitles className="w-5 h-5" /> 
                </button>
                )}

              {/* Vitesse de lecture */}
              <select
                value={playbackRate}
                onChange={(e) => {
                  const rate = parseFloat(e.target.value);
                  setPlaybackRate(rate);
                  if (videoRef.current) {
                    videoRef.current.playbackRate = rate;
                  }
                }}
                className="bg-gray-800 text-gray-300 text-sm rounded px-2 py-1"
              >
                {playbackRates.map(rate => (
                  <option key={rate} value={rate}>
                    {rate}x
                  </option>
                ))}
              </select>
            </div>

            {/* Titre */}
            {title && (
              <div className="text-white font-medium truncate max-w-xs">
                {title}
              </div>
            )}

            {/* Plein écran */}
            <button
              onClick={toggleFullscreen}
              className="p-2 hover:bg-gray-800 rounded transition-colors"
            >
              {isFullscreen ? (
                <Minimize className="w-5 h-5 text-gray-300" />
              ) : (
                <Maximize className="w-5 h-5 text-gray-300" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;