import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, Clock, Target, Award } from 'lucide-react';

interface Stats {
  totalMeditations: number;
  totalBreathing: number;
  totalMinutes: number;
  averageMood: number;
  currentStreak: number;
  moodHistory: Array<{ date: string; mood: number; stress: number; energy: number }>;
  categoryBreakdown: Array<{ category: string; count: number }>;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalMeditations: 0,
    totalBreathing: 0,
    totalMinutes: 0,
    averageMood: 0,
    currentStreak: 0,
    moodHistory: [],
    categoryBreakdown: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  const loadStats = async () => {
    if (!user) return;

    const [meditationsData, breathingData, moodData] = await Promise.all([
      supabase
        .from('meditation_sessions')
        .select('*, meditations(category)')
        .eq('user_id', user.id)
        .eq('completed', true),
      supabase
        .from('breathing_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('completed', true),
      supabase
        .from('mood_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(30),
    ]);

    const totalMeditations = meditationsData.data?.length || 0;
    const totalBreathing = breathingData.data?.length || 0;
    const totalMinutes =
      (meditationsData.data?.reduce((acc, s) => acc + s.duration_minutes, 0) || 0) +
      Math.floor(
        (breathingData.data?.reduce((acc, s) => acc + s.duration_seconds, 0) || 0) / 60
      );

    const averageMood =
      moodData.data && moodData.data.length > 0
        ? moodData.data.reduce((acc, log) => acc + log.mood, 0) / moodData.data.length
        : 0;

    const moodHistory =
      moodData.data
        ?.slice(0, 14)
        .reverse()
        .map((log) => ({
          date: new Date(log.created_at).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'short',
          }),
          mood: log.mood,
          stress: log.stress_level,
          energy: log.energy_level,
        })) || [];

    const categoryCount: Record<string, number> = {};
    meditationsData.data?.forEach((session: { meditations: { category: string } }) => {
      const category = session.meditations?.category || 'other';
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });

    const categoryBreakdown = Object.entries(categoryCount).map(([category, count]) => ({
      category,
      count,
    }));

    const currentStreak = calculateStreak(moodData.data || []);

    setStats({
      totalMeditations,
      totalBreathing,
      totalMinutes,
      averageMood,
      currentStreak,
      moodHistory,
      categoryBreakdown,
    });

    setLoading(false);
  };

  const calculateStreak = (logs: Array<{ created_at: string }>) => {
    if (logs.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sortedLogs = [...logs].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    for (let i = 0; i < sortedLogs.length; i++) {
      const logDate = new Date(sortedLogs[i].created_at);
      logDate.setHours(0, 0, 0, 0);

      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - streak);

      if (logDate.getTime() === expectedDate.getTime()) {
        streak++;
      } else if (logDate.getTime() < expectedDate.getTime()) {
        break;
      }
    }

    return streak;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-100 flex items-center justify-center">
        <div className="text-2xl text-gray-600">Cargando estadísticas...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Tu Progreso</h1>
          <p className="text-xl text-gray-600">Visualiza tu viaje de bienestar</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Sesiones totales</p>
                <p className="text-3xl font-bold text-gray-800">
                  {stats.totalMeditations + stats.totalBreathing}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Minutos practicados</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalMinutes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Estado promedio</p>
                <p className="text-3xl font-bold text-gray-800">
                  {stats.averageMood.toFixed(1)}/5
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Racha actual</p>
                <p className="text-3xl font-bold text-gray-800">{stats.currentStreak} días</p>
              </div>
            </div>
          </div>
        </div>

        {stats.moodHistory.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Evolución de tu Estado de Ánimo
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.moodHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="mood"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  name="Estado de ánimo"
                />
                <Line
                  type="monotone"
                  dataKey="stress"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Estrés"
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Energía"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {stats.categoryBreakdown.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Meditaciones por Categoría
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.categoryBreakdown}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => entry.category}
                  >
                    {stats.categoryBreakdown.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Actividad Semanal</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  { name: 'Meditaciones', value: stats.totalMeditations },
                  { name: 'Respiración', value: stats.totalBreathing },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {stats.totalMeditations + stats.totalBreathing === 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center mt-8">
            <p className="text-2xl text-gray-600 mb-4">
              Aún no tienes estadísticas
            </p>
            <p className="text-gray-500">
              Comienza a usar la app para ver tu progreso aquí
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
