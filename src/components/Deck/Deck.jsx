import React from 'react';
import Flashcard from '../Flashcard/Flashcard';
import './Deck.css';

const Deck = ({ cards, currentIndex, onNext, onPrev, isFlipped, onFlip, bookmarks, onToggleBookmark, onUpdateCard, onDeleteCard }) => {
    const currentCard = cards[currentIndex];

    if (!currentCard) return <div className="deck-empty">No cards match the current filter.</div>;

    return (
        <div className="deck-container">
            <div className="deck-header">
                <span className="deck-progress">
                    Card {currentIndex + 1} / {cards.length}
                </span>
            </div>

            <div className="deck-card-area">
                <button
                    className="nav-btn prev-btn"
                    onClick={onPrev}
                    disabled={currentIndex === 0}
                    aria-label="Previous Card"
                >
                    ‹
                </button>

                <Flashcard
                    key={currentCard.id}
                    data={currentCard}
                    isFlipped={isFlipped}
                    onFlip={onFlip}
                    isBookmarked={bookmarks.has(currentCard.id)}
                    onToggleBookmark={() => onToggleBookmark(currentCard.id)}
                    onUpdateCard={onUpdateCard}
                    onDeleteCard={onDeleteCard}
                />

                <button
                    className="nav-btn next-btn"
                    onClick={onNext}
                    disabled={currentIndex === cards.length - 1}
                    aria-label="Next Card"
                >
                    ›
                </button>
            </div>

            {/* Mobile only controls might go here if we wanted separate bottoms, 
          but utilizing the nav-btn for now. */}
        </div>
    );
};

export default Deck;
