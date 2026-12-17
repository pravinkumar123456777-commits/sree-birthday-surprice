import { Sparkles } from 'lucide-react';
import { SCENES_META } from '../data/content';

export default function JourneyProgress({ currentScene, maxVisitedScene, onNavigate }) {
  const currentMeta = SCENES_META.find((s) => s.id === currentScene) || SCENES_META[0];

  return (
    <header className="journey-header" aria-label="Birthday story progress">
      <div className="journey-title-pill">
        <Sparkles size={14} color="#fef08a" />
        <span className="journey-step-count">
          {currentScene} / {SCENES_META.length}
        </span>
        <span className="journey-title-name">· {currentMeta.title}</span>
      </div>

      <nav className="journey-dots" aria-label="Scenes">
        {SCENES_META.map((scene) => {
          const isActive = scene.id === currentScene;
          const isVisited = scene.id <= maxVisitedScene && !isActive;

          return (
            <button
              key={scene.id}
              type="button"
              className={`journey-dot ${isActive ? 'is-active' : ''} ${isVisited ? 'is-visited' : ''}`}
              onClick={() => {
                if (isVisited) onNavigate(scene.id);
              }}
              disabled={!isVisited && !isActive}
              aria-label={`Scene ${scene.id}: ${scene.title}`}
              title={isVisited || isActive ? `${scene.id}. ${scene.title}` : `Scene ${scene.id}`}
            />
          );
        })}
      </nav>
    </header>
  );
}
