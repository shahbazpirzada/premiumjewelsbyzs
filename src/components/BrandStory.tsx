import React from 'react';
import { useShop } from '../context/ShopContext';
import { REVIEWS } from '../data/products';
import { Star, ShieldCheck, Gem, Award, CheckCircle2, Edit3 } from 'lucide-react';
import heroLuxury from '../assets/images/hero_luxury_jewels_1790629181044.jpg';

export const BrandStory: React.FC = () => {
  const { siteText, isAdmin, navigate } = useShop();

  return (
    <section className="py-20 bg-stone-900 text-stone-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Split Grid: Craftsmanship Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-20">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs uppercase tracking-[0.25em] text-amber-400 font-semibold">
                The Atelier Standard
              </span>
              {isAdmin && (
                <button
                  onClick={() => navigate('/admin')}
                  className="inline-flex items-center gap-1 text-[10px] bg-amber-400/20 text-amber-300 hover:bg-amber-400 hover:text-stone-950 px-2 py-0.5 rounded transition-colors cursor-pointer border border-amber-400/30"
                  title="Edit brand story in Admin Panel"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit Story Text</span>
                </button>
              )}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-white mb-6">
              {siteText.brandStoryTitle || 'Why settle for fast fashion jewellery that turns green in days?'}
            </h2>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed mb-4 font-light">
              {siteText.brandStoryParagraph1}
            </p>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed mb-6 font-light">
              {siteText.brandStoryParagraph2}
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-white">Permanent Anti-Tarnish Guarantee</h4>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Resistant to perfume, water, perspiration, and humidity. Never discolors or stains your skin.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Gem className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-white">5A Hearts & Arrows Diamond-Cut Zircon</h4>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Individually hand-prong set cubic zircons engineered for flawless diamond-grade fire and optical brilliance.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-white">Direct-to-Collector Luxury</h4>
                  <p className="text-xs text-stone-400 mt-0.5">
                    No middlemen or multi-level boutique markups. Pure luxury craftsmanship delivered right to your doorstep.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-stone-400 pt-4 border-t border-stone-800">
              <span className="font-mono text-amber-400 font-bold text-sm">
                {siteText.brandStorySignature || 'Shezi — Founder, Premium Jewels by ZS'}
              </span>
              <span>·</span>
              <span>WhatsApp: {siteText.supportPhone || '+92 339 4028297'}</span>
            </div>
          </div>

          {/* Right: Editorial Image Card */}
          <div className="relative">
            <div className="relative aspect-[4/3] rounded overflow-hidden border border-stone-800 shadow-2xl">
              <img
                src={heroLuxury}
                alt="Jewelry craftsmanship at Premium Jewels by ZS atelier"
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="text-xs uppercase tracking-widest text-amber-300 font-semibold mb-1">
                  Heirloom Craftsmanship
                </div>
                <div className="font-serif text-lg text-white">
                  "{siteText.brandStorySubtitle || 'Redefining affordable luxury fine jewelry in Pakistan'}"
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Proof & Verified Reviews */}
        <div className="pt-12 border-t border-stone-800">
          <div className="text-center max-w-xl mx-auto mb-10">
            <div className="text-xs uppercase tracking-[0.25em] text-amber-400 font-semibold mb-2">
              Collector Testimonials
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal">
              Loved by thousands across Pakistan
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((review) => (
              <div
                key={review.id}
                className="bg-stone-950/70 border border-stone-800 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex text-amber-400">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] text-stone-500 font-mono">{review.date}</span>
                  </div>

                  <h4 className="font-serif text-base text-stone-100 font-medium mb-2">
                    "{review.title}"
                  </h4>

                  <p className="text-stone-300 text-xs leading-relaxed mb-4">
                    {review.comment}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white flex items-center gap-1">
                      {review.name}
                      {review.verified && (
                        <span title="Verified Customer" className="inline-flex">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-stone-500">{review.city}</div>
                  </div>
                  <div className="text-[10px] text-amber-400 font-mono text-right max-w-[120px] truncate">
                    {review.product}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
