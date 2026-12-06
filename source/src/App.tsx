import { useState } from 'react';
import { Brands } from './components/Brands';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MeasureGuide } from './components/MeasureGuide';
import { SizeFinder } from './components/SizeFinder';
import { SizeGuide } from './components/SizeGuide';
import { brandCharts } from './data/brands';
import { sizeCharts } from './data/sizeCharts';
import { scrollToId } from './lib/hooks';

export function App() {
  const [guideChart, setGuideChart] = useState(sizeCharts[0].id);
  const [finderRequest, setFinderRequest] = useState({ chartId: sizeCharts[0].id, n: 0 });

  const openBrand = (brandId: string) => {
    const chart = brandCharts(brandId)[0];
    if (!chart) return;
    setGuideChart(chart.id);
    scrollToId('size-guide');
  };
  const showTable = (chartId: string) => {
    setGuideChart(chartId);
    scrollToId('size-guide');
  };
  // "Find my size" on a table: the wizard starts at the measurements for that gear and group.
  const findSize = (chartId: string) => {
    setFinderRequest((r) => ({ chartId, n: r.n + 1 }));
    scrollToId('find-your-size');
  };

  return (
    <>
      <a href="#main" className="skip-link">
        К содержанию
      </a>
      <Header />
      <main id="main">
        <Hero />
        <SizeFinder request={finderRequest} onShowTable={showTable} />
        <SizeGuide chartId={guideChart} onChartChange={setGuideChart} onFindSize={findSize} />
        <MeasureGuide />
        <Brands onOpen={openBrand} />
      </main>
      <Footer />
    </>
  );
}
