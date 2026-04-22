const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Checkout and create order
// @route   POST /api/orders/checkout
// @access  Private
const checkout = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id }).populate(
      'items.productId'
    );

    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('No items in cart');
    }

    let totalAmount = 0;
    const orderItems = [];

    // Check stock availability for all items before proceeding
    for (const item of cart.items) {
      const product = await Product.findById(item.productId._id);
      
      if (!product || product.stock < item.quantity) {
        res.status(400);
        throw new Error(
          `Product ${item.productId.name} is out of stock or insufficient quantity`
        );
      }
      
      orderItems.push({
        productId: product._id,
        quantity: item.quantity,
        price: product.price,
      });
      
      totalAmount += product.price * item.quantity;
    }

    // Simulate Payment (80% success rate)
    const paymentSuccess = Math.random() < 0.8;

    if (!paymentSuccess) {
      res.status(400);
      throw new Error('Payment failed. Please try again.');
    }

    // Deduct stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    // Create Order
    const order = new Order({
      userId: req.user._id,
      items: orderItems,
      totalAmount,
      status: 'completed', // Payment is successful
    });

    const createdOrder = await order.save();

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json(createdOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders
// @access  Private
const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).populate(
      'items.productId',
      'name price'
    );
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

module.exports = { checkout, getUserOrders };
