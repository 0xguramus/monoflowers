-- Options of a product (quantity or size, each with its own price), stored as JSON in one column.
-- Run once, BEFORE deploying the code that uses it. The previous version of the site ignores the column.
ALTER TABLE products ADD COLUMN options TEXT NOT NULL DEFAULT '';
