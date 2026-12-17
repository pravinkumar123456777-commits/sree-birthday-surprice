import { Volume2, VolumeX, Music } from 'lucide-react';
import { ASSETS } from '../config/assets';

export default function MusicPlayer({
  isPlaying,
  autoplayBlocked,
  hasRealSong,
  inVideoPlayback,
  onToggle,
}) {
  const title = isPlaying
    ? 'Sound On'
    : autoplayBlocked
      ? 'Tap to Unmute'
      : inVideoPlayback
        ? 'Paused for Video'
        : 'Muted';

  const songName = ASSETS.audio.name || 'song.mp3';
  const subtitle = hasRealSong ? songName : 'Ambient Starlight';

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`music-fab ${isPlaying ? 'is-playing' : ''}`}
      aria-label={isPlaying ? 'Mute background music' : 'Unmute background music'}
      title={
        hasRealSong
          ? `Mute or unmute ${songName}`
          : 'Mute or unmute ambient music'
      }
    >
      <span className="music-fab-icon">
        {isPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
      </span>
      <span className="music-fab-label">
        <span className="music-fab-title">{title}</span>
        <span className="music-fab-sub">
          <Music size={10} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
          {subtitle}
        </span>
      </span>
    </button>
  );
}
