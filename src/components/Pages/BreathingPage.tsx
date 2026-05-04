import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

type BreathingTechnique = '4-7-8' | 'box' | 'deep';

interface Technique {
  id: BreathingTechnique;
  name: string;
  description: string;
  phases: { name: string; duration: number; instruction: string }[];
}

const techniques: Technique[] = [
  {
    id: '4-7-8',
    name: 'Respiración 4-7-8',
    description: 'Técnica calmante para reducir ansiedad',
    phases: [
      { name: 'Inhala', duration: 4, instruction: 'Inhala profundamente por la nariz' },
      { name: 'Sostén', duration: 7, instruction: 'Mantén el aire en tus pulmones' },
      { name: 'Exhala', duration: 8, instruction: 'Exhala lentamente por la boca' },
    ],
  },
  {
    id: 'box',
    name: 'Respiración Cuadrada',
    description: 'Equilibra tu sistema nervioso',
    phases: [
      { name: 'Inhala', duration: 4, instruction: 'Inhala profundamente' },
      { name: 'Sostén', duration: 4, instruction: 'Mantén el aire' },
      { name: 'Exhala', duration: 4, instruction: 'Exhala completamente' },
      { name: 'Pausa', duration: 4, instruction: 'Pausa antes de repetir' },
    ],
  },
  {
    id: 'deep',
    name: 'Respiración Profunda',
    description: 'Simple y efectiva para relajación rápida',
    phases: [
      { name: 'Inhala', duration: 5, instruction: 'Inhala profundo y lento' },
      { name: 'Exhala', duration: 5, instruction: 'Exhala lentamente' },
    ],
  },
];

export default function BreathingPage() {
  const { user } = useAuth();
  const [selectedTechnique, setSelectedTechnique] = useState<Technique>(techniques[0]);
  const [isActive, setIsActive] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(selectedTechnique.phases[0].duration);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [completedCycles, setCompletedCycles] = useState(0);

  useEffect(() => {
    let interval: number | undefined;

    if (isActive) {
      interval = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            const nextPhaseIndex = (currentPhaseIndex + 1) % selectedTechnique.phases.length;
            setCurrentPhaseIndex(nextPhaseIndex);

            if (nextPhaseIndex === 0) {
              setCompletedCycles((c) => c + 1);
            }

            return selectedTechnique.phases[nextPhaseIndex].duration;
          }
          return prev - 1;
        });
        setTotalSeconds((t) => t + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, currentPhaseIndex, selectedTechnique]);

  const handleStart = () => {
    setIsActive(true);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = async () => {
    setIsActive(false);
    setCurrentPhaseIndex(0);
    setSecondsLeft(selectedTechnique.phases[0].duration);

    if (totalSeconds > 0 && user) {
      await supabase.from('breathing_sessions').insert({
        user_id: user.id,
        technique: selectedTechnique.id,
        duration_seconds: totalSeconds,
        completed: completedCycles >= 3,
      });
    }

    setTotalSeconds(0);
    setCompletedCycles(0);
  };

  const handleTechniqueChange = (technique: Technique) => {
    setIsActive(false);
    setSelectedTechnique(technique);
    setCurrentPhaseIndex(0);
    setSecondsLeft(technique.phases[0].duration);
    setTotalSeconds(0);
    setCompletedCycles(0);
  };

  const currentPhase = selectedTechnique.phases[currentPhaseIndex];
  const progress = ((currentPhase.duration - secondsLeft) / currentPhase.duration) * 100;

  const getCircleSize = () => {
    if (currentPhase.name === 'Inhala') {
      return 100 + (progress * 1.2);
    } else if (currentPhase.name === 'Exhala') {
      return 220 - (progress * 1.2);
    }
    return 220;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Respiración Guiada</h1>
          <p className="text-xl text-gray-600">Encuentra tu calma interior</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {techniques.map((technique) => (
            <button
              key={technique.id}
              onClick={() => handleTechniqueChange(technique)}
              className={`p-6 rounded-xl text-left transition-all ${
                selectedTechnique.id === technique.id
                  ? 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-xl transform scale-105'
                  : 'bg-white text-gray-800 hover:shadow-lg'
              }`}
            >
              <h3 className="text-xl font-bold mb-2">{technique.name}</h3>
              <p className={selectedTechnique.id === technique.id ? 'text-blue-100' : 'text-gray-600'}>
                {technique.description}
              </p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-12">
          <div className="flex flex-col items-center">
            <div className="relative w-96 h-96 flex items-center justify-center mb-8">
              <div
                className="absolute rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 transition-all duration-1000 ease-in-out"
                style={{
                  width: `${getCircleSize()}px`,
                  height: `${getCircleSize()}px`,
                  opacity: 0.3,
                }}
              />
              <div
                className="absolute rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 transition-all duration-1000 ease-in-out shadow-2xl"
                style={{
                  width: `${getCircleSize() * 0.7}px`,
                  height: `${getCircleSize() * 0.7}px`,
                }}
              />
              <div className="absolute text-center z-10">
                <p className="text-6xl font-bold text-white mb-2">{secondsLeft}</p>
                <p className="text-2xl font-semibold text-white">{currentPhase.name}</p>
              </div>
            </div>

            <div className="text-center mb-8">
              <p className="text-2xl text-gray-700 font-medium mb-4">
                {currentPhase.instruction}
              </p>
              <div className="flex gap-6 text-sm text-gray-600">
                <div>
                  <span className="font-semibold">Ciclos: </span>
                  {completedCycles}
                </div>
                <div>
                  <span className="font-semibold">Tiempo: </span>
                  {Math.floor(totalSeconds / 60)}:{(totalSeconds % 60).toString().padStart(2, '0')}
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              {!isActive ? (
                <button
                  onClick={handleStart}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full font-semibold text-lg hover:shadow-xl transition-all transform hover:scale-105"
                >
                  <Play className="w-6 h-6" />
                  Comenzar
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-full font-semibold text-lg hover:shadow-xl transition-all"
                >
                  <Pause className="w-6 h-6" />
                  Pausar
                </button>
              )}
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-8 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-full font-semibold text-lg hover:shadow-lg transition-all"
              >
                <RotateCcw className="w-6 h-6" />
                Reiniciar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
