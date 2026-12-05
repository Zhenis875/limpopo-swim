import { useMemo, useState } from 'react';
import { Brands } from './components/Brands';
import { Footer } from './components/Footer';
import { GearSection } from './components/GearSection';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MeasureGuide } from './components/MeasureGuide';
import { SizeFinder } from './components/SizeFinder';
import { SizeGuide } from './components/SizeGuide';
import { brandCharts, brandsWithCharts } from './data/brands';
import { sizeCharts, type GearId } from './data/sizeCharts';
import { scrollToId } from './lib/hooks';
import { firstChartOfGear, gearsWithCharts } from './lib/charts';

export function App() {
  const [guideChart, setGuideChart] = useState(sizeCharts[0].id);
  const [finderRequest, setFinderRequest] = useState({ chartId: sizeCharts[0].id, n: 0 });

  const openGear = (gear: GearId) => {
    const chart = firstChartOfGear(gear);
    if (!chart) return;
    setFinderRequest((r) => ({ chartId: chart.id, n: r.n + 1 }));
    setGuideChart(chart.id);
    scrollToId('find-your-size');
  };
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
  const findSize = (chartId: string) => {
    setFinderRequest((r) => ({ chartId, n: r.n + 1 }));
    scrollToId('find-your-size');
  };

  // Hero figures are counted from the data, never typed in.
  const facts = useMemo(
    () => [
      { value: String(brandsWithCharts().length), label: 'бренда с таблицами размеров' },
      { value: String(sizeCharts.length), label: 'размерных таблиц' },
      { value: String(gearsWithCharts().length), label: 'типа снаряжения' },
    ],
    [],
  );

  return (
    <>
      <a href="#main" className="skip-link">
        К содержанию
      </a>
      <Header />
      <main id="main">
        <Hero facts={facts} />
        <GearSection onOpen={openGear} />
        <Brands onOpen={openBrand} />
        <SizeGuide chartId={guideChart} onChartChange={setGuideChart} onFindSize={findSize} />
        <SizeFinder request={finderRequest} onShowTable={showTable} />
        <MeasureGuide />
      </main>
      <Footer />
    </>
  );
}
