const mongoose = require('mongoose');

const Product = require('../models/Product');

const validateProductId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

const escapeRegex = (value = '') => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock, image } = req.body;

    if (!name || !description || price === undefined || !category || stock === undefined) {
      return res.status(400).json({
        message: 'Name, description, price, category, and stock are required',
      });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      stock,
      image,
    });

    return res.status(201).json(product);
  } catch (error) {
    return next(error);
  }
};

const getAllProducts = async (req, res, next) => {
  try {
    const { search = '', category = '', minPrice, maxPrice, sort = 'newest' } = req.query;
    const filters = {};
    const normalizedSort = String(sort).trim();

    const sortConfig = {
      newest: { createdAt: -1 },
      price_asc: { price: 1, createdAt: -1 },
      price_desc: { price: -1, createdAt: -1 },
      name_asc: { name: 1, createdAt: -1 },
    }[normalizedSort] || { createdAt: -1 };

    if (String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filters.$or = [{ name: regex }, { description: regex }];
    }

    if (String(category).trim()) {
      filters.category = new RegExp(`^${escapeRegex(String(category).trim())}$`, 'i');
    }

    const parsedMin = Number(minPrice);
    const parsedMax = Number(maxPrice);
    const hasMin = minPrice !== undefined && Number.isFinite(parsedMin) && parsedMin >= 0;
    const hasMax = maxPrice !== undefined && Number.isFinite(parsedMax) && parsedMax >= 0;

    if (hasMin || hasMax) {
      filters.price = {};
      if (hasMin) filters.price.$gte = parsedMin;
      if (hasMax) filters.price.$lte = parsedMax;
    }

    const products = await Product.find(filters).sort(sortConfig);
    return res.status(200).json(products);
  } catch (error) {
    return next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateProductId(id)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json(product);
  } catch (error) {
    return next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateProductId(id)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { name, description, price, category, stock, image } = req.body;

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;
    if (stock !== undefined) product.stock = stock;
    if (image !== undefined) product.image = image;

    const updatedProduct = await product.save();
    return res.status(200).json(updatedProduct);
  } catch (error) {
    return next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateProductId(id)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await product.deleteOne();

    return res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};