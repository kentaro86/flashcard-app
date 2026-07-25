import React, { useState, useMemo } from 'react';
import Deck from './components/Deck/Deck';
import Controls from './components/Controls/Controls';
import ImportModal from './components/ImportModal/ImportModal';
import { sampleCards } from './data/sampleCards';

import { get, set } from 'idb-keyval';

function App() {
  const [filter, setFilter] = useState('All');
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Initialize with sample/empty, will populate from DB
  const [cards, setCards] = useState(sampleCards);
  const [bookmarks, setBookmarks] = useState(new Set());

  // Load from IndexedDB on Mount
  React.useEffect(() => {
    async function loadData() {
      try {
        const savedCards = await get('flashcards-data');
        const savedBookmarks = await get('flashcards-bookmarks'); // Stored as array

        if (savedCards) setCards(savedCards);
        if (savedBookmarks) setBookmarks(new Set(savedBookmarks));

        setIsDataLoaded(true);
      } catch (err) {
        console.error("Failed to load from DB:", err);
        // Fallback or just proceed with defaults
        setIsDataLoaded(true);
      }
    }
    loadData();
  }, []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);


  // Persistence Effects - Only write if data has been loaded!
  React.useEffect(() => {
    if (isDataLoaded) {
      set('flashcards-data', cards).catch(err => console.error("DB Save Failed", err));
    }
  }, [cards, isDataLoaded]);

  React.useEffect(() => {
    if (isDataLoaded) {
      set('flashcards-bookmarks', [...bookmarks]).catch(err => console.error("DB Save Failed", err));
    }
  }, [bookmarks, isDataLoaded]);

  // Auto-Play State
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(3000); // ms

  // Import State
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Add New Card Logic
  const handleAddCard = () => {
    const newCard = {
      id: Date.now(),
      front_text: "New Question",
      image_prompt: "Answer / Explanation",
      tags: [],
      difficulty: '初級', // Keep internal default but hide from UI
      image: null
    };

    // Add to beginning of array so it shows up first
    setCards(prev => [newCard, ...prev]);
    setCurrentIndex(0); // Jump to new card
    setIsFlipped(false);
  };

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tags = new Set();
    cards.forEach(card => {
      card.tags.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [cards]);

  // Filter cards based on selection
  const visibleCards = useMemo(() => {
    return cards.filter(card => {
      if (filter === 'All') return true;
      if (filter === 'Favorites') return bookmarks.has(card.id);
      if (filter === 'Mastered') return card.isMastered;
      if (filter === 'NotMastered') return !card.isMastered;

      // If not All or Favorites, assume it's a tag filter
      return card.tags.includes(filter);
    });
  }, [cards, filter, bookmarks]);

  // Reset index when filter changes
  React.useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsPlaying(false);
  }, [filter]);

  // Auto-Play State
  // isPlaying and playSpeed were already declared above.
  const [isRandomPlay, setIsRandomPlay] = useState(false); // New state for Random Play mode

  // ...

  // Auto-Play Logic
  React.useEffect(() => {
    let timer;
    if (isPlaying) {
      timer = setTimeout(() => {
        if (isFlipped) {
          // If Back side is showing, move to next card
          setIsFlipped(false);

          if (isRandomPlay) {
            // Pick a pure random index
            const randomIndex = Math.floor(Math.random() * visibleCards.length);
            setCurrentIndex(randomIndex);
          } else {
            // Sequential
            if (currentIndex < visibleCards.length - 1) {
              setCurrentIndex(prev => prev + 1);
            } else {
              // Loop back to start
              setCurrentIndex(0);
            }
          }
        } else {
          // If Front side, flip to back
          setIsFlipped(true);
        }
      }, playSpeed);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, isFlipped, currentIndex, visibleCards.length, playSpeed, isRandomPlay]);

  const toggleBookmark = (id) => {
    setBookmarks(prev => {
      const newBookmarks = new Set(prev);
      if (newBookmarks.has(id)) {
        newBookmarks.delete(id);
      } else {
        newBookmarks.add(id);
      }
      return newBookmarks;
    });
  };

  const handleNext = () => {
    setIsPlaying(false); // Stop auto play on manual interaction
    if (currentIndex < visibleCards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(c => c + 1), 150); // Small delay for better feel if we had exit anims
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(c => c - 1), 150);
    }
  };

  const handleFlip = () => {
    if (!isPlaying) setIsFlipped(!isFlipped);
  };

  const handleShuffle = () => {
    setIsPlaying(false);
    // Fisher-Yates shuffle
    const shuffled = [...cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleSortCards = () => {
    setIsPlaying(false);
    const sorted = [...cards].sort((a, b) => {
      // Sort by first tag if available
      const tagA = a.tags && a.tags.length > 0 ? a.tags[0] : '';
      const tagB = b.tags && b.tags.length > 0 ? b.tags[0] : '';

      if (tagA !== tagB) {
        return tagA.localeCompare(tagB, 'ja'); // Japanese locale sort
      }
      return 0;
    });
    setCards(sorted);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleDeleteCard = (id) => {
    if (window.confirm("このカードを本当に削除しますか？\n(Are you sure you want to delete this card?)")) {
      setCards(prev => prev.filter(c => c.id !== id));
      if (currentIndex >= visibleCards.length - 1 && currentIndex > 0) {
        setCurrentIndex(c => c - 1);
      }
      // If deleting the last card and it was the only one, index 0 is fine (empty deck handled in Deck?)
    }
  };

  const handleImportCards = (newCards) => {
    setCards(prev => [...prev, ...newCards]);
    alert(`Successfully imported ${newCards.length} cards!`);
  };

  const handleUpdateCard = (id, updates) => {
    setCards(prevCards => prevCards.map(card =>
      card.id === id ? { ...card, ...updates } : card
    ));
  };

  // Enhanced Export: JSON including images
  const handleExportBackup = () => {
    // Create a comprehensive backup object
    const backupData = {
      version: 1,
      timestamp: new Date().toISOString(),
      cards: cards,
      bookmarks: [...bookmarks] // Convert Set to Array for JSON
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `FlashMaster_FullBackup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportBackup = (file) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const backupData = JSON.parse(event.target.result);
        if (backupData.cards && Array.isArray(backupData.cards)) {
          setCards(backupData.cards);
          if (backupData.bookmarks) {
            setBookmarks(new Set(backupData.bookmarks));
          }
          alert(`Backup restored successfully! (${backupData.cards.length} cards)`);
          setIsImportOpen(false);
        } else {
          alert("Invalid backup file format.");
        }
      } catch (e) {
        console.error("Import Error", e);
        alert("Failed to parse backup file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <Deck
        cards={visibleCards}
        currentIndex={currentIndex}
        onNext={handleNext}
        onPrev={handlePrev}
        isFlipped={isFlipped}
        onFlip={handleFlip}
        bookmarks={bookmarks}
        onToggleBookmark={toggleBookmark}
        onUpdateCard={handleUpdateCard}
        onDeleteCard={handleDeleteCard}
      />

      <Controls
        onShuffle={handleShuffle}
        onSort={handleSortCards}
        onFilterChange={setFilter}
        currentFilter={filter}
        allTags={allTags} // Pass tags
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        isRandomPlay={isRandomPlay}
        onToggleRandomPlay={() => setIsRandomPlay(!isRandomPlay)}
        playSpeed={playSpeed}
        onSpeedChange={setPlaySpeed}
        onImportClick={() => setIsImportOpen(true)}
        onExportClick={handleExportBackup}
        onAddCard={handleAddCard} // New Add Handler
      />

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportCards}
        onImportBackup={handleImportBackup}
      />
    </>
  );
}

export default App;
