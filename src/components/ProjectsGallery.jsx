import { useState, useEffect } from 'react';
import '../SASS/_projectsgallery.scss';

const ProjectsGallery = ({ isOpen, onClose, projects }) => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [isMaximized, setIsMaximized] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [gameTime, setGameTime] = useState(60);
  const [gameActive, setGameActive] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); 
  const [showViewMenu, setShowViewMenu] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [correctChars, setCorrectChars] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [errors, setErrors] = useState(0);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [lastTap, setLastTap] = useState(0);
  
  // Lightbox state for fullscreen image viewing
  const [lightboxImage, setLightboxImage] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  
  // Track cumulative stats across all texts
  const [cumulativeCorrectChars, setCumulativeCorrectChars] = useState(0);
  const [cumulativeTotalChars, setCumulativeTotalChars] = useState(0);
  const [cumulativeErrors, setCumulativeErrors] = useState(0);
  const [gameStartTime, setGameStartTime] = useState(null);
  const [textsCompleted, setTextsCompleted] = useState(0);

  // Typing test texts
  const typingTexts = [
    "The quick brown fox jumps over the lazy dog while the sun sets behind the mountains.",
    "Technology shapes our world in ways we never imagined possible just decades ago.",
    "Dreams are the whispers of our soul telling us what we truly desire in life.",
    "Every journey begins with a single step taken in the direction of your dreams.",
    "Creativity flows when we allow ourselves the freedom to explore without judgment.",
    "Music has the power to heal wounds that medicine cannot touch in our hearts.",
    "Knowledge is a treasure that follows its owner everywhere they choose to go.",
    "The ocean waves remind us that life comes in cycles of calm and storm.",
    "Reading opens doors to worlds that exist only in the imagination of writers.",
    "Courage is not the absence of fear but the decision to move forward anyway."
  ];

  // Detect if mobile on mount
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxImage) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (!selectedProject) return;
        const fullGallery = [selectedProject.image, ...(selectedProject.gallery || [])];
        const newIndex = (lightboxIndex + 1) % fullGallery.length;
        setLightboxIndex(newIndex);
        setLightboxImage(fullGallery[newIndex]);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (!selectedProject) return;
        const fullGallery = [selectedProject.image, ...(selectedProject.gallery || [])];
        const newIndex = lightboxIndex === 0 ? fullGallery.length - 1 : lightboxIndex - 1;
        setLightboxIndex(newIndex);
        setLightboxImage(fullGallery[newIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxImage, lightboxIndex, selectedProject]);

  // Game timer - ONLY runs once for 60 seconds
  useEffect(() => {
    let timer;
    if (gameActive && gameTime > 0) {
      timer = setInterval(() => {
        setGameTime(prev => {
          if (prev <= 1) {
            setGameActive(false);
            // Add current text stats to cumulative before ending
            setCumulativeCorrectChars(prevCum => prevCum + correctChars);
            setCumulativeTotalChars(prevCum => prevCum + totalChars);
            setCumulativeErrors(prevCum => prevCum + errors);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameActive]);

  // Calculate WPM continuously from game start
  const calculateCurrentWPM = () => {
    if (!gameStartTime) return 0;
    
    const timeElapsed = (Date.now() - gameStartTime) / 1000 / 60; // minutes
    if (timeElapsed > 0) {
      const totalCorrect = cumulativeCorrectChars + correctChars;
      const words = totalCorrect / 5;
      return Math.round(words / timeElapsed);
    }
    return 0;
  };

  if (!isOpen) return null;

  // Lightbox functions
  const openLightbox = (image, index) => {
    setLightboxImage(image);
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxImage(null);
    setLightboxIndex(0);
  };

  // Get full gallery array (main image + gallery images)
  const getFullGallery = () => {
    if (!selectedProject) return [];
    return [selectedProject.image, ...(selectedProject.gallery || [])];
  };

  const nextImage = (e) => {
    e.stopPropagation();
    if (!selectedProject) return;
    
    const fullGallery = getFullGallery();
    const newIndex = (lightboxIndex + 1) % fullGallery.length;
    setLightboxIndex(newIndex);
    setLightboxImage(fullGallery[newIndex]);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    if (!selectedProject) return;
    
    const fullGallery = getFullGallery();
    const newIndex = lightboxIndex === 0 ? fullGallery.length - 1 : lightboxIndex - 1;
    setLightboxIndex(newIndex);
    setLightboxImage(fullGallery[newIndex]);
  };

  // Handle folder click
  const handleFolderClick = (project, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isMobile) {
      const currentTime = new Date().getTime();
      const tapLength = currentTime - lastTap;
      
      if (tapLength < 300 && tapLength > 0) {
        setSelectedProject(project);
        setLastTap(0);
      } else {
        setSelectedProject(project);
        setLastTap(currentTime);
      }
    }
  };

  const handleFolderDoubleClick = (project) => {
    if (!isMobile) {
      setSelectedProject(project);
    }
  };

  const handleBack = () => {
    setSelectedProject(null);
  };

  const handleMinimize = () => {
    onClose();
  };

  const handleMaximize = () => {
    setIsMaximized(!isMaximized);
  };

  const handleHelpClick = () => {
    setShowHelp(true);
  };

  const handleEditClick = () => {
    setShowGame(true);
    resetGame();
  };

  const resetGame = () => {
    setTypedText('');
    setCorrectChars(0);
    setTotalChars(0);
    setWpm(0);
    setErrors(0);
    setGameTime(60);
    setCurrentTextIndex(0);
    setCumulativeCorrectChars(0);
    setCumulativeTotalChars(0);
    setCumulativeErrors(0);
    setTextsCompleted(0);
    setGameStartTime(null);
    setGameActive(false);
    setGameStarted(false);
  };

  const handleStartGame = () => {
    setGameStarted(true);
    setGameActive(true);
    setGameStartTime(Date.now());
    setGameTime(60);
    // Focus on input after a short delay
    setTimeout(() => {
      const input = document.querySelector('.typing-input');
      if (input) input.focus();
    }, 100);
  };

  const handleViewClick = () => {
    setShowViewMenu(!showViewMenu);
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    setShowViewMenu(false);
  };

  const closeHelp = () => {
    setShowHelp(false);
  };

  const closeGame = () => {
    setShowGame(false);
    resetGame();
  };

  const handleTyping = (e) => {
    if (!gameActive) return;

    const typed = e.target.value;
    const currentText = typingTexts[currentTextIndex];
    
    if (typed.length > currentText.length) return;
    
    setTypedText(typed);
    setTotalChars(typed.length);

    let correct = 0;
    let errorCount = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === currentText[i]) {
        correct++;
      } else {
        errorCount++;
      }
    }
    setCorrectChars(correct);
    setErrors(errorCount);

    // Update WPM continuously from game start
    const currentWPM = calculateCurrentWPM();
    setWpm(currentWPM);
  };

  const handleNextText = () => {
    if (!gameActive) return;

    // Add current text stats to cumulative
    setCumulativeCorrectChars(prev => prev + correctChars);
    setCumulativeTotalChars(prev => prev + totalChars);
    setCumulativeErrors(prev => prev + errors);
    setTextsCompleted(prev => prev + 1);

    // Move to next text and reset for new text
    const nextIndex = (currentTextIndex + 1) % typingTexts.length;
    setCurrentTextIndex(nextIndex);
    setTypedText('');
    setCorrectChars(0);
    setTotalChars(0);
    setErrors(0);

    // Auto-focus on input for immediate typing
    setTimeout(() => {
      const input = document.querySelector('.typing-input');
      if (input) input.focus();
    }, 50);
  };

  const handlePlayAgain = () => {
    resetGame();
  };

  // Calculate final accuracy
  const getFinalAccuracy = () => {
    const total = cumulativeTotalChars + totalChars;
    const correct = cumulativeCorrectChars + correctChars;
    return total > 0 ? Math.round((correct / total) * 100) : 100;
  };

  const getTotalErrors = () => {
    return cumulativeErrors + errors;
  };

  return (
    <div className="gallery-overlay" onClick={onClose}>
      <div 
        className={`gallery-container ${isMaximized ? 'maximized' : 'minimized'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Windows Title Bar */}
        <div className="windows-titlebar">
          <div className="titlebar-left">
            <span className="titlebar-icon">📁</span>
            <span className="titlebar-text">
              {selectedProject ? selectedProject.title : 'My Projects'}
            </span>
          </div>
          <div className="titlebar-buttons">
            <button 
              className="titlebar-btn minimize" 
              onClick={handleMinimize}
              title="Minimize"
            >
              —
            </button>
            <button 
              className="titlebar-btn maximize" 
              onClick={handleMaximize}
              title={isMaximized ? "Restore Down" : "Maximize"}
            >
              {isMaximized ? '❐' : '□'}
            </button>
            <button 
              className="titlebar-btn close" 
              onClick={onClose}
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Windows Menu Bar */}
        <div className="windows-menubar">
          {!selectedProject && (
            <>
              <span className="menu-item" onClick={handleEditClick}>
                Surprise
              </span>
              <div className="menu-item-wrapper">
                <span className="menu-item"  onClick={handleViewClick}>
                View {showViewMenu ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ marginLeft: '0.3rem', display: 'inline-block'  }}>
                    <path d="M6 2L6 10M6 2L3 5M6 2L9 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ marginLeft: '0.3rem', display: 'inline-block' }}>
                    <path d="M6 10L6 2M6 10L3 7M6 10L9 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </span>
                {showViewMenu && (
                  <div className="view-dropdown">
                    <div 
                      className={`dropdown-item ${viewMode === 'grid' ? 'active' : ''}`}
                      onClick={() => handleViewModeChange('grid')}
                    >
                      <span className="dropdown-icon">⊞</span>
                      Grid View
                      {viewMode === 'grid' && <span className="check-mark">✓</span>}
                    </div>
                    <div 
                      className={`dropdown-item ${viewMode === 'list' ? 'active' : ''}`}
                      onClick={() => handleViewModeChange('list')}
                    >
                      <span className="dropdown-icon">☰</span>
                      List View
                      {viewMode === 'list' && <span className="check-mark">✓</span>}
                    </div>
                  </div>
                )}
              </div>
              <span className="menu-item" onClick={handleHelpClick}>
                Help
              </span>
            </>
          )}
        </div>

        {/* Navigation Bar */}
        {selectedProject && (
          <div className="windows-navbar">
            <button className="nav-back" onClick={handleBack}>
              ← Back
            </button>
            <div className="nav-breadcrumb">
              <span onClick={handleBack} style={{ cursor: 'pointer' }}>My Projects</span>
              <span className="breadcrumb-separator">›</span>
              <span>{selectedProject.title}</span>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="windows-content">
          {!selectedProject ? (
            <div className={viewMode === 'grid' ? 'folders-grid' : 'folders-list'}>
              {projects.map((project) => (
                <div 
                  key={project.id} 
                  className={viewMode === 'grid' ? 'folder-item' : 'folder-item-list'}
                  onClick={(e) => handleFolderClick(project, e)}
                  onDoubleClick={() => handleFolderDoubleClick(project)}
                  onTouchEnd={(e) => handleFolderClick(project, e)}
                >
                  <svg className="folder-icon-svg" viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg">
                    <path 
                      d="M10 10 L40 10 L45 0 L90 0 L95 10 L95 70 L10 70 Z" 
                      fill="#D4A574"
                      stroke="#5C4033"
                      strokeWidth="1.5"
                    />
                    <path 
                      d="M5 20 L95 20 L95 75 L5 75 Z" 
                      fill="#E8B87D"
                      stroke="#5C4033"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <div className="folder-info">
                    <div className="folder-name">{project.title}</div>
                    {viewMode === 'list' && (
                      <div className="folder-details">
                        <span className="folder-category">{project.category}</span>
                        <span className="folder-tech">{project.tech.join(', ')}</span>
                      </div>
                    )}
                  </div>
                  {isMobile && (
                    <div className="mobile-tap-hint">Tap to open</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="project-details">
              <div className="details-sidebar">
                <div className="details-preview" onClick={() => openLightbox(selectedProject.image, 0)}>
                  <img src={selectedProject.image} alt={selectedProject.title} />
                  <div className="preview-overlay">
                    <span className="preview-hint">Click to enlarge</span>
                  </div>
                </div>
                <div className="details-info-box">
                  <h4>Project Information</h4>
                  <div className="info-row">
                    <span className="info-label">Category:</span>
                    <span className="info-value">{selectedProject.category}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Technologies:</span>
                    <div className="info-tech">
                      {selectedProject.tech.map((tech, i) => (
                        <span key={i} className="tech-pill">{tech}</span>
                      ))}
                    </div>
                  </div>
                  {selectedProject.credits && (
                    <div className="info-row">
                      <span className="info-label">Credits:</span>
                      <span className="info-value">{selectedProject.credits.join(' & ')}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="details-main">
                <h2 className="details-title">{selectedProject.title}</h2>
                <p className="details-category">{selectedProject.category}</p>
                
                <div className="details-section">
                  <h3>Description</h3>
                  <p>{selectedProject.description}</p>
                </div>

                {/* Gallery Section - ALWAYS VISIBLE */}
                {selectedProject.gallery && selectedProject.gallery.length > 0 && (
                  <div className="details-section gallery-section">
                    <h3>Gallery <span className="hover">(Click to enlarge)</span></h3>
                    <div className="details-gallery">
                      {selectedProject.gallery.map((img, index) => (
                        <div 
                          key={index} 
                          className="gallery-thumbnail"
                          onClick={() => openLightbox(img, index + 1)}
                        >
                          <img src={img} alt={`${selectedProject.title} screenshot ${index + 1}`} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedProject.link && (
                  <div className="details-section">
                    <a 
                      href={selectedProject.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="project-button"
                    >
                      <span>Visit Live Site</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                      </svg>
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Windows Status Bar */}
        <div className="windows-statusbar">
          <span className="status-text">
            {selectedProject 
              ? '1 item' 
              : `${projects.length} items`}
          </span>
        </div>

        {/* Lightbox Modal for Fullscreen Images */}
        {lightboxImage && (
          <div className="lightbox-overlay" onClick={closeLightbox}>
            <button className="lightbox-close" onClick={closeLightbox}>✕</button>
            <button className="lightbox-prev" onClick={prevImage}>‹</button>
            <button className="lightbox-next" onClick={nextImage}>›</button>
            <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
              <img src={lightboxImage} alt="Fullscreen view" />
              <div className="lightbox-counter">
                {lightboxIndex + 1} / {getFullGallery().length}
              </div>
            </div>
          </div>
        )}

        {/* Help Dialog */}
        {showHelp && (
          <div className="help-dialog-overlay" onClick={closeHelp}>
            <div className="help-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="help-dialog-titlebar">
                <div className="help-dialog-title">
                  <span className="help-icon">❓</span>
                  <span>Help</span>
                </div>
                <button className="help-close-btn" onClick={closeHelp}>✕</button>
              </div>
              <div className="help-dialog-content">
                <div className="help-icon-large">💡</div>
                <p className="help-message">
                  {isMobile ? 'Tap on a folder to open it!' : 'Double-click on a folder to open it!'}
                </p>
              </div>
              <div className="help-dialog-footer">
                <button className="help-ok-btn" onClick={closeHelp}>OK</button>
              </div>
            </div>
          </div>
        )}

        {/* Typing Speed Test Game - WITH START SCREEN */}
        {showGame && (
          <div className="help-dialog-overlay" onClick={closeGame}>
            <div className="game-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="help-dialog-titlebar">
                <div className="help-dialog-title">
                  <span className="help-icon">⌨️</span>
                  <span>Typing Test</span>
                </div>
                <button className="help-close-btn" onClick={closeGame}>✕</button>
              </div>
              
              {gameStarted ? (
                <>
                  <div className="game-header">
                    <div className="game-stats">
                      <div className="stat-item">
                        <span className="stat-label">WPM</span>
                        <span className="stat-value">{wpm}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Time</span>
                        <span className="stat-value">{gameTime}s</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Accuracy</span>
                        <span className="stat-value">{getFinalAccuracy()}%</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Texts</span>
                        <span className="stat-value">{textsCompleted}</span>
                      </div>
                    </div>
                  </div>

                  <div className="game-content">
                    {gameActive ? (
                      <div className="typing-test">
                        <div className="typing-text-display">
                          {typingTexts[currentTextIndex].split('').map((char, index) => {
                            let className = 'char';
                            if (index < typedText.length) {
                              className += typedText[index] === char ? ' correct' : ' incorrect';
                            } else if (index === typedText.length) {
                              className += ' current';
                            }
                            return (
                              <span key={index} className={className}>
                                {char}
                              </span>
                            );
                          })}
                        </div>
                        <textarea
                          className="typing-input"
                          value={typedText}
                          onChange={handleTyping}
                          placeholder="Start typing here..."
                          autoFocus
                          spellCheck={false}
                        />
                        <div className="typing-controls">
                          <button className="next-text-btn" onClick={handleNextText}>
                            Next Text →
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="game-over">
                        <div className="game-over-icon">🎉</div>
                        <h3 className="game-over-title">Test Complete!</h3>
                        <div className="final-stats">
                          <div className="final-stat">
                            <span className="final-stat-label">Final WPM</span>
                            <span className="final-stat-value">{wpm}</span>
                          </div>
                          <div className="final-stat">
                            <span className="final-stat-label">Accuracy</span>
                            <span className="final-stat-value">{getFinalAccuracy()}%</span>
                          </div>
                          <div className="final-stat">
                            <span className="final-stat-label">Total Errors</span>
                            <span className="final-stat-value error">{getTotalErrors()}</span>
                          </div>
                          <div className="final-stat">
                            <span className="final-stat-label">Texts Completed</span>
                            <span className="final-stat-value">{textsCompleted}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {!gameActive && (
                    <div className="help-dialog-footer">
                      <button className="help-ok-btn" onClick={handlePlayAgain}>
                        Play Again
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="game-content">
                    <div className="game-start-screen">
                      <div className="start-icon">⌨️</div>
                      <h3 className="start-title">1-Minute Typing Test</h3>
                      <p className="start-description">
                        Type as many texts as you can in 60 seconds. 
                        Click "Next Text" when you're done with each one. 
                        Your WPM and accuracy will be tracked across all texts!
                      </p>
                      <div className="start-features">
                        <div className="feature-item">
                          <span className="feature-icon">⏱️</span>
                          <span>60 seconds</span>
                        </div>
                        <div className="feature-item">
                          <span className="feature-icon">📝</span>
                          <span>Multiple texts</span>
                        </div>
                        <div className="feature-item">
                          <span className="feature-icon">📊</span>
                          <span>Real-time stats</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="help-dialog-footer">
                    <button className="help-ok-btn start-game-btn" onClick={handleStartGame}>
                      Start Test
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsGallery;