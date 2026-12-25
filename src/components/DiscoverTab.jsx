import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Music2,
  Compass,
  Play,
  Pause,
  Heart,
  X,
  RefreshCw,
  Plus,
  ExternalLink,
  Check,
  Sparkles,
  Search,
  Trash2,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import {
  MUSIC_TASTE_STORAGE_KEY,
  MUSIC_MOODS,
  STARTER_ARTISTS,
  FALLBACK_TRACKS,
  SKILL_TRACKS,
  RECOMMENDED_SKILLS,
} from '../data/discoverData';
import { HudButton, HudPanel } from './HudPrimitives';
import { sfx } from '../utils/sfx';

function loadMusicState() {
  try {
    const raw = localStorage.getItem(MUSIC_TASTE_STORAGE_KEY);
    if (!raw) {
      return {
        moods: ['thai_indie', 'rnb_chill'],
        artists: ['HYBS', 'Bowkylion', 'keshi'],
        savedTracks: [],
        skippedIds: [],
      };
    }
    const parsed = JSON.parse(raw);
    return {
      moods: Array.isArray(parsed.moods) ? parsed.moods : ['thai_indie'],
      artists: Array.isArray(parsed.artists) ? parsed.artists : [],
      savedTracks: Array.isArray(parsed.savedTracks) ? parsed.savedTracks : [],
      skippedIds: Array.isArray(parsed.skippedIds) ? parsed.skippedIds : [],
    };
  } catch {
    return {
      moods: ['thai_indie', 'rnb_chill'],
      artists: ['HYBS', 'Bowkylion', 'keshi'],
      savedTracks: [],
      skippedIds: [],
    };
  }
}

function buildYouTubeSearchUrl(query) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function buildSpotifySearchUrl(query) {
  return `https://open.spotify.com/search/${encodeURIComponent(query)}`;
}

async function fetchItunesSongs(term, limit = 8) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&country=TH&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((item) => ({
    id: `it_${item.trackId}`,
    title: item.trackName,
    artist: item.artistName,
    album: item.collectionName || '',
    genre: item.primaryGenreName || 'Music',
    artwork: item.artworkUrl100 ? item.artworkUrl100.replace('100x100', '300x300') : '',
    previewUrl: item.previewUrl || '',
    trackViewUrl: item.trackViewUrl || '',
  }));
}

export function DiscoverTab({
  initialSubTab = 'music',
  learningTopics = [],
  onAddRecommendedSkill,
  onGoStack,
}) {
  const [subTab, setSubTab] = useState(initialSubTab);

  // Sync subTab when navigated directly (e.g. from StackTab "ดูสกิลแนะนำ")
  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  // ================= MUSIC DISCOVERY STATE =================
  const [musicState, setMusicState] = useState(loadMusicState);
  const [artistInput, setArtistInput] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loadingMusic, setLoadingMusic] = useState(false);
  const [musicNotice, setMusicNotice] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(MUSIC_TASTE_STORAGE_KEY, JSON.stringify(musicState));
    } catch {
      // ignore storage errors
    }
  }, [musicState]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingId(null);
  };

  const togglePlayPreview = (track) => {
    if (!track.previewUrl) return;
    if (playingId === track.id) {
      stopAudio();
      return;
    }
    stopAudio();
    const audio = new Audio(track.previewUrl);
    audio.volume = 0.85;
    audio.onended = () => setPlayingId(null);
    audio.onerror = () => setPlayingId(null);
    audio.play().catch(() => setPlayingId(null));
    audioRef.current = audio;
    setPlayingId(track.id);
  };

  const toggleMood = (moodId) => {
    sfx.click();
    setMusicState((prev) => {
      const exists = prev.moods.includes(moodId);
      const next = exists ? prev.moods.filter((m) => m !== moodId) : [...prev.moods, moodId];
      return { ...prev, moods: next.length ? next : [moodId] };
    });
  };

  const addSeedArtist = (rawName) => {
    const clean = String(rawName || '').trim();
    if (!clean) return;
    sfx.lock();
    setMusicState((prev) => {
      if (prev.artists.some((a) => a.toLowerCase() === clean.toLowerCase())) return prev;
      return { ...prev, artists: [clean, ...prev.artists].slice(0, 12) };
    });
    setArtistInput('');
  };

  const removeSeedArtist = (name) => {
    sfx.click();
    setMusicState((prev) => ({
      ...prev,
      artists: prev.artists.filter((a) => a !== name),
    }));
  };

  const discoverMusic = async () => {
    stopAudio();
    setLoadingMusic(true);
    setMusicNotice('');

    // Build taste queries from selected moods + seed artists
    const queries = [];
    const activeMoods = MUSIC_MOODS.filter((m) => musicState.moods.includes(m.id));
    activeMoods.forEach((m) => {
      const shuffled = [...m.expansionTerms].sort(() => Math.random() - 0.5);
      shuffled.slice(0, 2).forEach((term) => {
        queries.push({ term, reason: `ตรงแนว ${m.label}` });
      });
    });

    if (musicState.artists.length > 0) {
      const shuffledArtists = [...musicState.artists].sort(() => Math.random() - 0.5);
      shuffledArtists.slice(0, 2).forEach((a) => {
        queries.push({ term: a, reason: `ใกล้เคียงศิลปิน ${a}` });
      });
    }

    const pickedQueries = queries.sort(() => Math.random() - 0.5).slice(0, 4);

    try {
      const results = await Promise.allSettled(
        pickedQueries.map(async (q) => {
          const songs = await fetchItunesSongs(q.term, 6);
          return songs.map((s) => ({ ...s, reason: q.reason }));
        })
      );

      const savedIds = new Set(musicState.savedTracks.map((t) => t.id));
      const skippedIds = new Set(musicState.skippedIds);
      const seenTitles = new Set();
      const merged = [];

      results.forEach((r) => {
        if (r.status === 'fulfilled') {
          r.value.forEach((track) => {
            const key = `${track.title.toLowerCase()}|${track.artist.toLowerCase()}`;
            if (seenTitles.has(key) || savedIds.has(track.id) || skippedIds.has(track.id)) return;
            seenTitles.add(key);
            merged.push(track);
          });
        }
      });

      if (merged.length > 0) {
        const finalList = merged.sort(() => Math.random() - 0.5).slice(0, 8);
        setRecommendations(finalList);
        sfx.correct();
      } else {
        setRecommendations(FALLBACK_TRACKS);
        setMusicNotice('แสดงเพลย์ลิสต์คัดพิเศษ (ไม่พบผลค้นหาใหม่เพิ่มในรอบนี้)');
      }
    } catch {
      setRecommendations(FALLBACK_TRACKS);
      setMusicNotice('เชื่อมต่อคลังเพลงออนไลน์ไม่สำเร็จ — แสดงเพลงแนะนำที่คัดไว้ให้แทน');
    } finally {
      setLoadingMusic(false);
    }
  };

  useEffect(() => {
    if (subTab === 'music' && recommendations.length === 0) {
      discoverMusic();
    }
  }, [subTab]);

  const handleSaveTrack = (track) => {
    sfx.correct();
    setMusicState((prev) => {
      if (prev.savedTracks.some((t) => t.id === track.id)) return prev;
      return {
        ...prev,
        savedTracks: [track, ...prev.savedTracks],
      };
    });
    setRecommendations((prev) => prev.filter((t) => t.id !== track.id));
  };

  const handleSkipTrack = (trackId) => {
    sfx.click();
    if (playingId === trackId) stopAudio();
    setMusicState((prev) => ({
      ...prev,
      skippedIds: [...prev.skippedIds.slice(-80), trackId],
    }));
    setRecommendations((prev) => prev.filter((t) => t.id !== trackId));
  };

  const handleRemoveSaved = (trackId) => {
    sfx.click();
    if (playingId === trackId) stopAudio();
    setMusicState((prev) => ({
      ...prev,
      savedTracks: prev.savedTracks.filter((t) => t.id !== trackId),
    }));
  };

  // ================= RECOMMENDED SKILLS STATE =================
  const [skillTrackFilter, setSkillTrackFilter] = useState('ALL');
  const [addedToast, setAddedToast] = useState('');

  const existingTitles = useMemo(
    () => new Set(learningTopics.map((t) => String(t.title || '').trim().toLowerCase())),
    [learningTopics]
  );

  const filteredSkills = useMemo(() => {
    return RECOMMENDED_SKILLS.filter((s) =>
      skillTrackFilter === 'ALL' ? true : s.track === skillTrackFilter
    );
  }, [skillTrackFilter]);

  const handleAddSkill = (skill) => {
    const res = onAddRecommendedSkill?.({
      title: skill.title,
      category: skill.stackCategory,
      status: 'TODO',
    });
    if (res?.ok) {
      sfx.correct();
      setAddedToast(`เพิ่ม "${skill.title}" เข้าคลังบทเรียนแล้ว`);
      setTimeout(() => setAddedToast(''), 3500);
    }
  };

  return (
    <div className="space-y-4 hud-wipe">
      {/* Top Sub-Mode Switcher (44px+ touch targets) */}
      <div className="hud-panel p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setSubTab('music');
            }}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border transition-all ${
              subTab === 'music'
                ? 'hud-btn-solid'
                : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <Music2 className="w-4 h-4" strokeWidth={1.8} />
            <span>หาเพลงใหม่จากเทส</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              setSubTab('skills');
            }}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border transition-all ${
              subTab === 'skills'
                ? 'hud-btn-solid'
                : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <Compass className="w-4 h-4" strokeWidth={1.8} />
            <span>สกิลที่น่าเรียนรู้แนะนำ</span>
          </button>
        </div>

        <span className="text-xs text-slate-400 hidden md:inline">
          {subTab === 'music'
            ? 'เลือกแนว + ศิลปินที่ชอบ แล้วลองฟังตัวอย่างเพลงใหม่ได้ทันที'
            : 'คัดเฉพาะสกิลที่ต่อยอดร้านเสื้อผ้า บัญชีปี 1 และ AI ของเฟรม'}
        </span>
      </div>

      {/* ================================================================= */}
      {/* SUB-TAB 1: หาเพลงใหม่จากเทสเพลง                                  */}
      {/* ================================================================= */}
      {subTab === 'music' && (
        <div className="space-y-4 hud-wipe">
          {/* Black Bulls Night Music Lounge Banner + Crimson-Gold Live Equalizer */}
          <div className="relative rounded-2xl overflow-hidden border border-rose-400/40 glass-card-gold holo-card min-h-[200px] sm:min-h-[235px] flex items-end">
            <img
              src="./images/bc-music-night.jpg"
              alt="Black Bulls Hideout Music Lounge"
              className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06060a] via-[#06060a]/60 to-transparent" />
            <div className="holo-scanline" />

            <div className="relative z-10 w-full p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-[11px] text-rose-100 font-semibold mb-1.5">
                  <Music2 className="w-3.5 h-3.5 text-[#f3cf7a]" strokeWidth={1.8} />
                  <span>BLACK BULLS LOUNGE • MUSIC RADAR</span>
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-white leading-tight">
                  หาเพลงใหม่ให้ตรงเทส — ฟังพรีวิวได้ทันที
                </h2>
              </div>

              {/* Animated Anti-Magic Crimson-Gold Soundwave Visualizer */}
              <div className="flex items-end gap-1 h-9 px-3 py-1.5 rounded-xl bg-black/65 backdrop-blur-md border border-rose-400/40">
                {[0, 0.15, 0.3, 0.1, 0.45, 0.2, 0.35, 0.05].map((delay, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-full rounded-full bg-gradient-to-t from-rose-500 to-amber-300 ${
                      playingId ? 'eq-bar' : 'eq-bar-paused'
                    }`}
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
                <span className="ml-2 text-[11px] font-mono text-amber-200">
                  {playingId ? 'ON AIR' : 'READY'}
                </span>
              </div>
            </div>
          </div>

          {/* Taste Profile Builder */}
          <HudPanel tag="ตั้งค่าเทสเพลงของคุณ" rightTag="บันทึกอัตโนมัติ" gold>
            <div className="space-y-4">
              {/* Mood / Genre Chips */}
              <div>
                <div className="text-xs text-slate-300 font-semibold mb-2">
                  1. เลือกแนวเพลง / ฟีลที่ชอบ (เลือกได้หลายแนว)
                </div>
                <div className="flex flex-wrap gap-2">
                  {MUSIC_MOODS.map((m) => {
                    const active = musicState.moods.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMood(m.id)}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                          active
                            ? 'bg-emerald-400/20 border-emerald-400/60 text-emerald-200 font-semibold'
                            : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Seed Artists Input */}
              <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
                <label htmlFor="seed-artist-input" className="block text-xs text-slate-300 font-semibold">
                  2. ศิลปินหรือเพลงที่ชอบฟังช่วงนี้ (พิมพ์เพิ่มเองได้)
                </label>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addSeedArtist(artistInput);
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <div className="flex-1 flex items-center gap-2 px-3.5 rounded-xl bg-black/45 border border-white/15 focus-within:border-emerald-400/60 min-h-[44px]">
                    <Search className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.8} />
                    <input
                      id="seed-artist-input"
                      type="text"
                      value={artistInput}
                      onChange={(e) => setArtistInput(e.target.value)}
                      placeholder="พิมพ์ชื่อศิลปิน เช่น Bowkylion, HYBS, Frank Ocean, YOASOBI..."
                      className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none"
                    />
                  </div>
                  <HudButton type="submit" variant="subtle" className="min-h-[44px] px-4 shrink-0">
                    <Plus className="w-4 h-4" strokeWidth={1.8} />
                    <span>เพิ่มในเทส</span>
                  </HudButton>
                  <HudButton
                    type="button"
                    variant="solid"
                    disabled={loadingMusic}
                    onClick={discoverMusic}
                    className="min-h-[44px] px-5 shrink-0"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingMusic ? 'animate-spin' : ''}`} strokeWidth={1.8} />
                    <span>{loadingMusic ? 'กำลังหาเพลง...' : 'สุ่มหาเพลงใหม่'}</span>
                  </HudButton>
                </form>

                {/* Active Seed Artists */}
                {musicState.artists.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {musicState.artists.map((a) => (
                      <span
                        key={a}
                        className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-xs text-amber-200"
                      >
                        <span>{a}</span>
                        <button
                          type="button"
                          onClick={() => removeSeedArtist(a)}
                          aria-label={`ลบ ${a}`}
                          className="w-6 h-6 rounded-full hover:bg-black/30 flex items-center justify-center text-amber-200/80 hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Quick Starter Artist Suggestions */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-slate-400 mr-1">แตะเพิ่มไวๆ:</span>
                  {STARTER_ARTISTS.filter(
                    (s) => !musicState.artists.some((a) => a.toLowerCase() === s.toLowerCase())
                  )
                    .slice(0, 7)
                    .map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => addSeedArtist(name)}
                        className="px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-[11px] text-slate-300 hover:text-white transition-colors"
                      >
                        + {name}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </HudPanel>

          {/* Discovered Songs Grid */}
          <HudPanel
            tag="เพลงใหม่แนะนำตามเทสของคุณ"
            rightTag={`${recommendations.length} เพลง`}
          >
            {musicNotice && (
              <div className="mb-3 px-3.5 py-2 rounded-xl bg-amber-400/12 border border-amber-400/35 text-xs text-amber-200">
                {musicNotice}
              </div>
            )}

            {loadingMusic ? (
              <div className="py-12 text-center text-sm text-slate-300">
                กำลังค้นหาเพลงใหม่ที่ตรงกับเทสของคุณ...
              </div>
            ) : recommendations.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="text-sm text-slate-400">กดปุ่มด้านล่างเพื่อสุ่มเพลงชุดใหม่ตามเทสของคุณ</div>
                <HudButton variant="solid" onClick={discoverMusic} className="min-h-[44px] px-5">
                  <RefreshCw className="w-4 h-4" strokeWidth={1.8} />
                  <span>สุ่มเพลงใหม่เลย</span>
                </HudButton>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recommendations.map((track) => {
                  const isPlaying = playingId === track.id;
                  const searchQuery = `${track.title} ${track.artist}`;
                  return (
                    <div
                      key={track.id}
                      className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.08] hover:border-emerald-400/35 flex items-center gap-3.5 transition-colors"
                    >
                      {/* Album Artwork + 30s Preview Button */}
                      <button
                        type="button"
                        disabled={!track.previewUrl}
                        onClick={() => togglePlayPreview(track)}
                        aria-label={isPlaying ? `หยุด ${track.title}` : `ฟังตัวอย่าง ${track.title}`}
                        className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-800 border border-white/15 shrink-0 flex items-center justify-center group disabled:cursor-default"
                      >
                        {track.artwork ? (
                          <img
                            src={track.artwork}
                            alt={track.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <Music2 className="w-6 h-6 text-emerald-300" strokeWidth={1.6} />
                        )}
                        {track.previewUrl && (
                          <span
                            className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                              isPlaying
                                ? 'bg-black/60 opacity-100'
                                : 'bg-black/45 opacity-80 group-hover:opacity-100'
                            }`}
                          >
                            {isPlaying ? (
                              <Pause className="w-6 h-6 text-emerald-300 fill-current" />
                            ) : (
                              <Play className="w-6 h-6 text-white fill-current ml-0.5" />
                            )}
                          </span>
                        )}
                      </button>

                      {/* Song Info */}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-white truncate">{track.title}</div>
                        <div className="text-xs text-slate-300 truncate">{track.artist}</div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-400/12 border border-emerald-400/30 text-[11px] text-emerald-200 truncate max-w-full">
                            {track.reason || track.genre}
                          </span>
                          {track.previewUrl && (
                            <span className="text-[11px] text-slate-400">
                              {isPlaying ? 'กำลังเล่น 30 วิ...' : 'แตะปกเพื่อฟัง 30 วิ'}
                            </span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveTrack(track)}
                            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-400/18 hover:bg-emerald-400/30 border border-emerald-400/45 text-emerald-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Heart className="w-3.5 h-3.5" strokeWidth={1.8} />
                            <span>เก็บเพลง</span>
                          </button>

                          <a
                            href={buildYouTubeSearchUrl(searchQuery)}
                            target="_blank"
                            rel="noreferrer"
                            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-slate-200 hover:text-white text-xs font-medium inline-flex items-center gap-1 transition-colors"
                          >
                            <span>YouTube</span>
                            <ExternalLink className="w-3 h-3" strokeWidth={1.8} />
                          </a>

                          <a
                            href={buildSpotifySearchUrl(searchQuery)}
                            target="_blank"
                            rel="noreferrer"
                            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-slate-200 hover:text-white text-xs font-medium inline-flex items-center gap-1 transition-colors"
                          >
                            <span>Spotify</span>
                            <ExternalLink className="w-3 h-3" strokeWidth={1.8} />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleSkipTrack(track.id)}
                            aria-label={`ข้ามเพลง ${track.title}`}
                            className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-rose-500/20 border border-white/10 text-slate-400 hover:text-rose-200 text-xs transition-colors"
                          >
                            ข้าม
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </HudPanel>

          {/* Saved Playlist */}
          <HudPanel
            tag="เพลย์ลิสต์เพลงที่เก็บไว้"
            rightTag={`${musicState.savedTracks.length} เพลง`}
          >
            {musicState.savedTracks.length === 0 ? (
              <div className="py-6 text-center text-xs sm:text-sm text-slate-400">
                ยังไม่มีเพลงที่เก็บไว้ — กดปุ่ม <b className="text-emerald-300">เก็บเพลง</b> บนเพลงที่ถูกใจด้านบนได้เลย
              </div>
            ) : (
              <div className="divide-y divide-white/[0.07]">
                {musicState.savedTracks.map((track) => {
                  const isPlaying = playingId === track.id;
                  const searchQuery = `${track.title} ${track.artist}`;
                  return (
                    <div
                      key={track.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          disabled={!track.previewUrl}
                          onClick={() => togglePlayPreview(track)}
                          className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/12 flex items-center justify-center shrink-0 text-emerald-300 hover:bg-emerald-400/20 disabled:opacity-40"
                          aria-label={isPlaying ? 'หยุด' : 'เล่นตัวอย่าง'}
                        >
                          {isPlaying ? (
                            <Pause className="w-4 h-4 fill-current" />
                          ) : (
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">{track.title}</div>
                          <div className="text-xs text-slate-400 truncate">{track.artist}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={buildYouTubeSearchUrl(searchQuery)}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs text-slate-200 inline-flex items-center gap-1"
                        >
                          <span>ฟังเต็ม</span>
                          <ExternalLink className="w-3 h-3" strokeWidth={1.8} />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRemoveSaved(track.id)}
                          aria-label={`ลบ ${track.title}`}
                          className="w-10 h-10 rounded-xl hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </HudPanel>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: สกิลที่น่าเรียนรู้แนะนำ                                */}
      {/* ================================================================= */}
      {subTab === 'skills' && (
        <div className="space-y-4 hud-wipe">
          {/* Five-Leaf Grimoire Skill Upgrade Banner */}
          <div className="relative rounded-2xl overflow-hidden border border-amber-300/40 glass-card-gold holo-card min-h-[180px] sm:min-h-[210px] flex items-end">
            <img
              src="./images/bc-grimoire-altar.jpg"
              alt="Five-Leaf Clover Grimoire"
              className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06060a] via-[#06060a]/60 to-transparent" />
            <div className="holo-scanline" />
            <div className="relative z-10 w-full p-4 sm:p-5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-[11px] text-rose-100 font-semibold mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#f3cf7a]" strokeWidth={1.8} />
                <span>FIVE-LEAF GRIMOIRE • SKILL PATH</span>
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-white leading-tight">
                ปลดล็อกสกิลใหม่ — ต่อยอดร้านเสื้อผ้า บัญชี และ AI
              </h2>
            </div>
          </div>

          <HudPanel
            tag="สกิลที่น่าเรียนรู้แนะนำสำหรับเฟรม"
            rightTag={`${filteredSkills.length} สกิลคัดพิเศษ`}
            gold
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap gap-2">
                {SKILL_TRACKS.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setSkillTrackFilter(tr.id);
                    }}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      skillTrackFilter === tr.id
                        ? 'hud-btn-solid'
                        : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>

              {onGoStack && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onGoStack();
                  }}
                  className="min-h-[40px] px-3 rounded-xl text-xs text-emerald-300 hover:text-white inline-flex items-center gap-1 font-semibold"
                >
                  <span>ไปดูคลังบทเรียนของฉัน</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              )}
            </div>

            {addedToast && (
              <div
                role="status"
                aria-live="polite"
                className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-400/15 border border-emerald-400/45 text-xs sm:text-sm text-emerald-200 flex items-center gap-2 font-semibold"
              >
                <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{addedToast}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredSkills.map((skill) => {
                const alreadyAdded = existingTitles.has(skill.title.trim().toLowerCase());
                return (
                  <article
                    key={skill.id}
                    className="p-4 rounded-2xl bg-black/35 border border-white/[0.09] hover:border-amber-300/35 flex flex-col justify-between gap-3.5 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 font-semibold">
                          {skill.trackLabel}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300">
                          ระดับ: {skill.level}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.04] text-slate-300">
                          <Clock className="w-3 h-3" strokeWidth={1.8} />
                          {skill.duration}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {skill.title}
                      </h3>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        <span className="text-emerald-300 font-semibold">ทำไมน่าเรียน: </span>
                        {skill.whyForFrame}
                      </p>

                      <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-xs text-slate-300">
                        <span className="text-amber-200 font-semibold">ก้าวแรกที่เริ่มได้เลย: </span>
                        {skill.firstStep}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleAddSkill(skill)}
                        className={`flex-1 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border transition-all ${
                          alreadyAdded
                            ? 'bg-emerald-400/12 border-emerald-400/35 text-emerald-300 cursor-default'
                            : 'hud-btn-solid'
                        }`}
                      >
                        {alreadyAdded ? (
                          <>
                            <Check className="w-4 h-4" strokeWidth={2} />
                            <span>อยู่ในคลังบทเรียนแล้ว</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} />
                            <span>เพิ่มเข้าคลังบทเรียน</span>
                          </>
                        )}
                      </button>

                      <a
                        href={buildYouTubeSearchUrl(skill.youtubeQuery)}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs text-slate-200 hover:text-white font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <span>หาคลิปเรียน</span>
                        <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </HudPanel>
        </div>
      )}
    </div>
  );
}
