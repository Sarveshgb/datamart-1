/**
 * This is the SQL schema to create the `products` table in Supabase.
 * You can paste this in the Supabase SQL Editor to initialize the table.
 */

/*
CREATE TABLE public.products (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  price numeric(10,2) NOT NULL,
  category text,
  image_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Performance Optimization: Create indexes on commonly filtered/sorted columns
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_name_trgm ON public.products USING gin (name gin_trgm_ops); -- Assuming pg_trgm extension is enabled for fast ILIKE search
CREATE INDEX idx_products_created_at ON public.products(created_at DESC);
*/

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

// We need the service role key to bypass RLS for seeding, or just anon key if RLS is disabled
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase credentials in .env");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const categories = ['Electronics', 'Clothing', 'Home', 'Toys', 'Books', 'Sports', 'Food'];

function generateRandomProduct(index) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    return {
        name: `Product ${index} - ${category}`,
        description: `This is a long description for product ${index}. It contains vital details about the item that the customer might want to read in the detail view.`,
        price: parseFloat((Math.random() * 500 + 10).toFixed(2)),
        category: category,
        image_url: `https://picsum.photos/seed/${index}/300/300`, // Using dummy images
    };
}

async function seed() {
    console.log('Starting seed process...');

    const TOTAL_RECORDS = 10000;
    const BATCH_SIZE = 1000;

    for (let i = 0; i < TOTAL_RECORDS; i += BATCH_SIZE) {
        const batch = [];
        for (let j = 0; j < BATCH_SIZE; j++) {
            batch.push(generateRandomProduct(i + j));
        }

        console.log(`Inserting batch ${i} to ${i + BATCH_SIZE - 1}...`);
        const { error } = await supabase.from('products').insert(batch);

        if (error) {
            console.error('Error inserting batch:', error);
            process.exit(1);
        }
    }

    console.log(`Successfully inserted ${TOTAL_RECORDS} products.`);
}

seed().catch(console.error);
