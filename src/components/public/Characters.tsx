import { MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { CharacterItem } from "../../types/project";
import { AnimalPortrait } from "../common/AnimalPortrait";
import { Icon } from "../common/Icon";

const MAX_VISIBLE_CHARACTERS = 6;

function shuffleItems<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function pickRandomSix(items: CharacterItem[], excludeIds?: Set<string>): CharacterItem[] {
  if (items.length <= MAX_VISIBLE_CHARACTERS) {
    return items;
  }

  if (excludeIds && excludeIds.size > 0 && items.length > MAX_VISIBLE_CHARACTERS) {
    const freshPool = items.filter((item) => !excludeIds.has(item.id));
    if (freshPool.length >= MAX_VISIBLE_CHARACTERS) {
      return shuffleItems(freshPool).slice(0, MAX_VISIBLE_CHARACTERS);
    }
  }

  return shuffleItems(items).slice(0, MAX_VISIBLE_CHARACTERS);
}

export function Characters({
  characters,
  onCharacterInteract,
}: {
  characters: CharacterItem[];
  onCharacterInteract: (name: string) => void;
}) {
  const [playingSound, setPlayingSound] = useState<string | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const activeCharacters = characters.filter((c) => c.active);

  const [visibleCharacters, setVisibleCharacters] = useState<CharacterItem[]>(() =>
    pickRandomSix(characters.filter((c) => c.active))
  );

  const rotateSixCharacters = useCallback(() => {
    setVisibleCharacters((prev) => {
      const currentActive = characters.filter((c) => c.active);
      const currentIds = new Set(prev.map((item) => item.id));
      return pickRandomSix(currentActive, currentIds);
    });
  }, [characters]);

  useEffect(() => {
    setVisibleCharacters((prev) => {
      const activeIds = new Set(activeCharacters.map((c) => c.id));
      const stillValid = prev.filter((item) => activeIds.has(item.id));
      if (stillValid.length === Math.min(MAX_VISIBLE_CHARACTERS, activeCharacters.length)) {
        return stillValid;
      }
      return pickRandomSix(activeCharacters);
    });
  }, [activeCharacters]);

  function stopCurrentPlayback() {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      currentAudioRef.current = null;
    }
    setPlayingSound(null);
  }

  useEffect(() => {
    return () => {
      stopCurrentPlayback();
    };
  }, []);

  function playSynthFallback(character: CharacterItem) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      setPlayingSound(null);
      return;
    }

    const audio = new AudioCtx();
    const now = audio.currentTime;
    const patterns: Record<CharacterItem["sound"], number[]> = {
      bird: [880, 1120, 980, 1320],
      low: [180, 145, 210],
      soft: [420, 360, 480],
      buzz: [220, 260, 230, 280, 240],
    };
    const notes = patterns[character.sound] ?? patterns.bird;

    notes.forEach((frequency, noteIndex) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const start = now + noteIndex * 0.13;
      oscillator.type =
        character.sound === "low" ? "triangle" : character.sound === "buzz" ? "sawtooth" : "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(character.sound === "buzz" ? 0.035 : 0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.12);
    });

    timeoutRef.current = window.setTimeout(() => {
      setPlayingSound(null);
      void audio.close();
    }, notes.length * 130 + 180);
  }

  function handlePlaySound(character: CharacterItem, e?: MouseEvent) {
    if (e) {
      e.stopPropagation();
    }

    if (playingSound === character.id) {
      stopCurrentPlayback();
      return;
    }

    stopCurrentPlayback();
    onCharacterInteract(character.name);
    setPlayingSound(character.id);

    if (character.audioUrl) {
      const player = new Audio(character.audioUrl);
      currentAudioRef.current = player;
      player.onended = () => {
        setPlayingSound(null);
        currentAudioRef.current = null;
      };
      player.onerror = () => {
        currentAudioRef.current = null;
        playSynthFallback(character);
      };
      void player.play().catch(() => {
        playSynthFallback(character);
      });
      return;
    }

    playSynthFallback(character);
  }

  function handleShuffleClick() {
    stopCurrentPlayback();
    rotateSixCharacters();
  }

  return (
    <section className="characters section" id="personajes">
      <div className="section-heading">
        <div>
          <span className="kicker">Nuestros personajes</span>
          <h2>La fauna nativa nos enseña</h2>
        </div>
        <div className="grid gap-3 justify-items-start">
          <p>
            Conoce hoy a {visibleCharacters.length} habitantes de la Región Metropolitana. Toca cada
            tarjeta o presiona reproducir sonido para escucharlos.
          </p>
          {activeCharacters.length > MAX_VISIBLE_CHARACTERS && (
            <button
              type="button"
              onClick={handleShuffleClick}
              className="button button-small"
            >
              Ver otros 6 personajes
            </button>
          )}
        </div>
      </div>
      <div className="character-grid">
        {visibleCharacters.map((character, index) => {
          const isPlaying = playingSound === character.id;
          return (
            <article
              className={`character-card cursor-pointer ${
                index % 2 === 0 ? "character-blue" : "character-green"
              }`}
              key={character.id}
              onClick={() => handlePlaySound(character)}
            >
              <span className="value-badge">{character.value}</span>
              <div className="portrait-wrap">
                <AnimalPortrait
                  kind={character.kind}
                  imageUrl={character.imageUrl}
                  alt={character.name}
                />
              </div>
              <div className="character-info">
                <span>{character.species}</span>
                <h3>{character.name}</h3>
                <p>{character.description}</p>
                <button
                  className={isPlaying ? "sound-button playing" : "sound-button"}
                  type="button"
                  onClick={(e) => handlePlaySound(character, e)}
                  aria-label={
                    isPlaying
                      ? `Detener sonido de ${character.name}`
                      : `Reproducir sonido de ${character.name}`
                  }
                  aria-pressed={isPlaying}
                >
                  <Icon name="speaker" size={18} />
                  {isPlaying ? "Detener sonido" : "Reproducir sonido"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}