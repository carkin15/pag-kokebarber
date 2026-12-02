import { ChangeEvent, MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import { AnimalKind, CharacterItem } from "../../../types/project";
import {
  ANIMAL_KIND_OPTIONS,
  compressImageFile,
  readFileAsDataUrl,
} from "./editorUtils";

export function SubTabPersonajes({
  characters,
  isBusy,
  setIsBusy,
  queuePercent,
  setProgress,
  onSaveCharacters,
  showSaved,
  showError,
}: {
  characters: CharacterItem[];
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  queuePercent: number;
  setProgress: (percent: number, detail: string) => void;
  onSaveCharacters: (
    list: CharacterItem[],
    onProgress?: (percent: number, detail: string) => void
  ) => void | Promise<unknown>;
  showSaved: (msg: string) => void;
  showError: (msg: string) => void;
}) {
  const [charList, setCharList] = useState<CharacterItem[]>(characters);
  const [selectedCharId, setSelectedCharId] = useState<string>(() => characters[0]?.id || "");
  const [charSearchQuery, setCharSearchQuery] = useState("");
  const [charSearchOpen, setCharSearchOpen] = useState(false);
  const [pendingDeleteChar, setPendingDeleteChar] = useState<CharacterItem | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  function stopPreview() {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current = null;
    }
    setPreviewingId(null);
  }

  useEffect(() => {
    return () => {
      stopPreview();
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(e: globalThis.MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setCharSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const selectedCharIndex = useMemo(() => {
    const idx = charList.findIndex((c) => c.id === selectedCharId);
    return idx >= 0 ? idx : 0;
  }, [charList, selectedCharId]);

  const selectedChar = charList[selectedCharIndex] || charList[0];

  const filteredCharacters = useMemo(() => {
    const q = charSearchQuery.trim().toLowerCase();
    if (!q) return charList;
    return charList.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.species.toLowerCase().includes(q) ||
        c.value.toLowerCase().includes(q)
    );
  }, [charList, charSearchQuery]);

  function handleAddCharacter() {
    stopPreview();
    const newId = `c-${Date.now()}`;
    const newChar: CharacterItem = {
      id: newId,
      kind: "picaflor",
      name: "Nuevo Personaje",
      species: "Fauna nativa",
      value: "Empatía",
      description: "",
      sound: "bird",
      active: true,
      order: charList.length + 1,
    };
    setCharList((prev) => [...prev, newChar]);
    setSelectedCharId(newId);
    setCharSearchQuery("");
    setCharSearchOpen(false);
    showSaved('Personaje añadido. Completa sus datos y pulsa "Publicar Personajes".');
  }

  function handleConfirmDeleteCharacter() {
    if (!pendingDeleteChar) return;
    stopPreview();
    const targetId = pendingDeleteChar.id;
    const updated = charList
      .filter((c) => c.id !== targetId)
      .map((item, idx) => ({ ...item, order: idx + 1 }));

    setCharList(updated);
    if (selectedCharId === targetId) {
      setSelectedCharId(updated[0]?.id || "");
    }
    setPendingDeleteChar(null);
    showSaved(
      `Personaje "${pendingDeleteChar.name}" quitado. Pulsa "Publicar Personajes" para confirmar en la web.`
    );
  }

  function updateCharacter(id: string, patch: Partial<CharacterItem>) {
    setCharList((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function moveCharacter(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= charList.length) return;
    const copy = [...charList];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setCharList(copy.map((item, idx) => ({ ...item, order: idx + 1 })));
  }

  async function handleImageQueueUpload(startIndex: number, e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    if (files.length === 0) return;

    setIsBusy(true);
    setProgress(1, `Iniciando carga de ${files.length} imagen(es)...`);
    const failed: string[] = [];
    let draftList = [...charList];
    let loadedCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const targetIndex = startIndex + i;
      const pct = Math.max(1, Math.round(((i + 1) / files.length) * 50));
      setProgress(pct, `Procesando imagen ${i + 1} de ${files.length}: ${file.name}`);

      if (targetIndex >= draftList.length) {
        failed.push(`${file.name} (sin personaje en posición ${targetIndex + 1})`);
        continue;
      }

      if (!file.type.startsWith("image/")) {
        failed.push(`${file.name} (no es imagen)`);
        continue;
      }

      try {
        const dataUrl = await compressImageFile(file, 600, 0.82);
        const targetChar = draftList[targetIndex];
        draftList = draftList.map((c) =>
          c.id === targetChar.id ? { ...c, imageUrl: dataUrl } : c
        );
        loadedCount++;
      } catch {
        failed.push(file.name);
      }
    }

    if (loadedCount > 0) {
      try {
        await onSaveCharacters(draftList, (pct, detail) => {
          setProgress(pct, detail);
        });

        setCharList(draftList);
        if (failed.length === 0) {
          showSaved(`✓ 100% completado: ${loadedCount} imagen(es) verificadas en la base de datos.`);
        }
      } catch (err) {
        showError(
          `Detenido al ${queuePercent}%: ${
            err instanceof Error ? err.message : "Error de conexión con la base de datos"
          }`
        );
      }
    }

    if (failed.length > 0) {
      showError(`No se pudieron procesar ${failed.length} archivo(s): ${failed.join(", ")}.`);
    }

    setTimeout(() => {
      setProgress(0, "");
    }, 800);
    setIsBusy(false);
  }

  function handleRemoveCharacterImage(id: string) {
    updateCharacter(id, { imageUrl: undefined });
    showSaved('Imagen eliminada del personaje. Pulsa "Publicar Personajes" para guardar.');
  }

  async function handleAudioUpload(id: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    stopPreview();
    setIsBusy(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      updateCharacter(id, { audioUrl: dataUrl });
      showSaved(`✓ Audio "${file.name}" cargado.`);
    } catch {
      showError(`No se pudo cargar el audio "${file.name}".`);
    } finally {
      setIsBusy(false);
    }
  }

  function handleTogglePreviewAudio(char: CharacterItem, e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (previewingId === char.id) {
      stopPreview();
      return;
    }

    stopPreview();
    if (!char.audioUrl) return;

    const audio = new Audio(char.audioUrl);
    previewAudioRef.current = audio;
    setPreviewingId(char.id);

    audio.onended = () => {
      setPreviewingId(null);
      previewAudioRef.current = null;
    };
    audio.onerror = () => {
      setPreviewingId(null);
      previewAudioRef.current = null;
      showError(`No se pudo reproducir el audio de ${char.name}.`);
    };

    void audio.play().catch(() => {
      setPreviewingId(null);
      previewAudioRef.current = null;
    });
  }

  async function handleSaveChars() {
    stopPreview();
    setIsBusy(true);
    setProgress(50, "Guardando cambios de personajes...");
    try {
      await onSaveCharacters(charList, (pct, detail) => {
        setProgress(pct, detail);
      });
      showSaved("✓ Personajes y sonidos verificados y publicados en la web.");
    } catch (err) {
      showError(
        `Error al publicar personajes: ${err instanceof Error ? err.message : "Error de conexión"}.`
      );
    } finally {
      setTimeout(() => {
        setProgress(0, "");
      }, 800);
      setIsBusy(false);
    }
  }

  return (
    <>
      <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl text-[#2d3748]">
              Personajes ({charList.filter((c) => c.active).length} activos — 6 rotativos en web)
            </h2>
            <p className="text-xs text-slate-500">
              Busca, añade o edita personajes. Puedes subir una o varias imágenes a la vez en cola y publicar.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleAddCharacter}
              className="px-4 py-2.5 rounded-xl bg-[#bee3f8] hover:bg-[#98d8aa] text-[#2d3748] text-xs font-extrabold transition cursor-pointer"
            >
              + Añadir Personaje
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleSaveChars()}
              className="button button-small"
            >
              Publicar Personajes
            </button>
          </div>
        </div>

        {charList.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 border border-dashed text-center grid gap-3 justify-items-center">
            <p className="text-xs text-slate-500">
              No hay personajes registrados. Haz clic en <strong>+ Añadir Personaje</strong> para crear el primero.
            </p>
            <button
              type="button"
              onClick={handleAddCharacter}
              className="px-4 py-2 rounded-xl bg-[#2d3748] text-white text-xs font-extrabold cursor-pointer"
            >
              + Crear primer personaje
            </button>
          </div>
        ) : (
          selectedChar && (
            <>
              {/* BUSCADOR CON DESPLEGABLE DE PERSONAJES */}
              <div className="relative" ref={searchBoxRef}>
                <div className="flex items-center border border-slate-300 rounded-xl bg-white px-3.5 py-2.5 focus-within:border-[#2d3748] focus-within:ring-2 focus-within:ring-[#bee3f8]">
                  <input
                    type="text"
                    value={charSearchQuery}
                    onFocus={() => setCharSearchOpen(true)}
                    onChange={(e) => {
                      setCharSearchQuery(e.target.value);
                      setCharSearchOpen(true);
                    }}
                    placeholder="Buscar Personaje..."
                    className="flex-1 text-sm text-[#2d3748] placeholder:text-slate-400 bg-transparent"
                  />
                  {charSearchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setCharSearchQuery("");
                        setCharSearchOpen(true);
                      }}
                      className="text-xs font-bold text-slate-400 hover:text-[#ff7a6e] px-2 cursor-pointer"
                      title="Limpiar búsqueda"
                    >
                      ✕
                    </button>
                  )}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-slate-600 shrink-0"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </div>

                {charSearchOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 bg-white rounded-2xl border border-slate-200 shadow-2xl max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {filteredCharacters.length === 0 ? (
                      <div className="p-4 text-xs text-slate-500 text-center">
                        No se encontraron personajes con "{charSearchQuery}".
                      </div>
                    ) : (
                      filteredCharacters.map((c) => {
                        const isCurrent = c.id === selectedChar.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              stopPreview();
                              setSelectedCharId(c.id);
                              setCharSearchQuery("");
                              setCharSearchOpen(false);
                            }}
                            className={`w-full px-4 py-3 flex items-center gap-3 text-left transition cursor-pointer ${
                              isCurrent ? "bg-[#bee3f8]/40" : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="w-9 h-9 rounded-full bg-slate-200 overflow-hidden grid place-items-center shrink-0">
                              {c.imageUrl ? (
                                <img
                                  src={c.imageUrl}
                                  alt={c.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <svg
                                  width="18"
                                  height="18"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  className="text-slate-400"
                                >
                                  <circle cx="12" cy="8" r="4" />
                                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                                </svg>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-[#2d3748] truncate">{c.name}</p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {c.species} • {c.value}
                              </p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                c.active
                                  ? "bg-[#98d8aa] text-[#2d3748]"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {c.active ? "Visible" : "Oculto"}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {/* SELECTOR RÁPIDO POR PÍLDORAS */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5">
                {charList.map((c, idx) => {
                  const isCurrent = c.id === selectedChar.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        stopPreview();
                        setSelectedCharId(c.id);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold shrink-0 transition cursor-pointer border ${
                        isCurrent
                          ? "bg-[#2d3748] text-white border-[#2d3748]"
                          : "bg-slate-50 text-[#2d3748] border-slate-200 hover:bg-[#bee3f8]"
                      }`}
                    >
                      {idx + 1}. {c.name || "Sin nombre"}
                    </button>
                  );
                })}
              </div>

              {/* TARJETA DE EDICIÓN DEL PERSONAJE SELECCIONADO */}
              <div className="p-5 rounded-3xl bg-slate-50/80 border border-slate-200 grid gap-5">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    value={selectedChar.name}
                    onChange={(e) => updateCharacter(selectedChar.id, { name: e.target.value })}
                    className="flex-1 min-w-[200px] border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white text-sm font-bold text-[#2d3748]"
                    placeholder="Nombre del personaje"
                  />
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-500 px-2">
                      Posición #{selectedCharIndex + 1} de {charList.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => moveCharacter(selectedCharIndex, -1)}
                      disabled={selectedCharIndex === 0}
                      className="w-9 h-9 rounded-xl bg-white border border-slate-300 text-xs font-extrabold cursor-pointer disabled:opacity-40"
                      title="Mover antes"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCharacter(selectedCharIndex, 1)}
                      disabled={selectedCharIndex === charList.length - 1}
                      className="w-9 h-9 rounded-xl bg-white border border-slate-300 text-xs font-extrabold cursor-pointer disabled:opacity-40"
                      title="Mover después"
                    >
                      ↓
                    </button>
                  </div>
                </div>

                {/* CAJA VISTA PREVIA DEL PERSONAJE */}
                <div className="rounded-2xl border-2 border-dashed border-[#90cdf4] bg-[#bee3f8]/30 p-6 flex flex-col items-center justify-center text-center min-h-[230px] relative">
                  <strong className="text-base text-[#2d3748]">Vista Previa del Personaje</strong>
                  <span className="text-xs text-slate-500 mt-0.5 mb-4">
                    (Busca un personaje para cargar)
                  </span>

                  {selectedChar.imageUrl ? (
                    <div className="relative">
                      <div className="w-44 h-44 rounded-[22px] overflow-hidden bg-white shadow-md border border-slate-200">
                        <img
                          src={selectedChar.imageUrl}
                          alt={selectedChar.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCharacterImage(selectedChar.id)}
                        className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#ff7a6e] text-white text-xs font-extrabold shadow cursor-pointer"
                        title="Quitar imagen"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="grid justify-items-center gap-2 py-2">
                      <svg
                        width="68"
                        height="68"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="text-slate-400/70"
                      >
                        <path d="M21 7.5c-.7.3-1.5.5-2.3.6.8-.5 1.5-1.3 1.8-2.2-.8.5-1.6.8-2.5 1-.7-.8-1.8-1.3-3-1.3-2.3 0-4.1 1.8-4.1 4.1 0 .3 0 .6.1.9-3.4-.2-6.4-1.8-8.4-4.3-.4.6-.6 1.3-.6 2.1 0 1.4.7 2.7 1.8 3.4-.7 0-1.3-.2-1.9-.5v.1c0 2 1.4 3.6 3.3 4-.3.1-.7.1-1.1.1-.3 0-.5 0-.8-.1.5 1.6 2 2.8 3.8 2.8-1.4 1.1-3.2 1.8-5.1 1.8-.3 0-.7 0-1-.1 1.8 1.2 4 1.8 6.3 1.8 7.5 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.1Z" />
                      </svg>
                      <span className="text-xs font-semibold text-slate-600">
                        Imagen Pendiente de Carga
                      </span>
                    </div>
                  )}
                </div>

                {/* 1. IMAGEN */}
                <div className="grid gap-2">
                  <strong className="text-sm text-[#2d3748]">1. Imagen</strong>
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 grid place-items-center text-slate-700 shrink-0">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="3" width="18" height="18" rx="3" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <path d="m21 15-5-5L5 21" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#2d3748]">
                          {selectedChar.imageUrl ? "Imagen Lista" : "Imagen"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Puedes seleccionar varias fotos para subir en cola desde #{selectedCharIndex + 1}
                        </p>
                      </div>
                    </div>

                    <label className="px-5 py-2.5 rounded-full bg-[#ff7a6e] hover:bg-[#f06449] text-white text-xs font-extrabold cursor-pointer transition shadow-sm">
                      Cambiar Imagen
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={isBusy}
                        onChange={(e) => void handleImageQueueUpload(selectedCharIndex, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* 2. SONIDO Y 3. VALOR / ESPECIE */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <strong className="text-sm text-[#2d3748]">2. Sonido</strong>
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 grid gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            className="text-slate-700 shrink-0"
                          >
                            <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
                          </svg>
                          <span className="text-sm font-semibold text-[#2d3748] truncate">
                            {selectedChar.audioUrl ? "Sonido Cargado" : "Sin Sonido"}
                          </span>
                        </div>

                        {selectedChar.audioUrl && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => handleTogglePreviewAudio(selectedChar, e)}
                              className="w-7 h-7 rounded-lg bg-[#bee3f8] hover:bg-[#98d8aa] text-[#2d3748] text-xs font-extrabold cursor-pointer"
                              title={previewingId === selectedChar.id ? "Detener" : "Probar sonido"}
                            >
                              {previewingId === selectedChar.id ? "⏹" : "▶"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (previewingId === selectedChar.id) stopPreview();
                                updateCharacter(selectedChar.id, { audioUrl: undefined });
                              }}
                              className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 text-[#2d3748] text-xs font-bold cursor-pointer"
                              title="Quitar audio"
                            >
                              ✕
                            </button>
                          </div>
                        )}
                      </div>

                      <label className="w-full py-2.5 px-4 rounded-full bg-[#ff7a6e] hover:bg-[#f06449] text-white text-xs font-extrabold text-center cursor-pointer transition shadow-sm">
                        Cambiar Sonido
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={(e) => void handleAudioUpload(selectedChar.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <strong className="text-sm text-[#2d3748]">3. Valor y Especie</strong>
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 grid gap-2.5 text-xs">
                      <input
                        value={selectedChar.value}
                        onChange={(e) => updateCharacter(selectedChar.id, { value: e.target.value })}
                        className="border border-slate-300 rounded-xl px-3 py-2 bg-slate-50 font-bold text-[#2d3748]"
                        placeholder="Valor (ej. Alegría)"
                      />
                      <input
                        value={selectedChar.species}
                        onChange={(e) => updateCharacter(selectedChar.id, { species: e.target.value })}
                        className="border border-slate-300 rounded-xl px-3 py-2 bg-slate-50 text-slate-700"
                        placeholder="Especie (ej. Ave nativa)"
                      />
                      <select
                        value={selectedChar.kind}
                        onChange={(e) =>
                          updateCharacter(selectedChar.id, { kind: e.target.value as AnimalKind })
                        }
                        className="border border-slate-300 rounded-xl px-3 py-2 bg-slate-50 text-slate-700"
                        title="Silueta si no tiene foto"
                      >
                        {ANIMAL_KIND_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            Silueta respaldo: {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* DESCRIPCIÓN, VISIBLE Y ELIMINAR */}
                <div className="grid gap-3">
                  <input
                    value={selectedChar.description}
                    onChange={(e) =>
                      updateCharacter(selectedChar.id, { description: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white text-sm text-[#2d3748]"
                    placeholder="Descripción del personaje"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateCharacter(selectedChar.id, { active: !selectedChar.active })
                      }
                      className={`px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer transition ${
                        selectedChar.active
                          ? "bg-[#98d8aa] text-[#2d3748]"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {selectedChar.active ? "Visible" : "Oculto"}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setPendingDeleteChar(selectedChar)}
                      className="px-4 py-2 rounded-full bg-[#ff7a6e]/15 hover:bg-[#ff7a6e] text-[#ff7a6e] hover:text-white text-xs font-extrabold cursor-pointer transition"
                    >
                      Eliminar Personaje
                    </button>
                  </div>
                </div>
              </div>
            </>
          )
        )}
      </div>

      {/* MODAL DE CONFIRMACIÓN PARA ELIMINAR PERSONAJE */}
      {pendingDeleteChar && (
        <div
          onClick={() => setPendingDeleteChar(null)}
          className="fixed inset-0 z-50 bg-[#2d3748]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 grid gap-4 text-[#2d3748]"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-[#ff7a6e]/15 text-[#ff7a6e] font-extrabold text-base grid place-items-center shrink-0">
                !
              </span>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  Eliminar Personaje
                </span>
                <h3 className="text-xl font-extrabold text-[#2d3748]">
                  ¿Eliminar a {pendingDeleteChar.name}?
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Se quitará este personaje de la lista. Luego pulsa{" "}
              <strong className="text-[#2d3748]">Publicar Personajes</strong> para guardar los
              cambios en la web.
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPendingDeleteChar(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCharacter}
                className="px-4 py-2 rounded-xl bg-[#ff7a6e] hover:bg-[#f06449] text-white text-xs font-extrabold transition cursor-pointer shadow-sm"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}