import React from 'react';
import { useShop } from '../context/ShopContext';
import { X, Ruler, CheckCircle2 } from 'lucide-react';

export const SizeGuideModal: React.FC = () => {
  const { isSizeGuideOpen, closeSizeGuide } = useShop();

  if (!isSizeGuideOpen) return null;

  const sizeChart = [
    { us: 'US 5', uk: 'J 1/2', diameter: '15.7 mm', circ: '49.3 mm' },
    { us: 'US 6', uk: 'L 1/2', diameter: '16.5 mm', circ: '51.9 mm' },
    { us: 'US 7', uk: 'N 1/2', diameter: '17.3 mm', circ: '54.4 mm' },
    { us: 'US 8', uk: 'P 1/2', diameter: '18.1 mm', circ: '57.0 mm' },
    { us: 'US 9', uk: 'R 1/2', diameter: '18.9 mm', circ: '59.5 mm' },
    { us: 'US 10', uk: 'T 1/2', diameter: '19.8 mm', circ: '62.1 mm' }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        onClick={closeSizeGuide}
        className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs transition-opacity"
      />

      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="relative transform overflow-hidden bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-xl border border-stone-200">
          
          <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-[#FAF8F5]">
            <div className="flex items-center gap-2">
              <Ruler className="w-5 h-5 text-amber-700" />
              <h2 className="font-serif text-lg font-medium text-stone-900">
                Atelier Ring Sizing Guide
              </h2>
            </div>
            <button
              onClick={closeSizeGuide}
              className="p-1.5 text-stone-400 hover:text-stone-900 rounded-full hover:bg-stone-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h4 className="text-xs uppercase tracking-wider font-semibold text-stone-800 mb-2">
                Standard Ring Dimensions Table
              </h4>
              <div className="border border-stone-200 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-100 text-stone-700 font-semibold border-b border-stone-200">
                    <tr>
                      <th className="p-2.5">US Size</th>
                      <th className="p-2.5">UK / PK</th>
                      <th className="p-2.5">Diameter</th>
                      <th className="p-2.5">Circumference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 font-mono">
                    {sizeChart.map((row) => (
                      <tr key={row.us} className="hover:bg-amber-50/50">
                        <td className="p-2.5 font-bold text-stone-900">{row.us}</td>
                        <td className="p-2.5 text-stone-600">{row.uk}</td>
                        <td className="p-2.5 text-stone-600">{row.diameter}</td>
                        <td className="p-2.5 text-stone-600">{row.circ}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-stone-50 p-4 border border-stone-200 rounded space-y-2 text-xs text-stone-600">
              <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Easy String Method:
              </div>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Wrap a narrow strip of paper or string snug around the base of your intended finger.</li>
                <li>Mark the spot where the paper overlaps with a pen.</li>
                <li>Measure the length with a ruler in millimeters (mm) to find your circumference.</li>
                <li>Match your millimeter reading to our table above!</li>
              </ol>
            </div>

            <button
              onClick={closeSizeGuide}
              className="w-full py-2.5 bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
            >
              Got It, Return to Piece
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
