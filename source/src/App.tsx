import { useMemo, useState } from 'react';
import type { CategoryId } from './commerce/types';
import { Catalog, type CatalogFilter } from './components/Catalog';
import { Collection } from './components/Collection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MeasureGuide } from './components/MeasureGuide';
import { SizeFinder } from './components/SizeFinder';
import { SizeGuide } from './components/SizeGuide';
import { TiltDebug } from './components/TiltDebug';
import { categories } from './data/categories';
import { staticCatalog } from './data/products';
import { sizeCharts } from './data/sizeCharts';
import { scrollToId } from './lib/hooks';

export function App() {
  const products = useMemo(() => staticCatalog.list(), []);
  const counts = useMemo(() => {
    const c: Partial<Record<CategoryId, number>> = {};
    for (const p of products) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, [products]);

  const [filter, setFilter] = useState<CatalogFilter>('all');
  const [guideChart, setGuideChart] = useState(sizeCharts[0].id);
  const [finderRequest, setFinderRequest] = useState({ chartId: sizeCharts[0].id, n: 0 });

  const openCategory = (id: CategoryId) => {
    setFilter(id);
    scrollToId('catalog');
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
  const facts = [
    { value: String(categories.length), label: 'категорий экипировки' },
    { value: String(new Set(sizeCharts.map((c) => c.model)).size), label: 'модели стартовых костюмов' },
    { value: String(sizeCharts.length), label: 'размерных таблиц Speedo' },
  ];

  return (
    <>
      <a href="#main" className="skip-link">
        К содержанию
      </a>
      <Header />
      <main id="main">
        <Hero facts={facts} />
        <Collection counts={counts} onOpen={openCategory} />
        <Catalog products={products} filter={filter} onFilter={setFilter} onFit={findSize} onTable={showTable} />
        <SizeGuide chartId={guideChart} onChartChange={setGuideChart} onFindSize={findSize} />
        <SizeFinder request={finderRequest} onShowTable={showTable} />
        <MeasureGuide />
      </main>
      <Footer />
      <TiltDebug />
    </>
  );
}
