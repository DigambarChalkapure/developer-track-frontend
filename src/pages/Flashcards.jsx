import React, { useState, useEffect } from 'react';
import { flashcardsAPI } from '../services/api';
import { Brain, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function Flashcards() {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDueCards();
  }, []);

  const fetchDueCards = async () => {
    try {
      setLoading(true);
      const res = await flashcardsAPI.getDue();
      setCards(res.data);
    } catch (error) {
      console.error("Failed to load flashcards", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (quality) => {
    const currentCard = cards[currentIndex];
    try {
      await flashcardsAPI.review(currentCard.id, quality);
      
      // Move to next card
      setIsFlipped(false);
      setTimeout(() => {
        if (currentIndex < cards.length - 1) {
          setCurrentIndex(c => c + 1);
        } else {
          // Finished all cards in queue
          setCards([]);
          setCurrentIndex(0);
        }
      }, 300); // Wait for flip animation to reset
      
    } catch (error) {
      console.error("Failed to submit review", error);
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading flashcards...</div>;

  if (cards.length === 0 || currentIndex >= cards.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
        <div className="w-24 h-24 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center">
          <CheckCircle className="w-12 h-12" />
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">You're all caught up!</h2>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
            You have reviewed all your due flashcards for today. Great job building that long-term memory!
          </p>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Brain className="w-8 h-8 text-primary" /> Daily Review
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Spaced repetition for long-term retention.</p>
        </div>
        <div className="text-sm font-medium bg-secondary text-secondary-foreground px-3 py-1 rounded-full flex items-center gap-2">
          <Clock className="w-4 h-4" /> {currentIndex + 1} / {cards.length} Due
        </div>
      </div>

      {/* Flashcard Container */}
      <div 
        className="relative w-full aspect-[3/2] perspective-[1000px] cursor-pointer group"
        onClick={() => setIsFlipped(true)}
      >
        <div className={`w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front */}
          <div className="absolute inset-0 backface-hidden bg-card border border-border rounded-2xl p-8 flex flex-col justify-center items-center text-center shadow-sm">
            <div className="text-sm text-primary font-medium mb-6 uppercase tracking-wider">Question</div>
            <h2 className="text-2xl font-semibold text-foreground">{currentCard.question}</h2>
            {!isFlipped && (
              <p className="absolute bottom-6 text-sm text-muted-foreground animate-pulse">
                Click to reveal answer
              </p>
            )}
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-primary/5 border border-primary/20 rounded-2xl p-8 flex flex-col justify-center items-center text-center shadow-sm overflow-y-auto">
            <div className="text-sm text-primary font-medium mb-6 uppercase tracking-wider">Answer</div>
            <p className="text-xl text-foreground mb-12">{currentCard.answer}</p>
            
            <div className="absolute bottom-6 w-full px-8 flex justify-center">
               {/* Click handlers are bound below to outer buttons, but we need text here */}
               <p className="text-sm text-muted-foreground font-medium">How well did you know this?</p>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Buttons */}
      <div className={`transition-opacity duration-300 ${isFlipped ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="grid grid-cols-4 gap-4">
          <button 
            onClick={(e) => { e.stopPropagation(); handleReview(1); }}
            className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-center transition-colors"
          >
            <div className="font-bold mb-1">Again</div>
            <div className="text-xs opacity-80">&lt; 10s</div>
          </button>
          
          <button 
            onClick={(e) => { e.stopPropagation(); handleReview(3); }}
            className="p-4 rounded-xl border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 text-center transition-colors"
          >
            <div className="font-bold mb-1">Hard</div>
            <div className="text-xs opacity-80">1 - 2d</div>
          </button>
          
          <button 
            onClick={(e) => { e.stopPropagation(); handleReview(4); }}
            className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-center transition-colors"
          >
            <div className="font-bold mb-1">Good</div>
            <div className="text-xs opacity-80">2 - 4d</div>
          </button>
          
          <button 
            onClick={(e) => { e.stopPropagation(); handleReview(5); }}
            className="p-4 rounded-xl border border-green-500/30 bg-green-500/10 hover:bg-green-500/20 text-green-500 text-center transition-colors"
          >
            <div className="font-bold mb-1">Easy</div>
            <div className="text-xs opacity-80">&gt; 5d</div>
          </button>
        </div>
      </div>
      
      {/* Required CSS for 3D flip (if Tailwind plugins are missing) */}
      <style>{`
        .perspective-[1000px] { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
