import React, { useState, useEffect } from 'react';
import { Play, Square, Save } from 'lucide-react';
import { studyAPI } from '../services/api';

export default function StudyTimer({ topics }) {
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const toggle = () => setIsActive(!isActive);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
  };

  const saveLog = async () => {
    if (!selectedTopic || time < 60) {
      alert("Please select a topic and study for at least 1 minute before saving.");
      return;
    }
    setSaving(true);
    const hours = (time / 3600).toFixed(2);
    try {
      await studyAPI.createLog(parseInt(selectedTopic), parseFloat(hours));
      setTime(0);
      setIsActive(false);
      alert("Study time saved successfully!");
    } catch {
      alert("Failed to save study log");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card p-6 space-y-4">
      <h3 className="font-semibold text-lg">Study Timer</h3>
      
      <div className="text-4xl font-mono text-center py-4 bg-muted rounded-lg text-foreground font-bold tracking-wider">
        {formatTime(time)}
      </div>

      <select 
        className="input"
        value={selectedTopic}
        onChange={e => setSelectedTopic(e.target.value)}
        disabled={isActive}
      >
        <option value="">Select topic to study...</option>
        {topics?.filter(t => !t.completed).map(t => (
          <option key={t.id} value={t.id}>{t.topic}: {t.subtopic}</option>
        ))}
      </select>

      <div className="flex gap-2">
        <button 
          onClick={toggle}
          disabled={!selectedTopic}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium text-white transition-colors ${
            isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600 disabled:opacity-50'
          }`}
        >
          {isActive ? <><Square className="w-4 h-4" /> Stop</> : <><Play className="w-4 h-4" /> Start</>}
        </button>
        
        <button 
          onClick={saveLog}
          disabled={isActive || time < 60 || saving}
          className="flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors"
        >
          <Save className="w-4 h-4" /> Save
        </button>
      </div>
    </div>
  );
}
