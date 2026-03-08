import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useProducts } from '../hooks/useProducts';
import { Search, SlidersHorizontal, Package, Loader2 } from 'lucide-react';
import './ProductsList.css';

const ProductsList = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [category, setCategory] = useState('');
    const [sortBy, setSortBy] = useState('created_at');

    const parentRef = useRef(null);

    // Debounce search input to prevent firing API requests on every keystroke
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
        isError,
        error
    } = useProducts({
        search: debouncedSearch,
        category,
        sortBy,
        sortOrder: 'desc'
    });

    // Flatten the pages array returned by useInfiniteQuery into a single list
    const allProducts = data ? data.pages.flatMap(page => page.data) : [];

    // Implement Virtualization for performance. 
    // It only renders items currently visible in the DOM (+ small overscan), 
    // handling 10k+ items without lag.
    const rowVirtualizer = useVirtualizer({
        count: hasNextPage ? allProducts.length + 1 : allProducts.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 100, // Approximate height of a row
        overscan: 5, // Render 5 items outside viewport
    });

    // Fetch next page when scrolling near bottom of virtual list
    useEffect(() => {
        const [lastItem] = [...rowVirtualizer.getVirtualItems()].reverse();

        if (!lastItem) return;

        if (
            lastItem.index >= allProducts.length - 1 &&
            hasNextPage &&
            !isFetchingNextPage
        ) {
            fetchNextPage();
        }
    }, [
        hasNextPage,
        fetchNextPage,
        allProducts.length,
        isFetchingNextPage,
        rowVirtualizer.getVirtualItems(),
    ]);

    return (
        <div className="products-page">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Marketplace Data</h1>
                    <p className="page-subtitle">Showing {allProducts.length} {data?.pages[0]?.meta?.total ? `out of ${data.pages[0].meta.total}` : ''} items</p>
                </div>

                <div className="filters-container">
                    <div className="search-box">
                        <Search className="search-icon" size={18} />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>

                    <div className="filter-select-group">
                        <div className="select-wrapper">
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="filter-select"
                            >
                                <option value="">All Categories</option>
                                <option value="Electronics">Electronics</option>
                                <option value="Clothing">Clothing</option>
                                <option value="Home">Home</option>
                                <option value="Toys">Toys</option>
                                <option value="Books">Books</option>
                                <option value="Sports">Sports</option>
                                <option value="Food">Food</option>
                            </select>
                        </div>

                        <div className="select-wrapper">
                            <SlidersHorizontal size={16} className="absolute left-3 top-3 text-gray-400" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="filter-select sort-select"
                            >
                                <option value="created_at">Latest</option>
                                <option value="price">Price</option>
                                <option value="name">Name</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div className="list-container-wrapper">
                {isLoading ? (
                    <div className="loading-state">
                        <Loader2 className="spinner-icon large" />
                        <p>Loading dataset...</p>
                    </div>
                ) : isError ? (
                    <div className="error-state">
                        <p>Failed to load data: {error.message}</p>
                    </div>
                ) : allProducts.length === 0 ? (
                    <div className="empty-state">
                        <Package size={48} className="empty-icon" />
                        <h3>No products found</h3>
                        <p>Try adjusting your search or category filter.</p>
                    </div>
                ) : (
                    <div
                        ref={parentRef}
                        className="virtual-list-container"
                    >
                        <div
                            className="virtual-list-inner"
                            style={{
                                height: `${rowVirtualizer.getTotalSize()}px`,
                            }}
                        >
                            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                                const isLoaderRow = virtualRow.index > allProducts.length - 1;
                                const product = allProducts[virtualRow.index];

                                return (
                                    <div
                                        key={virtualRow.index}
                                        className="virtual-row"
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: `${virtualRow.size}px`,
                                            transform: `translateY(${virtualRow.start}px)`,
                                        }}
                                    >
                                        {isLoaderRow ? (
                                            <div className="row-loader">
                                                {hasNextPage ? <Loader2 className="spinner-icon" /> : 'End of list'}
                                            </div>
                                        ) : (
                                            <div
                                                className="product-card list-mode"
                                                onClick={() => navigate(`/products/${product.id}`)}
                                            >
                                                <div className="product-image-thumb">
                                                    <img
                                                        src={product.image_url || `https://picsum.photos/seed/${product.id}/100/100`}
                                                        alt={product.name}
                                                        loading="lazy" // Native lazy loading for images
                                                        className="thumbnail"
                                                    />
                                                </div>
                                                <div className="product-info-list">
                                                    <div className="product-info-header">
                                                        <h3 className="product-name">{product.name}</h3>
                                                        <span className="product-price">${Number(product.price).toFixed(2)}</span>
                                                    </div>
                                                    <span className="product-category-badge">{product.category}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductsList;
