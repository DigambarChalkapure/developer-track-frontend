import React, { useEffect, useState } from 'react';
import { progressAPI, topicsAPI } from '../services/api';
import ProgressBar from '../components/ProgressBar';
import PomodoroTimer from '../components/PomodoroTimer';
import { BookOpen, Trophy, Clock, Target } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTopicId, setActiveTopicId] = useState('');

  useEffect(() => {
    Promise.all([
      progressAPI.getProgress(),
      topicsAPI.getTopics()
    ]).then(([progressRes, topicsRes]) => {
      setStats(progressRes.data);
      setTopics(topicsRes.data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Track your progress to Full Stack Developer.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6 flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Trophy className="w-16 h-16 text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">Overall Progress</p>
          <h2 className="text-3xl font-bold">{stats.percentage}%</h2>
          <ProgressBar percentage={stats.percentage} />
        </div>
        
        <div className="card p-6 flex flex-col gap-2">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Topics Completed</p>
              <h2 className="text-3xl font-bold">{stats.completed}</h2>
            </div>
            <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-auto">Out of {stats.total} total</p>
        </div>

        <div className="card p-6 flex flex-col gap-2">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Topics Remaining</p>
              <h2 className="text-3xl font-bold">{stats.remaining}</h2>
            </div>
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-auto">Keep pushing forward!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold">Smart Recommendations</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {topics.filter(t => !t.completed).slice(0, 4).map(topic => (
              <div key={topic.id} className="card p-5 hover:border-primary transition-colors">
                <div className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">{topic.category}</div>
                <h3 className="font-bold text-foreground mb-2">{topic.subtopic}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="w-4 h-4" /> ~{topic.estimated_hours}h estimated
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card p-4">
            <h3 className="font-semibold mb-2 text-foreground">Focus Topic</h3>
            <select 
              className="w-full p-2 rounded-md bg-background border border-input text-foreground focus:ring-2 focus:ring-primary"
              value={activeTopicId}
              onChange={e => setActiveTopicId(e.target.value)}
            >
              <option value="">Select topic to study...</option>
              {topics?.filter(t => !t.completed).map(t => (
                <option key={t.id} value={t.id}>{t.topic}: {t.subtopic}</option>
              ))}
            </select>
          </div>
          <PomodoroTimer activeTopicId={activeTopicId ? parseInt(activeTopicId) : null} />
        </div>
      </div>
    </div>
  );
}
