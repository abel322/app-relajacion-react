import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Volume2, VolumeX, Save, Play, Pause } from 'lucide-react';

interface Sound {
  id: string;
  name: string;
  category: string;
  audio_url: string | null;
}

interface SoundConfig {
  sound_id: string;
  volume: number;
}

interface SoundMix {
  id: string;
  name: string;
  sounds_config: SoundConfig[];
}

const categoryColors: Record<string, string> = {
  nature: 'from-green-500 to-emerald-500',
  white_noise: 'from-gray-500 to-slate-500',
  ambient: 'from-blue-500 to-cyan-500',
};

export default function SoundsPage() {
  const { user } = useAuth();
  const [sounds, setSounds] = useState<Sound[]>([]);
  const [activeSounds, setActiveSounds] = useState<Map<string, number>>(new Map());
  const [savedMixes, setSavedMixes] = useState<SoundMix[]>([]);
  const [mixName, setMixName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    loadSounds();
    loadSavedMixes();
  }, []);

  const loadSounds = async () => {
    const { data } = await supabase
      .from('sounds')
      .select('*')
      .order('category', { ascending: true });

    if (data) {
      setSounds(data);
    }
  };

  const loadSavedMixes = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('sound_mixes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setSavedMixes(data);
    }
  };

  const toggleSound = (soundId: string) => {
    setActiveSounds((prev) => {
      const newMap = new Map(prev);
      if (newMap.has(soundId)) {
        newMap.delete(soundId);
      } else {
        newMap.set(soundId, 50);
      }
      return newMap;
    });
  };

  const updateVolume = (soundId: string, volume: number) => {
    setActiveSounds((prev) => {
      const newMap = new Map(prev);
      newMap.set(soundId, volume);
      return newMap;
    });
  };

  const saveMix = async () => {
    if (!user || !mixName.trim() || activeSounds.size === 0) return;

    const soundsConfig: SoundConfig[] = Array.from(activeSounds.entries()).map(
      ([sound_id, volume]) => ({
        sound_id,
        volume,
      })
    );

    await supabase.from('sound_mixes').insert({
      user_id: user.id,
      name: mixName,
      sounds_config: soundsConfig,
    });

    setMixName('');
    setShowSaveDialog(false);
    loadSavedMixes();
  };

  const loadMix = (mix: SoundMix) => {
    const newActiveSounds = new Map<string, number>();
    mix.sounds_config.forEach((config) => {
      newActiveSounds.set(config.sound_id, config.volume);
    });
    setActiveSounds(newActiveSounds);
  };

  const deleteMix = async (mixId: string) => {
    await supabase.from('sound_mixes').delete().eq('id', mixId);
    loadSavedMixes();
  };

  const groupedSounds = sounds.reduce((acc, sound) => {
    if (!acc[sound.category]) {
      acc[sound.category] = [];
    }
    acc[sound.category].push(sound);
    return acc;
  }, {} as Record<string, Sound[]>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Sonidos Relajantes</h1>
          <p className="text-xl text-gray-600">Crea tu ambiente perfecto de relajación</p>
        </div>

        {activeSounds.size > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Mix Activo</h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" />
                      Pausar
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Reproducir
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowSaveDialog(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium hover:bg-blue-200 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Guardar Mix
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {Array.from(activeSounds.entries()).map(([soundId, volume]) => {
                const sound = sounds.find((s) => s.id === soundId);
                if (!sound) return null;

                return (
                  <div key={soundId} className="flex items-center gap-4">
                    <button
                      onClick={() => toggleSound(soundId)}
                      className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      <VolumeX className="w-4 h-4" />
                    </button>
                    <span className="w-32 font-medium text-gray-700">{sound.name}</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={(e) => updateVolume(soundId, parseInt(e.target.value))}
                      className="flex-1"
                    />
                    <span className="w-12 text-right text-gray-600">{volume}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {showSaveDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Guardar Mix</h3>
              <input
                type="text"
                value={mixName}
                onChange={(e) => setMixName(e.target.value)}
                placeholder="Nombre del mix"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex gap-3">
                <button
                  onClick={saveMix}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                >
                  Guardar
                </button>
                <button
                  onClick={() => setShowSaveDialog(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {savedMixes.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Mis Mixes Guardados</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {savedMixes.map((mix) => (
                <div key={mix.id} className="bg-white rounded-xl shadow-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-gray-800">{mix.name}</h4>
                    <button
                      onClick={() => deleteMix(mix.id)}
                      className="text-red-500 hover:text-red-600 text-sm"
                    >
                      Eliminar
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    {mix.sounds_config.length} sonidos
                  </p>
                  <button
                    onClick={() => loadMix(mix)}
                    className="w-full px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                  >
                    Cargar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-8">
          {Object.entries(groupedSounds).map(([category, categorySounds]) => (
            <div key={category}>
              <h2 className="text-2xl font-bold text-gray-800 mb-4 capitalize">
                {category.replace('_', ' ')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {categorySounds.map((sound) => {
                  const isActive = activeSounds.has(sound.id);
                  return (
                    <button
                      key={sound.id}
                      onClick={() => toggleSound(sound.id)}
                      className={`p-6 rounded-2xl text-center transition-all transform hover:scale-105 ${
                        isActive
                          ? `bg-gradient-to-br ${categoryColors[sound.category]} text-white shadow-xl`
                          : 'bg-white text-gray-800 hover:shadow-lg'
                      }`}
                    >
                      <Volume2
                        className={`w-12 h-12 mx-auto mb-3 ${
                          isActive ? 'text-white' : 'text-gray-600'
                        }`}
                      />
                      <h3 className="font-bold text-lg">{sound.name}</h3>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
