require('dotenv').config();
const { sequelize, User, Category, Product, ProductImage } = require('../models');

const categories = [
  { name: 'Electronics', description: 'Phones, laptops, gadgets and more', imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400' },
  { name: 'Fashion', description: 'Clothing, shoes, and accessories', imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400' },
  { name: 'Home & Kitchen', description: 'Furniture, appliances, and decor', imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400' },
  { name: 'Health & Beauty', description: 'Skincare, supplements, and wellness', imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400' },
  { name: 'Sports & Outdoors', description: 'Fitness equipment and outdoor gear', imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400' },
];

const products = [
  {
    name: 'iPhone 15 Pro Max',
    description: 'Latest Apple flagship with A17 Pro chip, titanium frame, and 48MP camera system.',
    price: 1299999,
    compareAtPrice: 1499999,
    stock: 50,
    sku: 'APPL-I15PM-256',
    brand: 'Apple',
    weight: 0.221,
    isFeatured: true,
    categorySlug: 'electronics',
    images: [
      { url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600', isPrimary: true, altText: 'iPhone 15 Pro Max' },
    ],
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Samsung\'s best with 200MP camera, built-in S Pen, and Snapdragon 8 Gen 3.',
    price: 1199999,
    compareAtPrice: null,
    stock: 30,
    sku: 'SMSNG-S24U-512',
    brand: 'Samsung',
    weight: 0.232,
    isFeatured: true,
    categorySlug: 'electronics',
    images: [
      { url: 'https://images.unsplash.com/photo-1706526740046-0775d84af32d?w=600', isPrimary: true, altText: 'Samsung S24 Ultra' },
    ],
  },
  {
    name: 'Men\'s Classic Polo Shirt',
    description: 'Premium cotton polo with a modern slim fit, available in multiple colors.',
    price: 12500,
    compareAtPrice: 17500,
    stock: 200,
    sku: 'FASH-MPOLO-M-BLU',
    brand: 'Zara',
    weight: 0.3,
    isFeatured: false,
    categorySlug: 'fashion',
    images: [
      { url: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600', isPrimary: true, altText: 'Men polo shirt' },
    ],
  },
  {
    name: 'Dyson V15 Detect Cordless Vacuum',
    description: 'Laser-detect technology reveals hidden dust with powerful 240AW suction.',
    price: 385000,
    compareAtPrice: 450000,
    stock: 15,
    sku: 'DYSN-V15-DETECT',
    brand: 'Dyson',
    weight: 3.1,
    isFeatured: true,
    categorySlug: 'home-kitchen',
    images: [
      { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', isPrimary: true, altText: 'Dyson Vacuum' },
    ],
  },
  {
    name: 'CeraVe Moisturising Cream 340g',
    description: 'Developed with dermatologists. Hydrates and restores the protective skin barrier.',
    price: 8500,
    compareAtPrice: null,
    stock: 500,
    sku: 'CERV-MOIST-340G',
    brand: 'CeraVe',
    weight: 0.35,
    isFeatured: false,
    categorySlug: 'health-beauty',
    images: [
      { url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600', isPrimary: true, altText: 'CeraVe Cream' },
    ],
  },
  {
    name: 'Bowflex SelectTech 552 Dumbbells',
    description: 'Adjustable dumbbells replacing 15 sets of weights. 2.3kg to 23.6kg range.',
    price: 195000,
    compareAtPrice: 250000,
    stock: 20,
    sku: 'BWFX-SELTECH-552',
    brand: 'Bowflex',
    weight: 28,
    isFeatured: false,
    categorySlug: 'sports-outdoors',
    images: [
      { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600', isPrimary: true, altText: 'Bowflex Dumbbells' },
    ],
  },
];

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('🌱 Starting seed...\n');

    // Create admin user
    const [admin, adminCreated] = await User.findOrCreate({
      where: { email: 'admin@retailapi.com' },
      defaults: {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@retailapi.com',
        password: 'Admin@1234',
        role: 'admin',
        phone: '+2348000000000',
      },
    });
    console.log(`👤 Admin user: ${adminCreated ? 'CREATED' : 'already exists'} — admin@retailapi.com / Admin@1234`);

    // Create demo user
    const [demo, demoCreated] = await User.findOrCreate({
      where: { email: 'user@retailapi.com' },
      defaults: {
        firstName: 'Demo',
        lastName: 'Customer',
        email: 'user@retailapi.com',
        password: 'User@1234',
        role: 'user',
        phone: '+2348012345678',
      },
    });
    console.log(`👤 Demo user: ${demoCreated ? 'CREATED' : 'already exists'} — user@retailapi.com / User@1234`);

    // Create categories
    const categoryMap = {};
    for (const cat of categories) {
      const [category, created] = await Category.findOrCreate({
        where: { slug: cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
        defaults: cat,
      });
      categoryMap[cat.name] = category;
      console.log(`📦 Category "${cat.name}": ${created ? 'CREATED' : 'already exists'}`);
    }

    // Create sub-categories
    const phonesCat = await Category.findOrCreate({
      where: { slug: 'smartphones' },
      defaults: {
        name: 'Smartphones',
        description: 'All smartphones',
        parentId: categoryMap['Electronics'].id,
      },
    });
    console.log(`📦 Sub-category "Smartphones": ${phonesCat[1] ? 'CREATED' : 'already exists'}`);

    // Create products
    for (const prod of products) {
      const { images, categorySlug, ...productData } = prod;

      // Find category by slug
      const category = await Category.findOne({ where: { slug: categorySlug } });
      if (!category) {
        console.warn(`⚠️  Category not found for slug: ${categorySlug}`);
        continue;
      }

      const [product, created] = await Product.findOrCreate({
        where: { sku: prod.sku },
        defaults: { ...productData, categoryId: category.id },
      });

      if (created && images?.length) {
        for (const img of images) {
          await ProductImage.create({ ...img, productId: product.id });
        }
      }

      console.log(`🛍️  Product "${prod.name}": ${created ? 'CREATED' : 'already exists'}`);
    }

    console.log('\n✅ Seed complete!\n');
    console.log('─────────────────────────────────────────');
    console.log('  Admin login : admin@retailapi.com / Admin@1234');
    console.log('  User login  : user@retailapi.com  / User@1234');
    console.log('─────────────────────────────────────────');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
