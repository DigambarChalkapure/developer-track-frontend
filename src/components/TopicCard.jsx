import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Clock, MessageSquare, ChevronDown, ChevronUp, Brain, Award, Plus } from 'lucide-react';
import { topicsAPI, flashcardsAPI, questsAPI } from '../services/api';

export default function TopicCard({ topic, onUpdate }) {
  const [expanded, setExpanded] = useState(false);
  const [notes, setNotes] = useState(topic.notes || '');
  const [feynmanReflection, setFeynmanReflection] = useState(topic.feynman_reflection || '');
  const [saving, setSaving] = useState(false);
  
  // Flashcard creation state
  const [showFlashcardForm, setShowFlashcardForm] = useState(false);
  const [fcQuestion, setFcQuestion] = useState('');
  const [fcAnswer, setFcAnswer] = useState('');
  const [fcStatus, setFcStatus] = useState('');
  
  // Quests state
  const [questCompleted, setQuestCompleted] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (topic.completed && !questCompleted) {
      // If marked complete, try to auto-complete the quest in background
      questsAPI.complete(topic.id)
        .then(() => setQuestCompleted(true))
        .catch(() => {});
    }
  }, [topic.completed, topic.id]);

  const toggleComplete = async (e) => {
    e.stopPropagation();
    try {
      await topicsAPI.updateTopic(topic.id, { completed: !topic.completed });
      onUpdate(topic.id, { ...topic, completed: !topic.completed });
    } catch (err) {
      console.error("Failed to update topic", err);
    }
  };

  const saveNotes = async () => {
    setSaving(true);
    try {
      await topicsAPI.updateTopic(topic.id, { 
        notes: notes,
        feynman_reflection: feynmanReflection 
      });
      onUpdate(topic.id, { ...topic, notes, feynman_reflection: feynmanReflection });
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateFlashcard = async () => {
    if (!fcQuestion || !fcAnswer) return;
    setFcStatus('saving');
    try {
      await flashcardsAPI.create(topic.id, fcQuestion, fcAnswer);
      setFcStatus('success');
      setFcQuestion('');
      setFcAnswer('');
      setTimeout(() => {
        setFcStatus('');
        setShowFlashcardForm(false);
      }, 2000);
    } catch {
      setFcStatus('error');
    }
  };

  return (
    <div className={`card overflow-hidden transition-all ${topic.completed ? 'opacity-80' : ''}`}>
      <div 
        className={`p-4 cursor-pointer flex items-center gap-4 hover:bg-muted/50 ${expanded ? 'bg-muted/30 border-b border-border' : ''}`}
        onClick={() => setExpanded(!expanded)}
      >
        <button 
          onClick={toggleComplete}
          className={`shrink-0 transition-colors ${topic.completed ? 'text-green-500' : 'text-muted-foreground hover:text-primary'}`}
        >
          {topic.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className={`font-semibold truncate ${topic.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
              {topic.subtopic}
            </h4>
            {topic.completed && questCompleted && (
              <span title="Quest Completed! +XP Earned">
                <Award className="w-4 h-4 text-yellow-500" />
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {topic.estimated_hours}h</span>
            <span className={`px-2 py-0.5 rounded-full capitalize ${
              topic.difficulty === 'hard' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 
              topic.difficulty === 'easy' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
              'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }`}>
              {topic.difficulty}
            </span>
          </div>
        </div>
        
        <div className="shrink-0 text-muted-foreground flex items-center gap-2">
          {expanded ? <ChevronUp className="w-5 h-5"/> : <ChevronDown className="w-5 h-5"/>}
        </div>
      </div>

      {expanded && (
        <div className="p-4 bg-background animate-fade-in space-y-6">
          
          {/* Learning Subpoints & Interview Prep */}
          {(topic.subpoints?.length > 0 || topic.interview_explanation) && (
            <div className="space-y-4">
              {topic.subpoints?.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-foreground mb-2">Key Concepts</h5>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                    {topic.subpoints.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {topic.interview_explanation && (
                <div>
                  <h5 className="text-sm font-semibold text-foreground mb-2">Interview Context</h5>
                  <p className="text-sm text-muted-foreground bg-primary/5 p-3 rounded-md border border-primary/10">
                    {topic.interview_explanation}
                  </p>
                </div>
              )}

              {topic.interview_questions?.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-foreground mb-2">Sample Interview Questions</h5>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                    {topic.interview_questions.map((q, idx) => (
                      <li key={idx} className="italic">"{q}"</li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div className="h-px bg-border mt-6 mb-2" />
            </div>
          )}

          {/* Feynman Reflection Journal */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
              <Brain className="w-4 h-4 text-primary" /> Feynman Reflection Journal
            </label>
            <p className="text-xs text-muted-foreground mb-3">Explain what you learned in 2 sentences, simply enough that a non-technical friend could understand it.</p>
            <textarea 
              className="input min-h-[80px] resize-y py-3 border-primary/30 focus:border-primary"
              placeholder="If I were to explain this to a 5-year-old..."
              value={feynmanReflection}
              onChange={e => setFeynmanReflection(e.target.value)}
            />
          </div>

          <div className="h-px bg-border my-4" />

          {/* Standard Notes */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <MessageSquare className="w-4 h-4" /> Scratch Notes & Links
            </label>
            <textarea 
              className="input min-h-[80px] resize-y py-3"
              placeholder="Add your study notes, links, or questions here..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
            
            {/* Flashcard Button / Form */}
            <div className="w-full sm:w-auto">
              {!showFlashcardForm ? (
                <button 
                  onClick={() => setShowFlashcardForm(true)}
                  className="text-primary text-sm font-medium flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-4 h-4" /> Create Flashcard
                </button>
              ) : (
                <div className="bg-card border border-border p-3 rounded-lg space-y-3 w-full sm:w-80 animate-fade-in shadow-sm">
                  <input 
                    type="text" 
                    placeholder="Question (e.g. What does API stand for?)" 
                    className="input text-sm py-1.5"
                    value={fcQuestion}
                    onChange={e => setFcQuestion(e.target.value)}
                  />
                  <input 
                    type="text" 
                    placeholder="Answer" 
                    className="input text-sm py-1.5"
                    value={fcAnswer}
                    onChange={e => setFcAnswer(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button 
                      onClick={handleCreateFlashcard}
                      disabled={fcStatus === 'saving' || !fcQuestion || !fcAnswer}
                      className="btn-primary text-xs py-1 px-3"
                    >
                      {fcStatus === 'saving' ? '...' : fcStatus === 'success' ? 'Added!' : 'Save Card'}
                    </button>
                    <button 
                      onClick={() => setShowFlashcardForm(false)}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={saveNotes}
              disabled={saving || (notes === (topic.notes || '') && feynmanReflection === (topic.feynman_reflection || ''))}
              className="btn-primary"
            >
              {saving ? 'Saving...' : 'Save Drafts'}
            </button>

          </div>
        </div>
      )}
    </div>
  );
}
