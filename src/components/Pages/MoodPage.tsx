import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Smile, Frown, Meh, TrendingUp, TrendingDown, Calendar } from 'lucide-react';

interface MoodLog {
  id: string;
  mood: number;
  stress_level: number;
  energy_level: number;
  sleep_hours: number;
  notes: string;
  created_at: string;
}

const moodEmojis = ['😢', '😟', '😐', '🙂', '😄'];
const moodLabels = ['Muy mal', 'Mal', 'Normal', 'Bien', 'Excelente'];

export default function MoodPage() {
  const { user } = useAuth();
  const [mood, setMood] = useState(3);
  const [stressLevel, setStressLevel] = useState(3);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [sleepHours, setSleepHours] = useState(7);
  const [notes, setNotes] = useState('');
  const [recentLogs, setRecentLogs] = useState<MoodLog[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadRecentLogs();
  }, []);

  const loadRecentLogs = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('mood_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(7);

    if (data) {
      setRecentLogs(data);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);

    const { error } = await supabase.from('mood_logs').insert({
      user_id: user.id,
      mood,
      stress_level: stressLevel,
      energy_level: energyLevel,
      sleep_hours: sleepHours,
      notes: notes.trim(),
    });

    if (!error) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      setNotes('');
      loadRecentLogs();
    }

    setSaving(false);
  };

  const getAverageMood = () => {
    if (recentLogs.length === 0) return 0;
    const sum = recentLogs.reduce((acc, log) => acc + log.mood, 0);
    return (sum / recentLogs.length).toFixed(1);
  };

  const getMoodTrend = () => {
    if (recentLogs.length < 2) return 'stable';
    const recent = recentLogs.slice(0, 3).reduce((acc, log) => acc + log.mood, 0) / 3;
    const older = recentLogs.slice(3, 6).reduce((acc, log) => acc + log.mood, 0) / 3;

    if (recent > older + 0.5) return 'improving';
    if (recent < older - 0.5) return 'declining';
    return 'stable';
  };

  const trend = getMoodTrend();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Estado de Ánimo</h1>
          <p className="text-xl text-gray-600">Registra cómo te sientes hoy</p>
        </div>

        {recentLogs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
                  <Smile className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Promedio últimos 7 días</p>
                  <p className="text-3xl font-bold text-gray-800">
                    {getAverageMood()} / 5
                  </p>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                {moodLabels[Math.round(parseFloat(getAverageMood())) - 1] || 'Sin datos'}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  trend === 'improving' ? 'bg-green-100' : trend === 'declining' ? 'bg-red-100' : 'bg-gray-100'
                }`}>
                  {trend === 'improving' ? (
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  ) : trend === 'declining' ? (
                    <TrendingDown className="w-6 h-6 text-red-600" />
                  ) : (
                    <Meh className="w-6 h-6 text-gray-600" />
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tendencia</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {trend === 'improving' && 'Mejorando'}
                    {trend === 'declining' && 'Bajando'}
                    {trend === 'stable' && 'Estable'}
                  </p>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                Basado en tus últimos registros
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-4">
                ¿Cómo te sientes hoy?
              </label>
              <div className="flex justify-between gap-4">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMood(value)}
                    className={`flex-1 py-6 rounded-xl text-4xl transition-all ${
                      mood === value
                        ? 'bg-gradient-to-br from-pink-500 to-rose-500 transform scale-110 shadow-xl'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    {moodEmojis[value - 1]}
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-600">
                {moodLabels.map((label, i) => (
                  <span key={i} className="flex-1 text-center">{label}</span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-4">
                Nivel de estrés
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={stressLevel}
                onChange={(e) => setStressLevel(parseInt(e.target.value))}
                className="w-full h-3 bg-gradient-to-r from-green-200 via-yellow-200 to-red-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>Muy bajo</span>
                <span className="font-semibold text-gray-800">{stressLevel} / 5</span>
                <span>Muy alto</span>
              </div>
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-4">
                Nivel de energía
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={energyLevel}
                onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
                className="w-full h-3 bg-gradient-to-r from-red-200 via-yellow-200 to-green-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>Muy bajo</span>
                <span className="font-semibold text-gray-800">{energyLevel} / 5</span>
                <span>Muy alto</span>
              </div>
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-4">
                Horas de sueño
              </label>
              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-lg"
              />
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-4">
                Notas (opcional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="¿Algo que quieras recordar sobre tu día?"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-semibold text-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Guardando...' : saved ? '¡Guardado!' : 'Guardar registro'}
            </button>
          </form>
        </div>

        {recentLogs.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Registros recientes</h2>
            <div className="space-y-4">
              {recentLogs.map((log) => (
                <div key={log.id} className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{moodEmojis[log.mood - 1]}</span>
                      <div>
                        <p className="font-semibold text-gray-800">{moodLabels[log.mood - 1]}</p>
                        <p className="text-sm text-gray-600 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(log.created_at).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-600">
                      <div>Estrés: {log.stress_level}/5</div>
                      <div>Energía: {log.energy_level}/5</div>
                      <div>Sueño: {log.sleep_hours}h</div>
                    </div>
                  </div>
                  {log.notes && (
                    <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded-lg">
                      {log.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
