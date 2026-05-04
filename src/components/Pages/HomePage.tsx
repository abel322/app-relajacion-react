import { Wind, Sparkles, Headphones, Heart, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface HomePageProps {
  setActiveTab: (tab: string) => void;
}

export default function HomePage({ setActiveTab }: HomePageProps) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<{ full_name: string } | null>(null);
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalMinutes: 0,
    streak: 0,
  });

  useEffect(() => {
    if (user) {
      loadProfile();
      loadStats();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
    }
  };

  const loadStats = async () => {
    if (!user) return;

    const { data: sessions } = await supabase
      .from('meditation_sessions')
      .select('duration_minutes, completed')
      .eq('user_id', user.id)
      .eq('completed', true);

    const { data: breathing } = await supabase
      .from('breathing_sessions')
      .select('duration_seconds, completed')
      .eq('user_id', user.id)
      .eq('completed', true);

    const totalSessions = (sessions?.length || 0) + (breathing?.length || 0);
    const totalMinutes = (sessions?.reduce((acc, s) => acc + s.duration_minutes, 0) || 0) +
      Math.floor((breathing?.reduce((acc, b) => acc + b.duration_seconds, 0) || 0) / 60);

    setStats({
      totalSessions,
      totalMinutes,
      streak: Math.min(totalSessions, 7),
    });
  };

  const quickActions = [
    {
      id: 'breathing',
      title: 'Respiración Guiada',
      description: 'Técnicas para calmar tu mente',
      icon: Wind,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'meditations',
      title: 'Meditaciones',
      description: 'Encuentra paz interior',
      icon: Sparkles,
      color: 'from-green-500 to-emerald-500',
    },
    {
      id: 'sounds',
      title: 'Sonidos Relajantes',
      description: 'Ambiente tranquilo',
      icon: Headphones,
      color: 'from-blue-500 to-blue-600',
    },
    {
      id: 'mood',
      title: 'Registrar Estado',
      description: 'Cómo te sientes hoy',
      icon: Heart,
      color: 'from-pink-500 to-rose-500',
    },
  ];

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Hola, {profile?.full_name || 'Usuario'}
          </h1>
          <p className="text-xl text-gray-600">
            ¿Cómo quieres relajarte hoy?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Sesiones completadas</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalSessions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Minutos de práctica</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalMinutes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Heart className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Racha diaria</p>
                <p className="text-2xl font-bold text-gray-800">{stats.streak} días</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Acciones Rápidas</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => setActiveTab(action.id)}
                className="bg-white rounded-2xl shadow-lg p-8 text-left hover:shadow-xl transition-all transform hover:-translate-y-1"
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${action.color} rounded-2xl flex items-center justify-center mb-4`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{action.title}</h3>
                <p className="text-gray-600">{action.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
