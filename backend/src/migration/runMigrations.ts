import mongoose from 'mongoose';
import { config } from '../config/config';
import fs from 'fs';
import path from 'path';

const migrationsPath = path.join(__dirname, './');
const migrationFiles = fs.readdirSync(migrationsPath).filter(file => file.endsWith('.ts') && file !== 'runMigrations.ts');

const runMigrations = async () => {
  try {
    await mongoose.connect(config.DB_URI);

    for (const file of migrationFiles) {
      console.log(`Running migration: ${file}`);
      const migration = require(path.join(migrationsPath, file));
      if (typeof migration.default === 'function') {
        await migration.default();
      }
    }

    console.log('All migrations executed successfully');
  } catch (error) {
    console.error('Error running migrations:', error);
  } finally {
    await mongoose.disconnect();
  }
};

runMigrations();