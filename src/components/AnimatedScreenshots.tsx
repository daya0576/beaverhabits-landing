import { useEffect, useRef, useState } from 'react';

export default function AnimatedScreenshots() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const desktop = window.innerWidth >= 640;
      setIsDesktop(desktop);
      if (!desktop || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // Calculate how much the element is in view
      // When element enters from bottom, progress goes from 0 to 1
      const elementTop = rect.top;
      
      // Start animation when element is about to enter viewport
      const startPoint = windowHeight;
      const endPoint = windowHeight * 0.3; // Fully scaled when 30% from top
      
      let progress = 0;
      if (elementTop <= startPoint && elementTop >= endPoint) {
        progress = 1 - (elementTop - endPoint) / (startPoint - endPoint);
      } else if (elementTop < endPoint) {
        progress = 1;
      }
      
      setScrollProgress(progress);
    };

    // Initial check
    handleScroll();
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const screenshots = [
    {
      avif: '/landing/statics/screenshot-1.avif',
      webp: '/landing/statics/screenshot-1.webp',
      src: '/landing/statics/screenshot-1.jpg',
      alt: 'Habit list view showing daily tracking',
      desktopPos: 1, // middle on desktop
    },
    {
      avif: '/landing/statics/screenshot-2.avif',
      webp: '/landing/statics/screenshot-2.webp',
      src: '/landing/statics/screenshot-2.jpg',
      alt: 'Habit calendar view with streak visualization',
      desktopPos: 0, // left on desktop
    },
    {
      avif: '/landing/statics/screenshot-3.avif',
      webp: '/landing/statics/screenshot-3.webp',
      src: '/landing/statics/screenshot-3.jpg',
      alt: 'Habit statistics and progress tracking',
      desktopPos: 2, // right on desktop
    },
  ];

  // Calculate scale: starts at 0.7, grows to 1.0 as you scroll up
  const minScale = 0.7;
  const maxScale = 1.0;
  
  // Function to calculate scale for each image based on desktop position
  const getImageScale = (desktopPos: number) => {
    // Middle image (desktopPos 1) scales first, then side images
    let adjustedProgress = scrollProgress;
    
    if (desktopPos === 1) {
      // Middle image: full progress
      adjustedProgress = Math.min(scrollProgress * 1.5, 1);
    } else {
      // Side images (0 and 2): delayed progress
      adjustedProgress = Math.max((scrollProgress - 0.3) * 1.5, 0);
      adjustedProgress = Math.min(adjustedProgress, 1);
    }
    
    return minScale + (maxScale - minScale) * adjustedProgress;
  };

  // Calculate rotation for side images
  const getRotation = (desktopPos: number) => {
    if (desktopPos === 1) return 0; // No rotation for middle
    
    const progress = Math.max((scrollProgress - 0.3) * 1.5, 0);
    const maxRotation = desktopPos === 0 ? 3 : -3; // Left tilts right, right tilts left
    return maxRotation * (1 - Math.min(progress, 1));
  };

  // Calculate Y offset (float up effect)
  const getYOffset = (desktopPos: number) => {
    const scale = getImageScale(desktopPos);
    const progress = (scale - minScale) / (maxScale - minScale);
    return (1 - progress) * 20; // Move up 20px as they scale
  };

  const desktopOrderClass = (desktopPos: number) =>
    desktopPos === 0 ? 'sm:order-1' : desktopPos === 1 ? 'sm:order-2' : 'sm:order-3';

  return (
    <div
      ref={containerRef}
      className="flex overflow-x-auto snap-x snap-mandatory scroll-px-6 gap-4 -mx-4 px-6 pb-2 no-scrollbar sm:w-full sm:max-w-5xl sm:mx-auto sm:px-0 sm:pb-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible"
    >
      {screenshots.map((screenshot, index) => {
        const pos = screenshot.desktopPos;
        const scale = getImageScale(pos);
        const opacity = 0.5 + (scale - minScale) / (maxScale - minScale) * 0.5;
        const rotation = getRotation(pos);
        const yOffset = getYOffset(pos);
        const shadowIntensity = (scale - minScale) / (maxScale - minScale);
        
        return (
          <figure
            key={index}
            className={`w-[72vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none transition-all duration-300 ease-out overflow-hidden rounded-xl sm:rounded-lg ${desktopOrderClass(pos)}`}
            style={
              isDesktop
                ? {
                    transform: `scale(${scale}) translateY(${yOffset}px) rotate(${rotation}deg)`,
                    opacity,
                    boxShadow: `0 ${10 + shadowIntensity * 15}px ${30 + shadowIntensity * 30}px rgba(0, 0, 0, ${0.2 + shadowIntensity * 0.3})`,
                  }
                : {
                    boxShadow: '0 14px 36px rgba(0, 0, 0, 0.4)',
                  }
            }
          >
            <picture className="contents">
              <source srcSet={screenshot.avif} type="image/avif" />
              <source srcSet={screenshot.webp} type="image/webp" />
              <img
                src={screenshot.src}
                alt={screenshot.alt}
                width={1170}
                height={2532}
                className="w-full object-cover"
                style={{
                  height: '112.5%',
                  objectPosition: 'center',
                  marginTop: '-12.5%',
                }}
                decoding="async"
                loading={index === 0 ? 'eager' : 'lazy'}
              />
            </picture>
          </figure>
        );
      })}
    </div>
  );
}
