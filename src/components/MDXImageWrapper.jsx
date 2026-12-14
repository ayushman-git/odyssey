'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

// Only fetched the first time someone opens an image.
const ImagePreviewModal = dynamic(() => import('./ImagePreviewModal'), { ssr: false });

// Hover styling lives in CSS and clicks are delegated from the container, so
// nothing needs re-binding when the interactive demos change the DOM.
const imageHoverClass =
  '[&_img]:cursor-pointer [&_img]:transition-transform [&_img]:duration-200 [&_img:hover]:scale-[1.02]';

export default function MDXImageWrapper({ children }) {
  const [modalState, setModalState] = useState({ isOpen: false, src: '', alt: '' });

  const handleImageClick = (event) => {
    const img = event.target;
    // PreviewableImage (role="button") opens its own preview.
    if (img.tagName !== 'IMG' || img.getAttribute('role') === 'button') return;
    setModalState({
      isOpen: true,
      // The raw attribute keeps local images relative, which next/image needs.
      // RemoteImage records the original, since its src is the optimiser's URL.
      src: img.dataset.fullSrc || img.getAttribute('src'),
      alt: img.alt || 'Image preview',
    });
  };

  return (
    <>
      <div className={imageHoverClass} onClick={handleImageClick}>
        {children}
      </div>

      {modalState.isOpen && (
        <ImagePreviewModal
          src={modalState.src}
          alt={modalState.alt}
          isOpen
          onClose={() => setModalState({ isOpen: false, src: '', alt: '' })}
        />
      )}
    </>
  );
}
