import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProductDetail } from '../hooks/useProducts';
import { ArrowLeft, Tag, Clock, Loader2, PackageX } from 'lucide-react';
import './ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: response, isLoading, isError, error } = useProductDetail(id);

    if (isLoading) {
        return (
            <div className="detail-loading-state">
                <Loader2 className="spinner-icon xl" />
                <p>Loading details...</p>
            </div>
        );
    }

    if (isError || !response?.data) {
        return (
            <div className="detail-error-state">
                <PackageX size={64} className="error-icon" />
                <h2>Product Not Found</h2>
                <p>{error?.message || "The product you're looking for doesn't exist."}</p>
                <button className="btn-back" onClick={() => navigate(-1)}>
                    <ArrowLeft size={16} /> Go Back
                </button>
            </div>
        );
    }

    const product = response.data;
    const formattedDate = new Date(product.created_at).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    return (
        <div className="product-detail-page animate-fade-in">
            <button className="btn-back" onClick={() => navigate(-1)}>
                <ArrowLeft size={16} /> Back to Dashboard
            </button>

            <div className="detail-card">
                <div className="detail-image-container">
                    {/* Using a blurry placeholder logic or just optimized image tag depending on requirements.
              For this assignment, we ensure the image has a fixed aspect ratio area to prevent layout shifts */}
                    <img
                        src={product.image_url || `https://picsum.photos/seed/${product.id}/600/600`}
                        alt={product.name}
                        className="detail-image"
                    />
                </div>

                <div className="detail-content">
                    <div className="detail-header">
                        <h1 className="detail-title">{product.name}</h1>
                        <div className="detail-price">${Number(product.price).toFixed(2)}</div>
                    </div>

                    <div className="detail-meta">
                        <span className="meta-badge">
                            <Tag size={14} />
                            {product.category}
                        </span>
                        <span className="meta-info text-muted">
                            <Clock size={14} />
                            Added on {formattedDate}
                        </span>
                    </div>

                    <div className="detail-description-box">
                        <h3 className="section-subtitle">About this product</h3>
                        <p className="detail-description">{product.description}</p>
                    </div>

                    <div className="detail-actions">
                        <button className="btn-primary">Add to Catalog</button>
                        <button className="btn-secondary">Edit Details</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
