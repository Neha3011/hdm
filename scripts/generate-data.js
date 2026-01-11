#!/usr/bin/env node

/**
 * HBase Test Data Generator
 * ==========================
 * 
 * This script generates comprehensive test data for HBase Desktop Manager.
 * It creates multiple namespaces, tables with various column families,
 * and populates them with realistic data.
 * 
 * Usage:
 *   node scripts/generate-data.js
 * 
 * Note: Requires the backend to be running (pnpm dev:backend)
 */

const API_BASE = 'http://localhost:3001/api';

// ============================================
// Helper Functions
// ============================================

async function api(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) options.body = JSON.stringify(body);
  
  const res = await fetch(`${API_BASE}${endpoint}`, options);
  const json = await res.json();
  
  if (!res.ok) {
    throw new Error(json.error?.message || 'API Error');
  }
  return json.data;
}

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// ============================================
// Test Data Generators
// ============================================

const FIRST_NAMES = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason',
  'Isabella', 'William', 'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia',
  'Lucas', 'Harper', 'Henry', 'Evelyn', 'Alexander', 'Luna', 'Sebastian'
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
  'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'
];

const CITIES = [
  'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
  'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Seattle',
  'Denver', 'Boston', 'Nashville', 'Portland', 'Miami', 'Atlanta'
];

const COUNTRIES = ['USA', 'Canada', 'UK', 'Germany', 'France', 'Japan', 'Australia'];

const PRODUCTS = [
  { name: 'Laptop Pro 15', category: 'Electronics', price: 1299.99 },
  { name: 'Wireless Mouse', category: 'Electronics', price: 49.99 },
  { name: 'USB-C Hub', category: 'Electronics', price: 79.99 },
  { name: 'Mechanical Keyboard', category: 'Electronics', price: 149.99 },
  { name: '4K Monitor', category: 'Electronics', price: 599.99 },
  { name: 'Standing Desk', category: 'Furniture', price: 449.99 },
  { name: 'Ergonomic Chair', category: 'Furniture', price: 349.99 },
  { name: 'Desk Lamp', category: 'Furniture', price: 59.99 },
  { name: 'Notebook Set', category: 'Office', price: 19.99 },
  { name: 'Pen Pack', category: 'Office', price: 9.99 },
  { name: 'Headphones', category: 'Electronics', price: 199.99 },
  { name: 'Webcam HD', category: 'Electronics', price: 89.99 },
];

const EVENT_TYPES = ['page_view', 'click', 'scroll', 'form_submit', 'purchase', 'signup', 'login', 'logout'];
const PAGES = ['/home', '/products', '/cart', '/checkout', '/profile', '/settings', '/about', '/contact'];
const BROWSERS = ['Chrome', 'Firefox', 'Safari', 'Edge'];
const DEVICES = ['Desktop', 'Mobile', 'Tablet'];
const OS_LIST = ['Windows', 'macOS', 'Linux', 'iOS', 'Android'];

const LOG_LEVELS = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
const SERVICES = ['api-gateway', 'user-service', 'order-service', 'payment-service', 'notification-service'];

const SENSOR_TYPES = ['temperature', 'humidity', 'pressure', 'motion', 'light'];
const LOCATIONS = ['warehouse-a', 'warehouse-b', 'office-1', 'office-2', 'server-room'];

// ============================================
// Table Definitions
// ============================================

const TABLES = {
  // 1. Users table - typical user data
  users: {
    namespace: 'default',
    columnFamilies: [
      { name: 'info', maxVersions: 3 },
      { name: 'contact', maxVersions: 1 },
      { name: 'preferences', maxVersions: 1 },
      { name: 'stats', maxVersions: 10 },
    ],
    generateRow: (i) => {
      const firstName = randomChoice(FIRST_NAMES);
      const lastName = randomChoice(LAST_NAMES);
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`;
      
      return {
        rowKey: `user_${String(i).padStart(6, '0')}`,
        cells: [
          { family: 'info', qualifier: 'first_name', value: firstName },
          { family: 'info', qualifier: 'last_name', value: lastName },
          { family: 'info', qualifier: 'age', value: String(randomInt(18, 65)) },
          { family: 'info', qualifier: 'gender', value: randomChoice(['M', 'F', 'O']) },
          { family: 'info', qualifier: 'created_at', value: formatDate(randomDate(new Date(2020, 0, 1), new Date())) },
          { family: 'contact', qualifier: 'email', value: email },
          { family: 'contact', qualifier: 'phone', value: `+1-${randomInt(200, 999)}-${randomInt(100, 999)}-${randomInt(1000, 9999)}` },
          { family: 'contact', qualifier: 'city', value: randomChoice(CITIES) },
          { family: 'contact', qualifier: 'country', value: randomChoice(COUNTRIES) },
          { family: 'preferences', qualifier: 'theme', value: randomChoice(['dark', 'light', 'system']) },
          { family: 'preferences', qualifier: 'language', value: randomChoice(['en', 'es', 'fr', 'de', 'ja']) },
          { family: 'preferences', qualifier: 'notifications', value: randomChoice(['all', 'important', 'none']) },
          { family: 'stats', qualifier: 'login_count', value: String(randomInt(1, 500)) },
          { family: 'stats', qualifier: 'last_login', value: formatDate(randomDate(new Date(2024, 0, 1), new Date())) },
        ],
      };
    },
    count: 100,
  },

  // 2. Products table - e-commerce product catalog
  products: {
    namespace: 'default',
    columnFamilies: [
      { name: 'details', maxVersions: 5 },
      { name: 'inventory', maxVersions: 100 },
      { name: 'pricing', maxVersions: 50 },
      { name: 'media', maxVersions: 1 },
    ],
    generateRow: (i) => {
      const product = PRODUCTS[i % PRODUCTS.length];
      const sku = `SKU-${String(i).padStart(6, '0')}`;
      
      return {
        rowKey: sku,
        cells: [
          { family: 'details', qualifier: 'name', value: `${product.name} v${Math.floor(i / PRODUCTS.length) + 1}` },
          { family: 'details', qualifier: 'category', value: product.category },
          { family: 'details', qualifier: 'description', value: `High-quality ${product.name.toLowerCase()} for professional use.` },
          { family: 'details', qualifier: 'brand', value: randomChoice(['TechCorp', 'ProGear', 'EliteMax', 'ValuePlus']) },
          { family: 'details', qualifier: 'weight_kg', value: String(randomFloat(0.1, 10)) },
          { family: 'inventory', qualifier: 'quantity', value: String(randomInt(0, 500)) },
          { family: 'inventory', qualifier: 'warehouse', value: randomChoice(['WH-EAST', 'WH-WEST', 'WH-CENTRAL']) },
          { family: 'inventory', qualifier: 'reorder_level', value: String(randomInt(10, 50)) },
          { family: 'pricing', qualifier: 'base_price', value: String(product.price) },
          { family: 'pricing', qualifier: 'sale_price', value: String((product.price * randomFloat(0.7, 0.95)).toFixed(2)) },
          { family: 'pricing', qualifier: 'currency', value: 'USD' },
          { family: 'media', qualifier: 'image_url', value: `https://cdn.example.com/products/${sku}.jpg` },
          { family: 'media', qualifier: 'thumbnail_url', value: `https://cdn.example.com/products/${sku}_thumb.jpg` },
        ],
      };
    },
    count: 50,
  },

  // 3. Orders table - e-commerce orders
  orders: {
    namespace: 'default',
    columnFamilies: [
      { name: 'info', maxVersions: 1 },
      { name: 'customer', maxVersions: 1 },
      { name: 'shipping', maxVersions: 5 },
      { name: 'payment', maxVersions: 1 },
    ],
    generateRow: (i) => {
      const orderDate = randomDate(new Date(2024, 0, 1), new Date());
      const status = randomChoice(['pending', 'processing', 'shipped', 'delivered', 'cancelled']);
      
      return {
        rowKey: `ORD-${formatDate(orderDate).replace(/-/g, '')}-${String(i).padStart(6, '0')}`,
        cells: [
          { family: 'info', qualifier: 'order_date', value: orderDate.toISOString() },
          { family: 'info', qualifier: 'status', value: status },
          { family: 'info', qualifier: 'total_items', value: String(randomInt(1, 10)) },
          { family: 'info', qualifier: 'subtotal', value: String(randomFloat(10, 500)) },
          { family: 'info', qualifier: 'tax', value: String(randomFloat(1, 50)) },
          { family: 'info', qualifier: 'total', value: String(randomFloat(15, 550)) },
          { family: 'customer', qualifier: 'user_id', value: `user_${String(randomInt(1, 100)).padStart(6, '0')}` },
          { family: 'customer', qualifier: 'email', value: `customer${i}@example.com` },
          { family: 'shipping', qualifier: 'address', value: `${randomInt(100, 9999)} ${randomChoice(['Main', 'Oak', 'Maple', 'Cedar'])} St` },
          { family: 'shipping', qualifier: 'city', value: randomChoice(CITIES) },
          { family: 'shipping', qualifier: 'country', value: 'USA' },
          { family: 'shipping', qualifier: 'zip', value: String(randomInt(10000, 99999)) },
          { family: 'shipping', qualifier: 'carrier', value: randomChoice(['FedEx', 'UPS', 'USPS', 'DHL']) },
          { family: 'shipping', qualifier: 'tracking', value: status !== 'pending' ? generateUUID().toUpperCase() : '' },
          { family: 'payment', qualifier: 'method', value: randomChoice(['credit_card', 'debit_card', 'paypal', 'apple_pay']) },
          { family: 'payment', qualifier: 'status', value: status === 'cancelled' ? 'refunded' : 'completed' },
        ],
      };
    },
    count: 200,
  },

  // 4. Events table (in analytics namespace) - web analytics
  events: {
    namespace: 'analytics',
    columnFamilies: [
      { name: 'event', maxVersions: 1 },
      { name: 'user', maxVersions: 1 },
      { name: 'device', maxVersions: 1 },
      { name: 'geo', maxVersions: 1 },
    ],
    generateRow: (i) => {
      const timestamp = randomDate(new Date(2024, 10, 1), new Date());
      const eventType = randomChoice(EVENT_TYPES);
      
      return {
        rowKey: `${timestamp.getTime()}_${generateUUID().slice(0, 8)}`,
        cells: [
          { family: 'event', qualifier: 'type', value: eventType },
          { family: 'event', qualifier: 'page', value: randomChoice(PAGES) },
          { family: 'event', qualifier: 'timestamp', value: timestamp.toISOString() },
          { family: 'event', qualifier: 'session_id', value: generateUUID() },
          { family: 'event', qualifier: 'duration_ms', value: String(randomInt(100, 30000)) },
          { family: 'user', qualifier: 'user_id', value: Math.random() > 0.3 ? `user_${String(randomInt(1, 100)).padStart(6, '0')}` : 'anonymous' },
          { family: 'user', qualifier: 'is_new', value: String(Math.random() > 0.7) },
          { family: 'device', qualifier: 'browser', value: randomChoice(BROWSERS) },
          { family: 'device', qualifier: 'device_type', value: randomChoice(DEVICES) },
          { family: 'device', qualifier: 'os', value: randomChoice(OS_LIST) },
          { family: 'device', qualifier: 'screen_resolution', value: randomChoice(['1920x1080', '1366x768', '2560x1440', '375x812']) },
          { family: 'geo', qualifier: 'country', value: randomChoice(COUNTRIES) },
          { family: 'geo', qualifier: 'city', value: randomChoice(CITIES) },
          { family: 'geo', qualifier: 'ip_hash', value: generateUUID().slice(0, 16) },
        ],
      };
    },
    count: 500,
  },

  // 5. Metrics table (in analytics namespace) - time-series metrics
  metrics: {
    namespace: 'analytics',
    columnFamilies: [
      { name: 'hourly', maxVersions: 24 },
      { name: 'daily', maxVersions: 365 },
    ],
    generateRow: (i) => {
      const date = new Date(2024, 10, 1);
      date.setHours(date.getHours() + i);
      const metricName = randomChoice(['page_views', 'active_users', 'requests', 'errors', 'latency_ms']);
      
      return {
        rowKey: `${metricName}_${date.toISOString().slice(0, 13).replace(/[-:T]/g, '')}`,
        cells: [
          { family: 'hourly', qualifier: 'count', value: String(randomInt(100, 10000)) },
          { family: 'hourly', qualifier: 'min', value: String(randomInt(1, 100)) },
          { family: 'hourly', qualifier: 'max', value: String(randomInt(500, 5000)) },
          { family: 'hourly', qualifier: 'avg', value: String(randomFloat(100, 1000)) },
          { family: 'hourly', qualifier: 'p95', value: String(randomFloat(200, 2000)) },
          { family: 'hourly', qualifier: 'p99', value: String(randomFloat(500, 3000)) },
          { family: 'daily', qualifier: 'total', value: String(randomInt(10000, 100000)) },
        ],
      };
    },
    count: 168, // 1 week of hourly data
  },

  // 6. Logs table (in logs namespace) - application logs
  logs: {
    namespace: 'logs',
    columnFamilies: [
      { name: 'log', maxVersions: 1 },
      { name: 'context', maxVersions: 1 },
    ],
    generateRow: (i) => {
      const timestamp = randomDate(new Date(2024, 10, 1), new Date());
      const level = randomChoice(LOG_LEVELS);
      const service = randomChoice(SERVICES);
      
      const messages = {
        DEBUG: 'Processing request with parameters',
        INFO: 'Request completed successfully',
        WARN: 'High memory usage detected',
        ERROR: 'Failed to connect to database',
        FATAL: 'Service crashed unexpectedly',
      };
      
      return {
        rowKey: `${timestamp.getTime()}_${service}_${generateUUID().slice(0, 8)}`,
        cells: [
          { family: 'log', qualifier: 'level', value: level },
          { family: 'log', qualifier: 'message', value: messages[level] },
          { family: 'log', qualifier: 'timestamp', value: timestamp.toISOString() },
          { family: 'log', qualifier: 'service', value: service },
          { family: 'context', qualifier: 'trace_id', value: generateUUID() },
          { family: 'context', qualifier: 'span_id', value: generateUUID().slice(0, 16) },
          { family: 'context', qualifier: 'host', value: `${service}-${randomInt(1, 5)}.prod.internal` },
          { family: 'context', qualifier: 'pod', value: `${service}-${generateUUID().slice(0, 8)}` },
          { family: 'context', qualifier: 'version', value: `v${randomInt(1, 3)}.${randomInt(0, 9)}.${randomInt(0, 20)}` },
        ],
      };
    },
    count: 300,
  },

  // 7. IoT Sensors table (in iot namespace) - sensor readings
  sensors: {
    namespace: 'iot',
    columnFamilies: [
      { name: 'reading', maxVersions: 1000 },
      { name: 'device', maxVersions: 1 },
      { name: 'alert', maxVersions: 10 },
    ],
    generateRow: (i) => {
      const timestamp = randomDate(new Date(2024, 10, 1), new Date());
      const sensorType = randomChoice(SENSOR_TYPES);
      const location = randomChoice(LOCATIONS);
      const deviceId = `sensor_${sensorType}_${String(i % 20).padStart(3, '0')}`;
      
      const readings = {
        temperature: { value: randomFloat(15, 35), unit: '°C' },
        humidity: { value: randomFloat(30, 80), unit: '%' },
        pressure: { value: randomFloat(980, 1030), unit: 'hPa' },
        motion: { value: randomChoice(['detected', 'none']), unit: '' },
        light: { value: randomInt(0, 1000), unit: 'lux' },
      };
      
      const reading = readings[sensorType];
      const isAlert = sensorType === 'temperature' && reading.value > 30;
      
      return {
        rowKey: `${deviceId}_${timestamp.getTime()}`,
        cells: [
          { family: 'reading', qualifier: 'value', value: String(reading.value) },
          { family: 'reading', qualifier: 'unit', value: reading.unit },
          { family: 'reading', qualifier: 'timestamp', value: timestamp.toISOString() },
          { family: 'reading', qualifier: 'quality', value: String(randomFloat(0.9, 1.0, 3)) },
          { family: 'device', qualifier: 'id', value: deviceId },
          { family: 'device', qualifier: 'type', value: sensorType },
          { family: 'device', qualifier: 'location', value: location },
          { family: 'device', qualifier: 'firmware', value: `v${randomInt(1, 3)}.${randomInt(0, 9)}` },
          { family: 'device', qualifier: 'battery', value: String(randomInt(20, 100)) },
          ...(isAlert ? [
            { family: 'alert', qualifier: 'type', value: 'high_temperature' },
            { family: 'alert', qualifier: 'threshold', value: '30' },
            { family: 'alert', qualifier: 'severity', value: 'warning' },
          ] : []),
        ],
      };
    },
    count: 1000,
  },

  // 8. Sessions table - user sessions
  sessions: {
    namespace: 'default',
    columnFamilies: [
      { name: 'session', maxVersions: 1 },
      { name: 'activity', maxVersions: 100 },
    ],
    generateRow: (i) => {
      const startTime = randomDate(new Date(2024, 10, 1), new Date());
      const duration = randomInt(60, 3600);
      const endTime = new Date(startTime.getTime() + duration * 1000);
      
      return {
        rowKey: `session_${generateUUID()}`,
        cells: [
          { family: 'session', qualifier: 'user_id', value: `user_${String(randomInt(1, 100)).padStart(6, '0')}` },
          { family: 'session', qualifier: 'start_time', value: startTime.toISOString() },
          { family: 'session', qualifier: 'end_time', value: endTime.toISOString() },
          { family: 'session', qualifier: 'duration_seconds', value: String(duration) },
          { family: 'session', qualifier: 'ip_address', value: `${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}` },
          { family: 'activity', qualifier: 'page_views', value: String(randomInt(1, 50)) },
          { family: 'activity', qualifier: 'actions', value: String(randomInt(0, 100)) },
          { family: 'activity', qualifier: 'last_page', value: randomChoice(PAGES) },
        ],
      };
    },
    count: 150,
  },
};

// ============================================
// Main Script
// ============================================

async function main() {
  console.log('');
  console.log('🗄️  HBase Test Data Generator');
  console.log('==============================');
  console.log('');

  try {
    // Test connection
    console.log('📡 Testing connection to backend...');
    await api('/health');
    console.log('   ✅ Backend is running\n');

    // Connect to HBase (using mock for now)
    console.log('🔌 Connecting to HBase...');
    await api('/connections/connect', 'POST', {
      name: 'Local',
      host: 'localhost',
      port: 9090,
      protocol: 'thrift',
    });
    console.log('   ✅ Connected\n');

    // Create namespaces
    const namespaces = ['analytics', 'logs', 'iot'];
    console.log('📁 Creating namespaces...');
    for (const ns of namespaces) {
      try {
        await api('/namespaces', 'POST', { name: ns });
        console.log(`   ✅ Created namespace: ${ns}`);
      } catch (e) {
        console.log(`   ⚠️  Namespace ${ns} already exists or error`);
      }
    }
    console.log('');

    // Create tables and populate data
    for (const [tableName, config] of Object.entries(TABLES)) {
      console.log(`📊 Creating table: ${config.namespace}:${tableName}`);
      
      try {
        // Create table
        await api('/tables', 'POST', {
          name: tableName,
          namespace: config.namespace,
          columnFamilies: config.columnFamilies,
        });
        console.log(`   ✅ Table created`);
      } catch (e) {
        console.log(`   ⚠️  Table exists or error: ${e.message}`);
      }

      // Generate and insert data
      console.log(`   📝 Generating ${config.count} rows...`);
      let inserted = 0;
      
      for (let i = 1; i <= config.count; i++) {
        const row = config.generateRow(i);
        try {
          await api(`/data/${tableName}/rows?namespace=${config.namespace}`, 'POST', row);
          inserted++;
          
          // Progress indicator
          if (i % 50 === 0 || i === config.count) {
            process.stdout.write(`   Progress: ${i}/${config.count} rows\r`);
          }
        } catch (e) {
          // Continue on error
        }
      }
      
      console.log(`   ✅ Inserted ${inserted} rows\n`);
    }

    console.log('');
    console.log('🎉 Data generation complete!');
    console.log('');
    console.log('Summary:');
    console.log('─────────────────────────────────');
    console.log('Namespaces: default, analytics, logs, iot');
    console.log('');
    console.log('Tables:');
    for (const [name, config] of Object.entries(TABLES)) {
      console.log(`  • ${config.namespace}:${name} (${config.count} rows, ${config.columnFamilies.length} column families)`);
    }
    console.log('');
    console.log('Open http://localhost:5173 to explore the data!');
    console.log('');

  } catch (error) {
    console.error('');
    console.error('❌ Error:', error.message);
    console.error('');
    console.error('Make sure the backend is running: pnpm dev:backend');
    console.error('');
    process.exit(1);
  }
}

main();
