import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, ExternalLink } from 'lucide-react';
import { studyAPI } from '../services/api';

export default function PomodoroTimer({ activeTopicId }) {
  const WORK_TIME = 25 * 60; // 25 minutes
  const BREAK_TIME = 5 * 60;  // 5 minutes
  
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isActive, setIsActive] = useState(false);
  const [isWorkSession, setIsWorkSession] = useState(true);
  const [showNotification, setShowNotification] = useState(false);

  const handleTimerComplete = async () => {
    setIsActive(false);
    setShowNotification(true);
    
    // Play a gentle sound
    new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => console.log('Audio disabled'));

    if (isWorkSession) {
      // Log the 25 mins (0.41 hours) automatically if we have a topic selected
      if (activeTopicId) {
        try {
          await studyAPI.createLog(activeTopicId, 25 / 60);
        } catch (error) {
          console.error("Failed to auto-log study time", error);
        }
      }
      setTimeLeft(BREAK_TIME);
      setIsWorkSession(false);
    } else {
      setTimeLeft(WORK_TIME);
      setIsWorkSession(true);
    }
    
    // Hide notification after 5s
    setTimeout(() => setShowNotification(false), 5000);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(isWorkSession ? WORK_TIME : BREAK_TIME);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="bg-card border border-border rounded-xl p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className={`absolute top-0 left-0 w-full h-1 ${isWorkSession ? 'bg-primary' : 'bg-green-500'}`} />
      
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Focus Mode</h3>
          <p className="text-sm text-muted-foreground">
            {isWorkSession ? "Pomodoro Session" : "Brain Break"}
          </p>
        </div>
        {!activeTopicId && isWorkSession && (
          <span className="text-xs px-2 py-1 bg-yellow-500/10 text-yellow-500 rounded-full">
            No topic selected for auto-log
          </span>
        )}
      </div>

      <div className="flex flex-col items-center py-6">
        <div className={`text-6xl font-black mb-6 tracking-tighter ${isWorkSession ? 'text-primary' : 'text-green-500'}`}>
          {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </div>

        <div className="flex gap-4">
          <button
            onClick={toggleTimer}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-colors ${
              isActive 
                ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80' 
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {isActive ? 'Pause' : 'Start Focus'}
          </button>
          
          <button
            onClick={resetTimer}
            className="p-3 bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-colors"
            title="Reset Timer"
          >
            <Square className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showNotification && (
        <div className="absolute top-4 right-4 bg-green-500 text-white text-sm font-medium px-4 py-2 rounded-md shadow-lg animate-in fade-in slide-in-from-top-4">
          {isWorkSession ? 'Time for a break!' : 'Break is over. Back to work!'} 
          {isWorkSession && activeTopicId && ' (Time automatically logged!)'}
        </div>
      )}
    </div>
  );
}
