import mongoose from 'mongoose';
import { readFile } from 'node:fs/promises';

const characterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  gender: String,
  skin_color: String,
  hair_color: String,
  height: String,
  eye_color: String,
  mass: String,
  birth_year: String,
});

export const Character = mongoose.models.Character || mongoose.model('Character', characterSchema);

async function connect() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aurebesh');
}

// Optional historical name-generator prototype, not used by the static website.
// Importing this module must never connect to MongoDB or modify a database.
export async function reloadDatabase() {
  const data = JSON.parse(await readFile(new URL('../datas/names.json', import.meta.url), 'utf8'));
  await connect();
  // Update known entries without dropping any user data.
  await Character.bulkWrite(data.map(({ name, ...attributes }) => ({
    updateOne: {
      filter: { name },
      update: { $set: attributes },
      upsert: true,
    },
  })));
}

// The supplied dataset does not define categories; keep this argument for compatibility.
export async function loadNames(_category, gender) {
  await connect();
  return Character.find(gender ? { gender } : {}).distinct('name');
}
