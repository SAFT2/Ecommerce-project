const mongoose = require('mongoose');

const Cart = require('../models/Cart');
const Product = require('../models/Product');

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const populateCart = (query) => {
  return query.populate({
    path: 'items.productId',
    select: 'name description price category stock image createdAt',
  });
};

const getCart = async (req, res, next) => {
  try {
    let cart = await populateCart(Cart.findOne({ userId: req.user._id }));

    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, items: [] });
      cart = await populateCart(Cart.findById(cart._id));
    }

    return res.status(200).json(cart);
  } catch (error) {
    return next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({ message: 'productId and quantity are required' });
    }

    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0' });
    }

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid productId' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => String(item.productId) === String(productId)
    );

    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity += parsedQuantity;
    } else {
      cart.items.push({ productId, quantity: parsedQuantity });
    }

    await cart.save();

    const populatedCart = await populateCart(Cart.findById(cart._id));
    return res.status(200).json(populatedCart);
  } catch (error) {
    return next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({ message: 'productId and quantity are required' });
    }

    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0' });
    }

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid productId' });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.find((cartItem) => String(cartItem.productId) === String(productId));
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    item.quantity = parsedQuantity;
    await cart.save();

    const populatedCart = await populateCart(Cart.findById(cart._id));
    return res.status(200).json(populatedCart);
  } catch (error) {
    return next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' });
    }

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid productId' });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const originalLength = cart.items.length;
    cart.items = cart.items.filter((item) => String(item.productId) !== String(productId));

    if (cart.items.length === originalLength) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    await cart.save();

    const populatedCart = await populateCart(Cart.findById(cart._id));
    return res.status(200).json(populatedCart);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
};