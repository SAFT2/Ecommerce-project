const mongoose = require('mongoose');

const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');

const ALLOWED_STATUSES = ['pending', 'processing', 'shipped', 'delivered'];
const ALLOWED_PAYMENT_METHODS = ['telebirr', 'cbe', 'cash_on_delivery'];
const ALLOWED_PAYMENT_STATUSES = ['pending', 'paid', 'failed'];

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const transactionNotSupported = (error) => {
  const message = error?.message || '';
  return (
    message.includes('Transaction numbers are only allowed on a replica set member or mongos') ||
    message.includes('replica set') ||
    error?.codeName === 'IllegalOperation'
  );
};

const getCartWithProducts = (userId, session) => {
  let query = Cart.findOne({ userId });
  if (session) {
    query = query.session(session);
  }

  return query.populate({
    path: 'items.productId',
    select: 'name price stock',
  });
};

const buildOrderItemsAndTotal = (cart) => {
  if (!cart || !cart.items.length) {
    throw createHttpError(400, 'Cart is empty');
  }

  if (cart.items.some((item) => !item.productId)) {
    throw createHttpError(400, 'Cart contains unavailable products');
  }

  for (const item of cart.items) {
    if (item.productId.stock < item.quantity) {
      throw createHttpError(400, `Insufficient stock for ${item.productId.name}`);
    }
  }

  const orderItems = cart.items.map((item) => ({
    productId: item.productId._id,
    quantity: item.quantity,
    price: item.productId.price,
  }));

  const totalPrice = orderItems.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  return { orderItems, totalPrice };
};

const placeOrderInternal = async ({ userId, shippingAddress, paymentMethod, session = null }) => {
  const cart = await getCartWithProducts(userId, session);
  const { orderItems, totalPrice } = buildOrderItemsAndTotal(cart);

  let createdOrder = null;
  let stockDeducted = false;

  try {
    if (session) {
      [createdOrder] = await Order.create(
        [
          {
            userId,
            items: orderItems,
            totalPrice,
            shippingAddress,
            paymentMethod,
          },
        ],
        { session }
      );
    } else {
      createdOrder = await Order.create({
        userId,
        items: orderItems,
        totalPrice,
        shippingAddress,
        paymentMethod,
      });
    }

    const stockUpdates = orderItems.map((item) => ({
      updateOne: {
        filter: { _id: item.productId, stock: { $gte: item.quantity } },
        update: { $inc: { stock: -item.quantity } },
      },
    }));

    const bulkResult = await Product.bulkWrite(stockUpdates, session ? { session } : undefined);
    if (bulkResult.modifiedCount !== stockUpdates.length) {
      const latestProducts = await Product.find(
        { _id: { $in: orderItems.map((item) => item.productId) } },
        { name: 1, stock: 1 },
        session ? { session } : undefined
      );

      const latestProductMap = new Map(
        latestProducts.map((product) => [String(product._id), product])
      );

      const insufficient = orderItems.find((item) => {
        const product = latestProductMap.get(String(item.productId));
        return !product || product.stock < item.quantity;
      });

      if (insufficient) {
        const product = latestProductMap.get(String(insufficient.productId));
        const productName = product?.name || 'product';
        throw createHttpError(400, `Insufficient stock for ${productName}`);
      }

      throw createHttpError(400, 'Insufficient stock for one or more products');
    }
    stockDeducted = true;

    cart.items = [];
    await cart.save(session ? { session } : undefined);

    return createdOrder._id;
  } catch (error) {
    if (!session && createdOrder) {
      if (stockDeducted) {
        try {
          const rollbackOps = orderItems.map((item) => ({
            updateOne: {
              filter: { _id: item.productId },
              update: { $inc: { stock: item.quantity } },
            },
          }));
          await Product.bulkWrite(rollbackOps);
        } catch (rollbackError) {
          console.error('Stock rollback failed after placeOrder error:', rollbackError.message);
        }
      }

      try {
        await Order.findByIdAndDelete(createdOrder._id);
      } catch (rollbackError) {
        console.error('Order rollback failed after placeOrder error:', rollbackError.message);
      }
    }

    throw error;
  }
};

const placeOrder = async (req, res, next) => {
  try {
    if (req.user?.role === 'admin') {
      return res.status(403).json({ message: 'Admin accounts cannot place customer orders' });
    }

    const { shippingAddress, paymentMethod } = req.body;

    if (!shippingAddress || !String(shippingAddress).trim()) {
      return res.status(400).json({ message: 'shippingAddress is required' });
    }

    const normalizedPaymentMethod = paymentMethod || 'cash_on_delivery';
    if (!ALLOWED_PAYMENT_METHODS.includes(normalizedPaymentMethod)) {
      return res.status(400).json({
        message: `Invalid paymentMethod. Allowed values: ${ALLOWED_PAYMENT_METHODS.join(', ')}`,
      });
    }

    const normalizedAddress = String(shippingAddress).trim();
    let createdOrderId = null;

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        createdOrderId = await placeOrderInternal({
          userId: req.user._id,
          shippingAddress: normalizedAddress,
          paymentMethod: normalizedPaymentMethod,
          session,
        });
      });
    } catch (error) {
      if (!transactionNotSupported(error)) {
        throw error;
      }

      // Fallback for non-replica Mongo deployments where transactions are unavailable.
      createdOrderId = await placeOrderInternal({
        userId: req.user._id,
        shippingAddress: normalizedAddress,
        paymentMethod: normalizedPaymentMethod,
      });
    } finally {
      await session.endSession();
    }

    const populatedOrder = await Order.findById(createdOrderId).populate({
      path: 'items.productId',
      select: 'name',
    });

    return res.status(201).json(populatedOrder);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return next(error);
  }
};

const getUserOrders = async (req, res, next) => {
  try {
    if (req.user?.role === 'admin') {
      return res.status(403).json({ message: 'Admin accounts do not have personal customer orders' });
    }

    const orders = await Order.find({ userId: req.user._id })
      .populate({ path: 'items.productId', select: 'name' })
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);
  } catch (error) {
    return next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate({ path: 'userId', select: 'name email role' })
      .populate({ path: 'items.productId', select: 'name' })
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);
  } catch (error) {
    return next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid order id' });
    }

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;

    // For COD orders, payment is considered completed when delivery is confirmed.
    if (status === 'delivered' && order.paymentMethod === 'cash_on_delivery' && order.paymentStatus === 'pending') {
      order.paymentStatus = 'paid';
    }

    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate({ path: 'userId', select: 'name email role' })
      .populate({ path: 'items.productId', select: 'name' });

    return res.status(200).json(populatedOrder);
  } catch (error) {
    return next(error);
  }
};

const updatePaymentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid order id' });
    }

    if (!paymentStatus || !ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
      return res.status(400).json({
        message: `Invalid paymentStatus. Allowed values: ${ALLOWED_PAYMENT_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.paymentStatus = paymentStatus;
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate({ path: 'userId', select: 'name email role' })
      .populate({ path: 'items.productId', select: 'name' });

    return res.status(200).json(populatedOrder);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  placeOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus,
};