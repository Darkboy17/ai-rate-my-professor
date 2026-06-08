import React, { useEffect } from 'react';
import Shepherd from 'shepherd.js';
import 'shepherd.js/dist/css/shepherd.css';

const TourGuide = ({ darkMode = false, isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;

    const tourClasses = `professor-tour ${darkMode ? 'professor-tour-dark' : 'professor-tour-light'}`;
    document.body.classList.toggle('professor-tour-overlay-dark', darkMode);

    const tour = new Shepherd.Tour({
      defaultStepOptions: {
        scrollTo: true,
        cancelIcon: {
          enabled: true
        },
        classes: tourClasses,
      },
      useModalOverlay: true, // Enable modal overlay

      modalOverlayOpeningPadding: 10,
    });

    tour.addStep({
      id: 'search',
      text: 'Use this to scrape professor data from ratemyprofessors.com. Correct format: https://www.ratemyprofessors.com/professor/n_digit_number',
      attachTo: {
        element: '.scrape',
        on: 'bottom'
      },
      buttons: [
        {
          text: 'Next',
          action: tour.next
        }
      ]
    });

    tour.addStep({
      id: 'chat-container',
      text: 'This is where all your conversations with the AI assistant will appear.',
      attachTo: {
        element: '.chat-container',
        on: 'center'
      },
      buttons: [
        {
          text: 'Back',
          classes: 'shepherd-button-secondary',
          action: tour.back
        },
        {
          text: 'Next',
          action: tour.next
        }
      ]
    });

    tour.addStep({
      id: 'chat-input',
      text: 'You can type your queries here to chat with the AI assistant and press Enter to send or click the Send button.',
      attachTo: {
        element: '.chat-input',
        on: 'top'
      },
      buttons: [
        {
          text: 'Back',
          classes: 'shepherd-button-secondary',
          action: tour.back
        },
        {
          text: 'Finish',
          action: tour.complete
        }
      ]
    });

    tour.on('complete', () => {
      if (onClose) onClose();
    });

    tour.on('cancel', () => {
      if (onClose) onClose();
    });

    tour.start();

    // Cleanup on unmount
    return () => {
      document.body.classList.remove('professor-tour-overlay-dark');
      tour.cancel();
    };
  }, [darkMode, isOpen, onClose]);

  return null; // Shepherd.js handles UI rendering
};

export default TourGuide;
