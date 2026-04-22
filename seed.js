const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Product = require('./models/Product');

dotenv.config();
connectDB();

const importData = async () => {
  try {
    await Product.deleteMany(); // Clear existing products

    const sampleProducts = [
      {
        name: 'Boat Headphones',
        price: 299.99,
        category: 'Audio',
        stock: 50,
        description: 'Premium wireless over-ear noise-canceling headphones.'
      },
      {
        name: 'Noise Watch Pro',
        price: 349.99,
        category: 'Wearables',
        stock: 25,
        description: 'Elegant smartwatch with titanium band and neon UI.'
      },
      {
        name: 'Logitech Keyboard',
        price: 149.99,
        category: 'Peripherals',
        stock: 10,
        description: 'Low-profile mechanical keyboard with RGB underglow.'
      }
    ];

    await Product.insertMany(sampleProducts);
    console.log('Products Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();
