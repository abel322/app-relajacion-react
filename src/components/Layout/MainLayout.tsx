import { useState } from 'react';
import Sidebar from './Sidebar';
import HomePage from '../Pages/HomePage';
import BreathingPage from '../Pages/BreathingPage';
import MeditationsPage from '../Pages/MeditationsPage';
import SoundsPage from '../Pages/SoundsPage';
import MoodPage from '../Pages/MoodPage';
import DashboardPage from '../Pages/DashboardPage';

export default function MainLayout() {
  const [activeTab, setActiveTab] = useState('home');

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage setActiveTab={setActiveTab} />;
      case 'breathing':
        return <BreathingPage />;
      case 'meditations':
        return <MeditationsPage />;
      case 'sounds':
        return <SoundsPage />;
      case 'mood':
        return <MoodPage />;
      case 'dashboard':
        return <DashboardPage />;
      default:
        return <HomePage setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-y-auto">
        {renderPage()}
      </main>
    </div>
  );
}
