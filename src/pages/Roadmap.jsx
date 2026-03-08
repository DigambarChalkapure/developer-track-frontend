import React, { useState, useEffect, useMemo } from 'react';
import { topicsAPI } from '../services/api';
import TopicList from '../components/TopicList';
import CategoryFilter from '../components/CategoryFilter';
import SearchBar from '../components/SearchBar';
import { Download, Upload, Network } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Roadmap() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const res = await topicsAPI.getTopics();
      setTopics(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTopic = (id, updatedTopic) => {
    setTopics(prev => prev.map(t => t.id === id ? updatedTopic : t));
  };

  const categories = useMemo(() => {
    const cats = new Set(topics.map(t => t.category));
    return Array.from(cats);
  }, [topics]);

  const filteredTopics = useMemo(() => {
    return topics.filter(t => {
      const matchSearch = t.subtopic.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.topic.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = selectedCategory ? t.category === selectedCategory : true;
      return matchSearch && matchCategory;
    });
  }, [topics, searchQuery, selectedCategory]);

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(topics));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "dev-tracker-export.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  if (loading) return <div>Loading roadmap...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Roadmap</h1>
          <p className="text-muted-foreground mt-1">Master the skills to become a Full Stack Cloud Engineer.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => navigate('/roadmap/visualize')}
            className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Network className="w-4 h-4" /> Visualize
          </button>
          <button 
            onClick={exportData}
            className="flex items-center gap-2 px-3 py-2 bg-card border border-border rounded-md text-sm font-medium hover:bg-muted transition-colors"
          >
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 sticky top-0 bg-background/95 backdrop-blur z-10 py-4 border-b border-border border-b-transparent">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        <CategoryFilter 
          categories={categories} 
          selected={selectedCategory} 
          onChange={setSelectedCategory} 
        />
      </div>

      <div className="pt-2">
        <TopicList topics={filteredTopics} onUpdateTopic={handleUpdateTopic} />
      </div>
    </div>
  );
}
