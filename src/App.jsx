import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';

// Performance Optimization: Lazy Loading routes to reduce initial JS payload
// Instead of importing directly, we use React.lazy. This creates separate Webpack chunks.
const ProductsList = React.lazy(() => import('./pages/ProductsList'));
const ProductDetail = React.lazy(() => import('./pages/ProductDetail'));

function App() {
  return (
    <BrowserRouter>
      {/* Layout contains the React.Suspense boundary to handle lazy-loaded components */}
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<ProductsList />} />
          <Route path="products" element={<ProductsList />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="*" element={
            <div style={{ textAlign: 'center', padding: '4rem' }}>
              <h2>404 - Page Not Found</h2>
            </div>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
