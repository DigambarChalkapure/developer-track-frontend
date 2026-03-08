import React, { useMemo } from 'react';
import TopicCard from './TopicCard';

export default function TopicList({ topics, onUpdateTopic }) {
  // Group by category
  const grouped = useMemo(() => {
    return topics.reduce((acc, topic) => {
      if (!acc[topic.category]) acc[topic.category] = [];
      acc[topic.category].push(topic);
      return acc;
    }, {});
  }, [topics]);

  return (
    <div className="space-y-8">
      {Object.entries(grouped).map(([category, catsTopics]) => (
        <div key={category} className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h2 className="text-xl font-bold text-foreground">{category}</h2>
            <span className="text-sm font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
              {catsTopics.filter(t => t.completed).length}/{catsTopics.length} Completed
            </span>
          </div>
          
          <div className="grid gap-3">
            {catsTopics.map(topic => (
              <TopicCard 
                key={topic.id} 
                topic={topic} 
                onUpdate={onUpdateTopic} 
              />
            ))}
          </div>
        </div>
      ))}
      
      {Object.keys(grouped).length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No topics found matching your criteria.
        </div>
      )}
    </div>
  );
}
