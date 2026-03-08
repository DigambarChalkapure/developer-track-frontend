import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ReactFlow, 
  MiniMap, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState, 
  MarkerType 
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { topicsAPI } from '../services/api';
import { ArrowLeft } from 'lucide-react';

export default function TopicVisualization() {
  const navigate = useNavigate();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopicData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchTopicData = async () => {
    try {
      setLoading(true);
      const res = await topicsAPI.getTopics();
      const rawTopics = res.data;
      
      generateGraphElements(rawTopics);
    } catch (error) {
      console.error("Failed to load topic network:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateGraphElements = (topics) => {
    const categories = [...new Set(topics.map(t => t.category))];
    
    let initialNodes = [];
    let initialEdges = [];

    // Layout configuration
    const CATEGORY_Y = 100;
    const TOPIC_SPACING_X = 250;
    const TOPIC_SPACING_Y = 150;
    
    // Create root node
    initialNodes.push({
      id: 'root',
      type: 'input',
      data: { label: 'Developer Roadmap' },
      position: { x: (categories.length * TOPIC_SPACING_X) / 2, y: 0 },
      style: { 
        backgroundColor: '#1e293b', 
        color: '#f8fafc', 
        borderColor: '#3b82f6',
        fontWeight: 'bold',
        padding: '10px 20px',
        borderRadius: '8px'
      }
    });

    categories.forEach((cat, catIndex) => {
      const catId = `cat-${cat}`;
      const catX = (catIndex + 0.5) * TOPIC_SPACING_X;

      // Category Nodes
      initialNodes.push({
        id: catId,
        data: { label: cat },
        position: { x: catX, y: CATEGORY_Y },
        style: { 
          backgroundColor: '#334155', 
          color: '#e2e8f0',
          borderColor: '#64748b',
          fontWeight: 'bold',
          borderRadius: '20px'
        }
      });

      // Edge from root to category
      initialEdges.push({
        id: `e-root-${catId}`,
        source: 'root',
        target: catId,
        animated: true,
        style: { stroke: '#64748b' }
      });

      // Filter subtopics for this category
      const subtopics = topics.filter(t => t.category === cat);
      
      // We will group by 'topic' within the category
      const mainTopics = [...new Set(subtopics.map(t => t.topic))];
      
      mainTopics.forEach((mt, mtIndex) => {
        const mtId = `mt-${cat}-${mt}`;
        const mtY = CATEGORY_Y + TOPIC_SPACING_Y + (mtIndex * TOPIC_SPACING_Y * 1.5);
        
        // Topic Nodes (e.g. "React", "Next.js")
        initialNodes.push({
          id: mtId,
          data: { label: mt },
          position: { x: catX, y: mtY },
          style: { 
            backgroundColor: '#0f172a', 
            color: '#38bdf8',
            borderColor: '#0284c7',
            width: 150
          }
        });

        // If it is the first topic, connect to category. Else connect to previous topic
        if (mtIndex === 0) {
          initialEdges.push({
            id: `e-${catId}-${mtId}`,
            source: catId,
            target: mtId,
            markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
            style: { stroke: '#94a3b8' }
          });
        } else {
          const prevMtId = `mt-${cat}-${mainTopics[mtIndex - 1]}`;
          initialEdges.push({
            id: `e-${prevMtId}-${mtId}`,
            source: prevMtId,
            target: mtId,
            markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
            style: { stroke: '#94a3b8' }
          });
        }

        // Specific subtopics (e.g. "Hooks", "Routing") connected horizontally to the main topic
        const specificSubtopics = subtopics.filter(t => t.topic === mt);
        
        specificSubtopics.forEach((st, stIndex) => {
          const stId = `st-${st.id}`;
          const isLeft = stIndex % 2 === 0;
          const xOffset = isLeft ? -180 : 180;
          const yOffset = Math.floor(stIndex / 2) * 60;
          
          initialNodes.push({
            id: stId,
            type: 'default',
            data: { label: st.subtopic },
            position: { x: catX + xOffset, y: mtY + yOffset },
            style: { 
              backgroundColor: st.completed ? '#064e3b' : '#1e293b', 
              color: st.completed ? '#34d399' : '#cbd5e1',
              borderColor: st.completed ? '#10b981' : '#475569',
              fontSize: '12px'
            }
          });

          initialEdges.push({
            id: `e-${mtId}-${stId}`,
            source: mtId,
            target: stId,
            animated: !st.completed,
            style: { stroke: st.completed ? '#10b981' : '#475569', strokeDasharray: st.completed ? 'none' : '5,5' }
          });
        });

      });
    });

    setNodes(initialNodes);
    setEdges(initialEdges);
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Generating visualization framework...</div>;

  return (
    <div className="h-[calc(100vh-8rem)] w-full flex flex-col space-y-4">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/roadmap')}
          className="p-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Topic Visualization</h1>
          <p className="text-muted-foreground text-sm">Interactive view of your learning journey connections.</p>
        </div>
      </div>

      <div className="flex-1 border border-border rounded-xl overflow-hidden bg-background">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          attributionPosition="bottom-right"
        >
          <Controls className="bg-card border-border fill-foreground" />
          <MiniMap 
            nodeColor={(n) => {
              if (n.style?.backgroundColor) return n.style.backgroundColor;
              return '#475569';
            }}
            className="bg-card border-border"
            maskColor="rgba(15, 23, 42, 0.7)"
          />
          <Background color="#334155" gap={20} />
        </ReactFlow>
      </div>
    </div>
  );
}
