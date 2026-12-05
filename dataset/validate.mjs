import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = __dirname;
const schemaPath = path.join(root, 'schema', 'dish.schema.json');
const catalogPath = path.join(root, 'catalog', 'ingredients.json');
const targets = [path.join(root, 'clean')];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function validate(schema, data, at, errors) {
  if (schema.enum) {
    if (!schema.enum.includes(data)) errors.push(`${at}: must be one of [${schema.enum.join(', ')}]`);
    return;
  }
  if (schema.type === 'object') {
    if (!isObject(data)) { errors.push(`${at}: expected object`); return; }
    for (const key of schema.required || []) {
      if (!(key in data)) errors.push(`${at}: missing required "${key}"`);
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(data)) {
        if (!((schema.properties || {})[key])) errors.push(`${at}: unexpected property "${key}"`);
      }
    }
    for (const [key, propSchema] of Object.entries(schema.properties || {})) {
      if (key in data) validate(propSchema, data[key], `${at}.${key}`, errors);
    }
    return;
  }
  if (schema.type === 'array') {
    if (!Array.isArray(data)) { errors.push(`${at}: expected array`); return; }
    if (schema.minItems !== undefined && data.length < schema.minItems) errors.push(`${at}: minItems ${schema.minItems}`);
    if (schema.uniqueItems) {
      const seen = new Set();
      for (const item of data) {
        const k = JSON.stringify(item);
        if (seen.has(k)) errors.push(`${at}: items must be unique`);
        seen.add(k);
      }
    }
    if (schema.items) data.forEach((item, i) => validate(schema.items, item, `${at}[${i}]`, errors));
    return;
  }
  if (schema.type === 'string') {
    if (typeof data !== 'string') { errors.push(`${at}: expected string`); return; }
    if (schema.minLength !== undefined && data.length < schema.minLength) errors.push(`${at}: minLength ${schema.minLength}`);
    if (schema.pattern && !new RegExp(schema.pattern).test(data)) errors.push(`${at}: does not match pattern ${schema.pattern}`);
    if (schema.format === 'uri') {
      try { new URL(data); } catch { errors.push(`${at}: invalid uri`); }
    }
    return;
  }
  if (schema.type === 'integer') {
    if (!Number.isInteger(data)) { errors.push(`${at}: expected integer`); return; }
    if (schema.minimum !== undefined && data < schema.minimum) errors.push(`${at}: minimum ${schema.minimum}`);
    return;
  }
  if (schema.type === 'number') {
    if (typeof data !== 'number' || Number.isNaN(data)) { errors.push(`${at}: expected number`); return; }
    if (schema.minimum !== undefined && data < schema.minimum) errors.push(`${at}: minimum ${schema.minimum}`);
    return;
  }
  if (schema.type === 'boolean') {
    if (typeof data !== 'boolean') errors.push(`${at}: expected boolean`);
    return;
  }
  // anyOf (used for images: url or path)
  if (schema.anyOf) {
    const ok = schema.anyOf.some((s) => {
      const e = [];
      // shallow check: required keys present
      for (const key of s.required || []) if (!(isObject(data) && key in data)) e.push('x');
      return e.length === 0;
    });
    if (!ok) errors.push(`${at}: must satisfy one of anyOf (${schema.anyOf.map(s => (s.required||[]).join('+')).join(' | ')})`);
  }
}

function collectDishFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .map((f) => path.join(dir, f));
}

const schema = readJson(schemaPath);
const catalog = readJson(catalogPath);
const catalogIds = new Set(catalog.map((x) => x.ingredient_id));
const catalogIdList = catalog.map((x) => x.ingredient_id);

const catalogErrors = [];
const seenCatalog = new Set();
catalog.forEach((item, i) => {
  const at = `catalog[${i}]`;
  for (const key of ['ingredient_id', 'name_canonical', 'aliases', 'default_unit', 'category']) {
    if (!(key in item)) catalogErrors.push(`${at}: missing "${key}"`);
  }
  if (item.ingredient_id) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.ingredient_id)) catalogErrors.push(`${at}.ingredient_id: bad slug`);
    if (seenCatalog.has(item.ingredient_id)) catalogErrors.push(`${at}.ingredient_id: duplicate "${item.ingredient_id}"`);
    seenCatalog.add(item.ingredient_id);
  }
  if (!Array.isArray(item.aliases)) catalogErrors.push(`${at}.aliases: expected array`);
});

let total = 0;
let failed = 0;
const allErrors = [];

if (catalogErrors.length) {
  failed++;
  allErrors.push({ file: path.relative(process.cwd(), catalogPath), errors: catalogErrors });
}

for (const dir of targets) {
  for (const file of collectDishFiles(dir)) {
    total++;
    const errors = [];
    let data;
    try {
      data = readJson(file);
    } catch (e) {
      errors.push(`invalid JSON: ${e.message}`);
      allErrors.push({ file: path.relative(process.cwd(), file), errors });
      failed++;
      continue;
    }
    validate(schema, data, '$', errors);

    // id must match filename
    const base = path.basename(file, '.json');
    if (data.id !== base) errors.push(`$.id: "${data.id}" does not match filename "${base}.json"`);

    // ingredient refs must exist in catalog
    if (Array.isArray(data.ingredients)) {
      data.ingredients.forEach((ing, i) => {
        if (ing && ing.ingredient_id && !catalogIds.has(ing.ingredient_id)) {
          errors.push(`$.ingredients[${i}].ingredient_id: "${ing.ingredient_id}" not found in catalog/ingredients.json`);
        }
      });
    }

    if (errors.length) {
      failed++;
      allErrors.push({ file: path.relative(process.cwd(), file), errors });
    } else {
      console.log(`OK  ${path.relative(process.cwd(), file)}`);
    }
  }
}

if (allErrors.length) {
  console.log('\nFAILED:');
  for (const { file, errors } of allErrors) {
    console.log(`- ${file}`);
    for (const err of errors) console.log(`  - ${err}`);
  }
}

console.log(`\nChecked ${total} dish file(s), catalog ${catalog.length} ingredient(s). ${failed ? failed + ' file(s) FAILED' : 'ALL OK'}.`);
process.exit(failed ? 1 : 0);
