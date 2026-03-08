const supabase = require('../config/supabase');

// Fetch a list of products with pagination, sorting, and basic filtering
// We implement keyset cursor pagination or simple offset depending on what the client sends.
const getProducts = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 50,
            search = '',
            category = '',
            sortBy = 'created_at',
            sortOrder = 'desc'
        } = req.query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const offset = (pageNum - 1) * limitNum;

        // Building the query
        // We only select the necessary columns to minimize payload size (Performance optimization)
        let query = supabase
            .from('products')
            .select('id, name, price, category, image_url', { count: 'exact' });

        // Filtering
        if (search) {
            query = query.ilike('name', `%${search}%`);
        }
        if (category) {
            query = query.eq('category', category);
        }

        // Sorting and Pagination
        query = query
            .order(sortBy, { ascending: sortOrder === 'asc' })
            .range(offset, offset + limitNum - 1);

        const { data, error, count } = await query;

        if (error) {
            throw error;
        }

        // Explicitly sending cache-control headers can help browsers/proxies cache these common requests
        // Using a short max-age for demonstration on list endpoint
        res.set('Cache-Control', 'public, max-age=60');

        res.status(200).json({
            data,
            meta: {
                total: count,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil((count || 0) / limitNum)
            }
        });

    } catch (err) {
        next(err);
    }
};

// Fetch a single product's detailed information
const getProductById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const { data, error } = await supabase
            .from('products')
            .select('*') // Select all for detail view
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: 'Product not found' });
            }
            throw error;
        }

        // Caching for a longer time for single items as they change less frequently
        res.set('Cache-Control', 'public, max-age=300');

        res.status(200).json({ data });

    } catch (err) {
        next(err);
    }
};

module.exports = {
    getProducts,
    getProductById
};
