import React, { useState, useEffect } from 'react';
import './Flashcard.css';
import heic2any from 'heic2any';

const Flashcard = ({ data, isFlipped, onFlip, isBookmarked, onToggleBookmark, onUpdateCard, onDeleteCard }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(data.front_text);
    const [editTags, setEditTags] = useState(data.tags.join(' '));
    const [editTip, setEditTip] = useState(data.tip || '');
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        setEditText(data.front_text);
        setEditTags(data.tags.join(' '));
        setEditTip(data.tip || '');
    }, [data.front_text, data.tags, data.tip]);

    const compressImage = (file) => {
        return new Promise((resolve, reject) => {
            const objectUrl = URL.createObjectURL(file);
            const img = new Image();

            img.onload = () => {
                URL.revokeObjectURL(objectUrl);

                try {
                    const canvas = document.createElement('canvas');
                    const MAX_DIMENSION = 1920;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_DIMENSION) {
                            height = Math.round(height * (MAX_DIMENSION / width));
                            width = MAX_DIMENSION;
                        }
                    } else {
                        if (height > MAX_DIMENSION) {
                            width = Math.round(width * (MAX_DIMENSION / height));
                            height = MAX_DIMENSION;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');

                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, width, height);
                    ctx.drawImage(img, 0, 0, width, height);

                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    resolve(dataUrl);
                } catch (err) {
                    reject(new Error("Canvas processing failed: " + err.message));
                }
            };

            img.onerror = (e) => {
                URL.revokeObjectURL(objectUrl);
                reject(new Error("Failed to load image for compression"));
            };

            img.src = objectUrl;
        });
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (!file) return;

        const isHeic = file.type === 'image/heic' || file.name.toLowerCase().endsWith('.heic');

        try {
            let fileToCompress = file;

            if (isHeic) {
                const heicBlob = new Blob([file], { type: 'image/heic' });
                const convertedBlob = await heic2any({
                    blob: heicBlob,
                    toType: 'image/jpeg',
                    quality: 0.8
                });
                const finalBlob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
                fileToCompress = finalBlob;
            }

            const compressedDataUrl = await compressImage(fileToCompress);

            onUpdateCard(data.id, {
                image: compressedDataUrl,
                image_prompt: "Image Uploaded"
            });

        } catch (e) {
            console.error("Drop/Process Error:", e);
            alert("Failed to process image: " + e.message);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.currentTarget.contains(e.relatedTarget)) {
            return;
        }
        setIsDragging(false);
    };

    const handleEditClick = (e) => {
        e.stopPropagation();
        setIsEditing(true);
    };

    const handleSaveClick = (e) => {
        e.stopPropagation();
        onUpdateCard(data.id, {
            front_text: editText,
            tip: editTip,
            tags: editTags.split(' ').filter(t => t.trim() !== '')
        });
        setIsEditing(false);
    };

    const handleCancelClick = (e) => {
        e.stopPropagation();
        setEditText(data.front_text);
        setEditTags(data.tags.join(' '));
        setEditTip(data.tip || '');
        setIsEditing(false);
    };

    return (
        <div className={`flashcard-container ${data.isMastered ? 'mastered-card' : ''}`} onClick={!isEditing ? onFlip : undefined}>
            <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}>

                {/* Front Side */}
                <div className="flashcard-face flashcard-front">
                    <button
                        className={`bookmark-btn ${isBookmarked ? 'active' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleBookmark();
                        }}
                        aria-label={isBookmarked ? "Remove from favorites" : "Add to favorites"}
                    >
                        {isBookmarked ? '★' : '☆'}
                    </button>

                    <button
                        className={`mastered-btn ${data.isMastered ? 'active' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onUpdateCard(data.id, { isMastered: !data.isMastered });
                        }}
                        aria-label="Mark as Done"
                    >
                        {data.isMastered ? '✓' : '○'}
                    </button>

                    {!isEditing && (
                        <>
                            <button
                                className="edit-btn"
                                onClick={handleEditClick}
                                aria-label="Edit Card Text"
                            >
                                ✎
                            </button>
                            <button
                                className="delete-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteCard(data.id);
                                }}
                                aria-label="Delete Card"
                            >
                                🗑️
                            </button>
                        </>
                    )}

                    {isEditing ? (
                        <div className="edit-area">
                            <textarea
                                className="edit-textarea"
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                                placeholder="Card Question"
                            />
                            <input
                                type="text"
                                className="edit-tags-input"
                                value={editTags}
                                onChange={(e) => setEditTags(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                placeholder="Tags (space separated)"
                            />
                            <textarea
                                className="edit-tip-textarea"
                                value={editTip}
                                onChange={(e) => setEditTip(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                placeholder="Tip (コツ) - Multiple lines allowed"
                            />
                            <div className="edit-controls">
                                <button className="edit-action-btn cancel-btn" onClick={handleCancelClick}>Cancel</button>
                                <button className="edit-action-btn save-btn" onClick={handleSaveClick}>Save</button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <h2 className="card-text">{data.front_text}</h2>
                            <div className="card-tags">
                                {data.tags.map(tag => (
                                    <span key={tag} className="tag">{tag}</span>
                                ))}
                            </div>
                            {data.tip && (
                                <div className="card-tip-container">
                                    <p className="card-tip">💡 {data.tip}</p>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Back Side */}
                <div
                    className={`flashcard-face flashcard-back ${isDragging ? 'dragging-over' : ''}`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                >
                    <button
                        className={`bookmark-btn ${isBookmarked ? 'active' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleBookmark();
                        }}
                        aria-label={isBookmarked ? "Remove from favorites" : "Add to favorites"}
                    >
                        {isBookmarked ? '★' : '☆'}
                    </button>

                    <button
                        className={`mastered-btn ${data.isMastered ? 'active' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onUpdateCard(data.id, { isMastered: !data.isMastered });
                        }}
                        aria-label="Mark as Done"
                    >
                        {data.isMastered ? '✓' : '○'}
                    </button>

                    <button
                        className="delete-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCard(data.id);
                        }}
                        aria-label="Delete Card"
                    >
                        🗑️
                    </button>

                    <div className="card-content">
                        <span className="card-label">Design Prompt / Answer</span>
                        {data.image ? (
                            <div className="uploaded-image-container">
                                <img
                                    src={data.image}
                                    alt="Card Answer"
                                    className="card-image"
                                    draggable="false"
                                    onLoad={() => console.log("Image rendered successfully")}
                                    onError={(e) => {
                                        console.error("Image render failed", e);
                                        e.target.style.display = 'none';
                                        alert("Image rendering failed. Please try a different image.");
                                    }}
                                />
                                <div className="replace-hint">
                                    <span>Drag new image to replace</span>
                                </div>
                            </div>
                        ) : (
                            <>
                                <p className="prompt-text">{data.image_prompt}</p>
                                <div className="placeholder-visual">
                                    <div className="placeholder-icon">🖼️</div>
                                    <span>Drop Image Here</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Flashcard;
