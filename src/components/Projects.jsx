import { useState, useEffect } from 'react';
import Folder from './Folder';
import ProjectsGallery from './ProjectsGallery';
import '../SASS/_projects.scss';

const Projects = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [folderKey, setFolderKey] = useState(0);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const projects = [
    {
      id: 1,
      title: 'Synapse 2066',
      category: 'Sci-Fi & Drama Short Movie Website',
      description: 'An immersive promotional website for a sci-fi student film about neural implants, featuring interactive storytelling and modern web design.',
      image: '/images/Synapse 2066 pic.jpg',
      gallery: [
        '/images/synapse1.jpg',
        '/images/synapse2.jpg',
        '/images/synapse3.jpg'
      ],
      tech: ['Node.js', 'SCSS', 'JavaScript', 'HTML'],
      link: 'https://synapse2066.netlify.app',
      credits: ['Angela Tang', 'Danylo Bondar']
    },
    {
      id: 2,
      title: 'VFX Artist Portfolio',
      category: 'Personal Brand',
      description: 'A custom-built portfolio showcasing journey of VFX Artist with thoughtful animations and user experience.',
      image: './images/Henry-Navigation.png',
      gallery: [
        './images/Henry-About.png',
        './images/Henry-Contact.png',
        './images/Henry-Gallery.png'
      ],
      tech: ['React', 'Node.js', 'HTML', 'SCSS'],
      link: 'https://henryclaudnguetta.co.uk'
    },
    {
      id: 3,
      title: 'BookHouse Tickets',
      category: 'E-commerce Website for tickets bookings',
      description: 'University e-commerce project for book sales with full shopping cart and checkout functionality.',
      image: './images/bookhouse_sch.jpg',
      gallery: [
        './images/bookhouse_sch1.jpg',
        './images/bookhouse_sch2.jpg',
        './images/bookhouse_sch3.jpg'
      ],
      tech: ['JavaScript', 'MySQL', 'PHP', 'HTML/SASS'],
      link: null
    },
    {
      id: 4,
      title: 'Wellbeing Quiz',
      category: 'Spa Quiz Application',
      description: 'Interactive wellness quiz for spa clients to help determine the best treatments and services.',
      image: './images/sensory_1.png',
      gallery: [
        './images/sensory.png',
        './images/sensory_2.png',
        './images/sensory_3.png'
      ],
      tech: ['JavaScript', 'Stripe', 'PostgreSQL', 'Express'],
      link: null,
      credits: ['Angela Tang']
    },
    {
      id: 5,
      title: 'Pyramid Null',
      category: 'Android App',
      description: 'Game assistant app for university project to help users play the game designed by Game Students.',
      image: './images/Pyramid-Null.png',
      gallery: [
        './images/pyramid-null2.jpg',
        './images/pyramid-null3.jpg',
        './images/pyramid-null4.jpg'
      ],
      tech: ['XML', 'Java'],
      link: null,
      credits: ['Angela Tang', 'Danylo Bondar']
    },
    {
      id: 6,
      title: 'Bielecki KWW',
      category: 'Branding (Logo/Banner/Business Cards)',
      description: 'An immersive brand creation with logos, business cards for a plastering company',
      image: './images/Bielecki-logo.png',
      gallery: [
        './images/Bielecki - Business Card.png',
        './images/KWW - logo.png',
        './images/Bielecki_koszulka.jpg'
      ],
      tech: ['Design', 'Adobe Illustrator', 'Figma'],
      link: null
    },
    {
      id: 7,
      title: 'BarkBuddy',
      category: 'Platform for dog owners',
      description: 'An immersive platform for dog parents with everything in one place. From food recipes to dog-friendly places across the UK',
      image: './images/BB-travel.webp',
      gallery: [
        './images/BB-landingpage.webp',
        './images/BB-services.webp',
        './images/register-BB.webp'
      ],
      tech: ['Design', 'React', 'Node.js'],
      link: 'https://www.barkbuddy.org.uk'
    },
  ];

  const handleFolderClick = () => {
    setGalleryOpen(true);
  };

  const handleGalleryClose = () => {
    setGalleryOpen(false);
    setFolderKey(prev => prev + 1);
  };

  return (
    <div className={`projects-container ${isLoaded ? 'loaded' : ''}`}>
      <div className="projects-content">
        {/* Header */}
        <div className="projects-header">
          <h1 className="projects-greeting">MY WORK</h1>
          <p className="projects-subtitle">A collection of projects I've worked on</p>
        </div>

        {/* Folder Section */}
        <div className="projects-showcase">
          <div className="showcase-text">
            <h2>Explore My Projects</h2>
            <p>
              Each project represents a unique challenge and creative solution. 
              From web development to branding, I bring ideas to life with 
              attention to detail and a focus on user experience.
            </p>
            <div className="project-stats">
              <div className="stat-item">
                <span className="stat-number">{projects.length}+</span>
                <span className="stat-label">Projects</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">6+</span>
                <span className="stat-label">Technologies</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">100%</span>
                <span className="stat-label">Passion</span>
              </div>
            </div>
          </div>

          <div className="showcase-folder">
            <div className="folder-instruction">
              <span>Click the folder</span>
              <span>to view my work</span>
            </div>
            
            <div className="folder-wrapper" onClick={handleFolderClick}>
              <div className="folder-arrows">
                <span></span>
                <span></span>
                <span></span>
              </div>
              
              <div className="folder-container">
                <Folder 
                  key={folderKey}
                  size={3}
                  color="#D4A574"
                  className="custom-folder"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Overlay */}
      <ProjectsGallery 
        isOpen={galleryOpen}
        onClose={handleGalleryClose}
        projects={projects}
      />
    </div>
  );
};

export default Projects;