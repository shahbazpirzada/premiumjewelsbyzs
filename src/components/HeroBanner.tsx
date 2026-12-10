import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { ArrowRight, ChevronLeft, ChevronRight, Droplet, ShieldCheck, Sparkles, Edit3 } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  const { setSelectedCategory, heroSlides, siteText, isAdmin, navigate } = useShop();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Auto-play slider every 6 seconds
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[currentSlideIndex] || heroSlides[0];

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % heroSlides.length);
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleExplore = (category: string) => {
    setSelectedCategory(category || 'all');
    const catalog = document.getElementById('collection-catalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative overflow-hidden bg-stone-950 text-white select-none">
      {/* Background Image Carousel Container */}
      <div className="relative min-h-[580px] lg:min-h-[660px] flex items-center">
        {/* Slides rendering with smooth cross-fade */}
        {heroSlides.map((slide, index) => {
          const isActive = index === currentSlideIndex;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.headline}
                className="w-full h-full object-cover object-center scale-105 transition-transform duration-7000 ease-out"
                referrerPolicy="no-referrer"
              />
              {/* Measured multi-stop scrim gradient for optimal legibility */}
              <div className="absolute inset-0 bg-gradient-to-r from-stone-950/95 via-stone-950/75 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-transparent to-black/40" />
            </div>
          );
        })}

        {/* Content Container */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-2xl">
            {/* Editorial kicker with Admin quick edit indicator */}
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-amber-300 font-medium mb-4">
              <span>{activeSlide.tagline}</span>
              {isAdmin && (
                <button
                  onClick={() => navigate('/admin')}
                  className="inline-flex items-center gap-1 text-[10px] bg-amber-400/20 text-amber-300 hover:bg-amber-400 hover:text-stone-950 px-2 py-0.5 rounded transition-colors cursor-pointer border border-amber-400/30"
                  title="Change slider images or text in Admin Control Room"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit Slide</span>
                </button>
              )}
            </div>

            {/* Display Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-white leading-[1.1] mb-6 [text-wrap:balance]">
              {activeSlide.headline}
            </h1>

            {/* Body Prose */}
            <p className="text-stone-300 text-base sm:text-lg font-light leading-relaxed mb-8 max-w-xl">
              {activeSlide.description}
            </p>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => handleExplore(activeSlide.category)}
                className="px-7 py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs uppercase tracking-widest transition-all duration-200 shadow-lg shadow-amber-500/20 flex items-center gap-2 group cursor-pointer"
              >
                <span>{activeSlide.ctaText || 'Shop All Collections'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => handleExplore('bracelets')}
                className="px-6 py-3.5 bg-stone-900/80 hover:bg-stone-800 text-stone-200 hover:text-white border border-stone-700/80 font-medium text-xs uppercase tracking-widest transition-colors backdrop-blur-sm cursor-pointer"
              >
                <span>Royal Spark Series</span>
              </button>
            </div>

            {/* Micro proof counter (Tabular Numbers) */}
            <div className="mt-10 pt-6 border-t border-stone-800/80 flex items-center gap-6 text-xs text-stone-400">
              <div className="flex items-center gap-2">
                <span className="font-mono text-amber-300 font-semibold text-sm">18,500+</span>
                <span>Happy Clients Across Pakistan</span>
              </div>
              <span aria-hidden="true" className="text-stone-700">·</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-amber-300 font-semibold text-sm">4.9/5.0</span>
                <span>Satisfaction Score</span>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Navigation Arrows */}
        {heroSlides.length > 1 && (
          <div className="absolute z-20 bottom-8 right-6 sm:right-12 flex items-center gap-3">
            <button
              onClick={handlePrev}
              className="p-3 rounded-full bg-stone-900/80 hover:bg-amber-500 hover:text-stone-950 text-white border border-stone-700 backdrop-blur-sm transition-colors cursor-pointer shadow-md"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-stone-950/60 rounded-full border border-stone-800 backdrop-blur-xs font-mono text-xs text-amber-300">
              <span>{currentSlideIndex + 1}</span>
              <span className="text-stone-500">/</span>
              <span>{heroSlides.length}</span>
            </div>
            <button
              onClick={handleNext}
              className="p-3 rounded-full bg-stone-900/80 hover:bg-amber-500 hover:text-stone-950 text-white border border-stone-700 backdrop-blur-sm transition-colors cursor-pointer shadow-md"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Trust Pillars Ribbon */}
      <div className="bg-stone-900 border-t border-stone-800 text-stone-300 py-3.5 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="flex items-center justify-center gap-2 text-xs">
            <Droplet className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium text-stone-200">{siteText.guaranteeWaterproof}</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium text-stone-200">{siteText.guaranteeAntiTarnish}</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium text-stone-200">{siteText.guaranteeShipping}</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium text-stone-200">{siteText.guaranteePackaging}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
