import React, { useState } from 'react';
import './ImportModal.css';

const ImportModal = ({ isOpen, onClose, onImport, onImportBackup }) => {
    const [text, setText] = useState('');

    if (!isOpen) return null;

    const handleTextImport = () => {
        if (!text.trim()) {
            alert("Please paste some text to import.");
            return;
        }

        // Basic Parsing: Assume Tab or Comma separated
        // Format: Front [tab/comma] Back [tab/comma] Tags [tab/comma] Difficulty

        const lines = text.trim().split('\n');
        const newCards = lines.map((line, index) => {
            // Try tab first, then comma
            let parts = line.split('\t');
            if (parts.length < 2) {
                parts = line.split(',');
            }

            if (parts.length < 2) return null; // Skip invalid lines

            const [front, back, tagsStr, diff] = parts;
            return {
                id: Date.now() + index, // Basic ID gen
                front_text: front ? front.trim() : 'New Card',
                image_prompt: back ? back.trim() : '',
                tags: tagsStr ? tagsStr.split(' ').filter(t => t.trim()) : [],
                difficulty: diff ? diff.trim() : '初級',
                image: null
            };
        }).filter(c => c !== null);

        if (newCards.length > 0) {
            onImport(newCards);
            setText('');
            onClose();
        } else {
            alert("No valid cards found. Use format: Question, Answer, Tags (space sep), Difficulty");
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.name.endsWith('.json')) {
            onImportBackup(file);
            onClose(); // Close modal after initiating backup import
        } else {
            alert("Please select a .json backup file.");
        }
        e.target.value = null; // Clear the input so the same file can be selected again
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <h2>Import Cards</h2>

                <div className="import-section">
                    <h3>Option A: Text Import</h3>
                    <p className="hint-text">Format: Question, Answer, Tags, Difficulty</p>
                    <textarea
                        className="import-area"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder={`Apple, リンゴ, fruits English, 初級\nDog, 犬, animal, 中級`}
                    />
                    <div className="modal-actions">
                        <button onClick={onClose} className="cancel-btn">Cancel</button>
                        <button onClick={handleTextImport} className="confirm-btn">Import Text</button>
                    </div>
                </div>

                <div className="divider">OR</div>

                <div className="import-section backup-section">
                    <h3>Option B: Restore Full Backup</h3>
                    <p className="hint-text">Restore a .json file created by this app (includes images).</p>
                    <input
                        type="file"
                        id="backup-file-input"
                        accept=".json"
                        onChange={handleFileChange}
                        className="file-input-hidden"
                    />
                    <label htmlFor="backup-file-input" className="file-select-btn">
                        📁 Select JSON File
                    </label>
                </div>
            </div>
        </div>
    );
};

export default ImportModal;
