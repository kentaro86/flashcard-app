import React, { useState } from 'react';
import './Controls.css';

const Controls = ({
    onShuffle,
    onSort,
    onFilterChange,
    currentFilter,
    allTags = [], // Receive tags
    isPlaying,
    onTogglePlay,
    isRandomPlay,
    onToggleRandomPlay,
    playSpeed,
    onSpeedChange,
    onImportClick,
    onExportClick,
    onAddCard
}) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="controls-container">
            <div className="controls-main">
                <button className="control-btn add-btn" onClick={onAddCard} aria-label="Add New Card">
                    ➕ Add
                </button>

                <button className="control-btn shuffle-btn" onClick={onShuffle} aria-label="Shuffle Cards">
                    🔀 Shuffle
                </button>

                <button className="control-btn sort-btn" onClick={onSort} aria-label="Sort Cards">
                    🔃 Sort
                </button>

                <button
                    className={`control-btn play-btn ${isPlaying ? 'active-play' : ''}`}
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? "Pause Auto Play" : "Start Auto Play"}
                >
                    {isPlaying ? '⏸ Pause' : '▶ Play'}
                </button>

                <button className={`control-btn filter-toggle ${isOpen ? 'active' : ''}`} onClick={() => setIsOpen(!isOpen)}>
                    ⚙️ Menu
                </button>
            </div>

            <div className={`filter-panel ${isOpen ? 'open' : ''}`}>
                <div className="filter-group">
                    <span className="filter-label">Status</span>
                    <div className="filter-options">
                        <button
                            className={`filter-chip ${currentFilter === 'All' ? 'selected' : ''}`}
                            onClick={() => onFilterChange('All')}
                        >
                            All
                        </button>
                        <button
                            className={`filter-chip ${currentFilter === 'Favorites' ? 'selected' : ''}`}
                            onClick={() => onFilterChange('Favorites')}
                        >
                            Favorites
                        </button>
                        <button
                            className={`filter-chip ${currentFilter === 'Mastered' ? 'selected' : ''}`}
                            onClick={() => onFilterChange('Mastered')}
                        >
                            ✓ Done
                        </button>
                        <button
                            className={`filter-chip ${currentFilter === 'NotMastered' ? 'selected' : ''}`}
                            onClick={() => onFilterChange('NotMastered')}
                        >
                            ○ Todo
                        </button>
                    </div>
                </div>

                <div className="filter-group">
                    <span className="filter-label">Actions</span>
                    <div className="filter-options action-options">
                        <button className="filter-chip action-chip" onClick={onImportClick}>Import</button>
                        <button className="filter-chip action-chip" onClick={onExportClick}>Export</button>
                    </div>
                </div>

                <div className="filter-group">
                    <span className="filter-label">Auto-Play Settings</span>
                    <div className="filter-options">
                        <button
                            className={`filter-chip ${isRandomPlay ? 'selected' : ''}`}
                            onClick={onToggleRandomPlay}
                        >
                            {isRandomPlay ? '🔀 Random' : '➡ Sequential'}
                        </button>
                    </div>
                    <div className="filter-options" style={{ marginTop: '8px' }}>
                        {[3000, 5000, 10000, 30000, 60000, 180000].map(speed => (
                            <button
                                key={speed}
                                className={`filter-chip ${playSpeed === speed ? 'selected' : ''}`}
                                onClick={() => onSpeedChange(speed)}
                            >
                                {speed < 60000 ? `${speed / 1000}s` : `${speed / 60000}m`}
                            </button>
                        ))}
                    </div>
                </div>

                {allTags.length > 0 && (
                    <div className="filter-group">
                        <span className="filter-label">Tags</span>
                        <div className="filter-options">
                            {allTags.map(tag => (
                                <button
                                    key={tag}
                                    className={`filter-chip ${currentFilter === tag ? 'selected' : ''}`}
                                    onClick={() => onFilterChange(tag)}
                                >
                                    #{tag}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Controls;
