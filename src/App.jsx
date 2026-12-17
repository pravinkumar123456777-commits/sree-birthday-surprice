import { useCallback, useEffect, useRef, useState } from 'react';
import ButterfliesLayer from './components/ButterfliesLayer';
import FloatingHearts from './components/FloatingHearts';
import GalaxyCanvas from './components/GalaxyCanvas';
import JourneyProgress from './components/JourneyProgress';
import MusicPlayer from './components/MusicPlayer';
import { useAudioManager } from './hooks/useAudioManager';
import Scene1Question from './scenes/Scene1Question';
import Scene2Universe from './scenes/Scene2Universe';
import Scene3Gifts from './scenes/Scene3Gifts';
import Scene4Adore from './scenes/Scene4Adore';
import Scene5Letter from './scenes/Scene5Letter';
import Scene6FatherDaughter from './scenes/Scene6FatherDaughter';
import Scene7Cake from './scenes/Scene7Cake';
import Scene8Video from './scenes/Scene8Video';
import Scene9Wish from './scenes/Scene9Wish';
import Scene10Finale from './scenes/Scene10Finale';

export default function App() {
  const [currentScene, setCurrentScene] = useState(1);
  const [maxVisitedScene, setMaxVisitedScene] = useState(1);
  const [isExiting, setIsExiting] = useState(false);
  const [isMicListening, setIsMicListening] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isPermanentEnding, setIsPermanentEnding] = useState(false);
  const isPermanentEndingRef = useRef(false);
  const transitionTimerRef = useRef(null);

  const {
    isPlaying,
    autoplayBlocked,
    hasRealSong,
    startMusic,
    toggleMusic,
    setVolumeProfile,
    fadeOutForVideo,
    resumeAfterVideo,
  } = useAudioManager();

  // Gently adjust volume on emotional pages and duck during microphone blow detection
  useEffect(() => {
    if (isVideoPlaying || isPermanentEnding) return;

    if (currentScene === 7 && isMicListening) {
      setVolumeProfile('ducked', 450);
    } else if (
      currentScene === 2 ||
      currentScene === 5 ||
      currentScene === 6 ||
      currentScene === 10
    ) {
      setVolumeProfile('gentle', 850);
    } else {
      setVolumeProfile('normal', 750);
    }
  }, [currentScene, isMicListening, isVideoPlaying, isPermanentEnding, setVolumeProfile]);

  const handleVideoPlayingChange = useCallback(
    (playing) => {
      if (isPermanentEndingRef.current) return;
      setIsVideoPlaying(playing);
      if (playing) {
        fadeOutForVideo(0);
      } else {
        resumeAfterVideo();
      }
    },
    [fadeOutForVideo, resumeAfterVideo]
  );

  const navigateToScene = useCallback(
    (targetId) => {
      const clamped = Math.max(1, Math.min(10, targetId));
      if (clamped === currentScene || isExiting) return;

      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }

      if (currentScene === 10 && isVideoPlaying) {
        setIsVideoPlaying(false);
        resumeAfterVideo();
      }

      if (currentScene === 7) {
        setIsMicListening(false);
      }

      setIsExiting(true);
      transitionTimerRef.current = window.setTimeout(() => {
        setCurrentScene(clamped);
        setMaxVisitedScene((prev) => Math.max(prev, clamped));
        setIsExiting(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 360);
    },
    [currentScene, isExiting, isVideoPlaying, resumeAfterVideo]
  );

  const handleAcceptQuestion = useCallback(() => {
    navigateToScene(2);
  }, [navigateToScene]);

  const handleBeginStory = useCallback(() => {
    startMusic();
    navigateToScene(3);
  }, [navigateToScene, startMusic]);

  const handlePermanentEnding = useCallback(() => {
    isPermanentEndingRef.current = true;
    setIsVideoPlaying(false);
    setIsPermanentEnding(true);
    fadeOutForVideo(0);
  }, [fadeOutForVideo]);

  const isRichScene =
    currentScene === 2 || currentScene === 4 || currentScene === 6 || currentScene === 10;

  const renderScene = () => {
    switch (currentScene) {
      case 1:
        return <Scene1Question onAccept={handleAcceptQuestion} />;
      case 2:
        return (
          <Scene2Universe
            onBack={() => navigateToScene(1)}
            onNext={() => navigateToScene(3)}
            onBeginStory={handleBeginStory}
          />
        );
      case 3:
        return (
          <Scene3Gifts
            onBack={() => navigateToScene(2)}
            onNext={() => navigateToScene(4)}
          />
        );
      case 4:
        return (
          <Scene4Adore
            onBack={() => navigateToScene(3)}
            onNext={() => navigateToScene(5)}
          />
        );
      case 5:
        return (
          <Scene5Letter
            onBack={() => navigateToScene(4)}
            onNext={() => navigateToScene(6)}
          />
        );
      case 6:
        return (
          <Scene6FatherDaughter
            onBack={() => navigateToScene(5)}
            onNext={() => navigateToScene(7)}
          />
        );
      case 7:
        return (
          <Scene7Cake
            onBack={() => navigateToScene(6)}
            onNext={() => navigateToScene(8)}
            onMicListeningChange={setIsMicListening}
          />
        );
      case 8:
        return (
          <Scene8Video
            onBack={() => navigateToScene(7)}
            onNext={() => navigateToScene(9)}
          />
        );
      case 9:
        return (
          <Scene9Wish
            onBack={() => navigateToScene(8)}
            onNext={() => navigateToScene(10)}
          />
        );
      case 10:
      default:
        return (
          <Scene10Finale
            onBack={() => navigateToScene(9)}
            onVideoPlayingChange={handleVideoPlayingChange}
            onPermanentEnding={handlePermanentEnding}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <GalaxyCanvas intensity={isRichScene ? 'rich' : 'normal'} />
      <FloatingHearts dense={currentScene === 10 || currentScene === 1} />
      <ButterfliesLayer count={isRichScene ? 6 : 3} />

      {!isPermanentEnding && (
        <JourneyProgress
          currentScene={currentScene}
          maxVisitedScene={maxVisitedScene}
          onNavigate={navigateToScene}
        />
      )}

      <main className="scene-stage">
        <div
          key={currentScene}
          className={`scene-transition ${isExiting ? 'is-exiting' : ''}`}
        >
          {renderScene()}
        </div>
      </main>

      {currentScene > 1 && !isPermanentEnding && (
        <MusicPlayer
          isPlaying={isPlaying}
          autoplayBlocked={autoplayBlocked}
          hasRealSong={hasRealSong}
          inVideoPlayback={isVideoPlaying}
          onToggle={toggleMusic}
        />
      )}
    </div>
  );
}
