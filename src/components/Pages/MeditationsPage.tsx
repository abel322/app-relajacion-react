import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Play, Pause, Heart, Clock, TrendingUp, X } from 'lucide-react';

interface Meditation {
  id: string;
  title: string;
  description: string;
  category: string;
  duration_minutes: number;
  level: string;
  audio_url: string | null;
}

const categoryColors: Record<string, string> = {
  anxiety: 'bg-blue-100 text-blue-700',
  stress: 'bg-green-100 text-green-700',
  sleep: 'bg-indigo-100 text-indigo-700',
  focus: 'bg-orange-100 text-orange-700',
  mindfulness: 'bg-teal-100 text-teal-700',
};

const levelColors: Record<string, string> = {
  beginner: 'bg-emerald-100 text-emerald-700',
  intermediate: 'bg-amber-100 text-amber-700',
  advanced: 'bg-red-100 text-red-700',
};

export default function MeditationsPage() {
  const { user } = useAuth();
  const [meditations, setMeditations] = useState<Meditation[]>([]);
  const [filteredMeditations, setFilteredMeditations] = useState<Meditation[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMeditation, setSelectedMeditation] = useState<Meditation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

  useEffect(() => {
    loadMeditations();
    loadFavorites();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredMeditations(meditations);
    } else if (selectedCategory === 'favorites') {
      setFilteredMeditations(meditations.filter((m) => favorites.has(m.id)));
    } else {
      setFilteredMeditations(meditations.filter((m) => m.category === selectedCategory));
    }
  }, [selectedCategory, meditations, favorites]);

  const loadMeditations = async () => {
    const { data } = await supabase
      .from('meditations')
      .select('*')
      .order('category', { ascending: true });

    if (data) {
      setMeditations(data);
      setFilteredMeditations(data);
    }
  };

  const loadFavorites = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('favorites')
      .select('item_id')
      .eq('user_id', user.id)
      .eq('item_type', 'meditation');

    if (data) {
      setFavorites(new Set(data.map((f) => f.item_id)));
    }
  };

  const toggleFavorite = async (meditationId: string) => {
    if (!user) return;

    if (favorites.has(meditationId)) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('item_type', 'meditation')
        .eq('item_id', meditationId);

      setFavorites((prev) => {
        const newSet = new Set(prev);
        newSet.delete(meditationId);
        return newSet;
      });
    } else {
      await supabase.from('favorites').insert({
        user_id: user.id,
        item_type: 'meditation',
        item_id: meditationId,
      });

      setFavorites((prev) => new Set([...prev, meditationId]));
    }
  };

  const startMeditation = (meditation: Meditation) => {
    setSelectedMeditation(meditation);
    setSessionStartTime(new Date());
    setIsPlaying(false);
  };

  const closeMeditation = async () => {
    if (selectedMeditation && sessionStartTime && user) {
      const duration = Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000 / 60);

      if (duration > 0) {
        await supabase.from('meditation_sessions').insert({
          user_id: user.id,
          meditation_id: selectedMeditation.id,
          duration_minutes: duration,
          completed: duration >= selectedMeditation.duration_minutes * 0.8,
        });
      }
    }

    setSelectedMeditation(null);
    setIsPlaying(false);
    setSessionStartTime(null);
  };

  const categories = [
    { id: 'all', name: 'Todas' },
    { id: 'anxiety', name: 'Ansiedad' },
    { id: 'stress', name: 'Estrés' },
    { id: 'sleep', name: 'Sueño' },
    { id: 'focus', name: 'Concentración' },
    { id: 'mindfulness', name: 'Mindfulness' },
    { id: 'favorites', name: 'Favoritos' },
  ];

  if (selectedMeditation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-blue-900 to-cyan-900 p-8 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          <button
            onClick={closeMeditation}
            className="mb-6 flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
            Cerrar
          </button>

          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-12 text-center">
            <div className="w-32 h-32 mx-auto mb-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center">
              <Play className="w-16 h-16 text-white" />
            </div>

            <h2 className="text-4xl font-bold text-white mb-4">
              {selectedMeditation.title}
            </h2>
            <p className="text-xl text-blue-200 mb-8">
              {selectedMeditation.description}
            </p>

            <div className="flex items-center justify-center gap-6 mb-12 text-white/80">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>{selectedMeditation.duration_minutes} min</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                <span className="capitalize">{selectedMeditation.level}</span>
              </div>
            </div>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-12 py-5 bg-white text-blue-900 rounded-full font-semibold text-lg hover:shadow-2xl transition-all transform hover:scale-105"
            >
              {isPlaying ? (
                <>
                  <Pause className="inline w-6 h-6 mr-2" />
                  Pausar
                </>
              ) : (
                <>
                  <Play className="inline w-6 h-6 mr-2" />
                  Comenzar meditación
                </>
              )}
            </button>

            <p className="mt-8 text-sm text-white/60">
              Encuentra un lugar tranquilo, cierra los ojos y deja que tu mente se relaje
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Meditaciones Guiadas</h1>
          <p className="text-xl text-gray-600">Encuentra paz y claridad mental</p>
        </div>

        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-6 py-3 rounded-full font-medium whitespace-nowrap transition-all ${
                selectedCategory === category.id
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg transform scale-105'
                  : 'bg-white text-gray-700 hover:shadow-md'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMeditations.map((meditation) => (
            <div
              key={meditation.id}
              className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${categoryColors[meditation.category]}`}>
                    {meditation.category}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${levelColors[meditation.level]}`}>
                    {meditation.level}
                  </span>
                </div>
                <button
                  onClick={() => toggleFavorite(meditation.id)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      favorites.has(meditation.id)
                        ? 'fill-red-500 text-red-500'
                        : 'text-gray-400'
                    }`}
                  />
                </button>
              </div>

              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {meditation.title}
              </h3>
              <p className="text-gray-600 mb-4 line-clamp-2">
                {meditation.description}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>{meditation.duration_minutes} min</span>
                </div>
                <button
                  onClick={() => startMeditation(meditation)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full font-medium hover:shadow-lg transition-all"
                >
                  <Play className="w-4 h-4" />
                  Iniciar
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredMeditations.length === 0 && (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">
              No hay meditaciones en esta categoría
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
