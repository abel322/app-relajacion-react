import { Home, Wind, Music, Heart, BarChart3, Headphones, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { signOut } = useAuth();

  const menuItems = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'breathing', label: 'Respiración', icon: Wind },
    { id: 'meditations', label: 'Meditaciones', icon: Sparkles },
    { id: 'sounds', label: 'Sonidos', icon: Headphones },
    { id: 'mood', label: 'Estado de Ánimo', icon: Heart },
    { id: 'dashboard', label: 'Progreso', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-600 to-green-600 text-white flex flex-col">
      <div className="p-6 border-b border-white/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Music className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Calma</h1>
            <p className="text-sm text-white/80">Tu espacio de paz</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    activeTab === item.id
                      ? 'bg-white text-blue-600 shadow-lg'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-white/20">
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white hover:bg-white/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
