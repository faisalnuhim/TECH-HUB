// يربط نسخ iPhone 18 Pro Max ببعض (4 سعات × 4 ألوان = 16 منتج)
//
// التشغيل (من مجلد backend):
//   npm run seed:iphone18 -- --dry-run   ← يعرض التغييرات بس، ما يكتب شي
//   npm run seed:iphone18                ← يعرض التغييرات وبعدها يكتبها
//
// آمن لو شغلته أكثر من مرة: اللي موجود ما يتكرر
// - المنتجات الأربعة الحالية (Burgundy) تتعدل مكانها: ما تنحذف ولا تنسوى من جديد
// - الألوان الثانية تنسوى بس إذا مو موجودة، وبس إذا لها صور تحت
import dotenv from "dotenv";
import mongoose from "mongoose";
import { productModel } from "../models/productModel.js";

// ===== الإعدادات: عدّل هنا =====

// التصنيف: ينحط بس على المنتجات اللي تصنيفها فاضي، وعلى الجديدة.
// أي تصنيف مكتوب من قبل ما نغيره أبدًا
const CATEGORY = "Phones";

const GROUP = "iphone-18-pro-max";
const BASE_TITLE = "Apple iPhone 18 Pro Max";

// المخزون للمنتجات الجديدة بس (الـ Burgundy يبقى مخزونها نفسه)
const NEW_STOCK = 10;

// الأسعار بالريال، نفسها لكل الألوان
const STORAGES = [
  { storage: "256GB", price: 6099 },
  { storage: "512GB", price: 7099 },
  { storage: "1TB", price: 9099 },
  { storage: "2TB", price: 12099 },
] as const;

// ألوان الدوائر تقريبية، عدّلها إذا تبي
const COLORS = [
  { color: "Burgundy", colorHex: "#6d2a3a" },
  { color: "Black", colorHex: "#232326" },
  { color: "Silver", colorHex: "#dcdcdf" },
  { color: "Glacier", colorHex: "#c8dbe6" },
] as const;

type ColorName = (typeof COLORS)[number]["color"];

// روابط الصور لكل لون: الأول هو الصورة الرئيسية، والباقي صور إضافية
// نفس الصور تنستخدم لكل السعات. اللون اللي قائمته فاضية ما ينسوى
// (Burgundy ما يحتاج: يبقى على صوره الحالية)
const IMAGES: Record<Exclude<ColorName, "Burgundy">, string[]> = {
  Glacier: [
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/7/0/6/f/706f1ef76346cff6e2c51a0ab5e748afcdf3a82e_689730.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/5/9/9/0/5990140a56ee873d5089c296b95020ec6dd23937_689730_1.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/c/b/3/d/cb3d231f4e09ac9c52402f1aff87a46a66e6d7b1_689730_E1.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/9/0/9/3/9093705a3623438952b735ed1f05de0e4fb912de_689730_E2.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/2/f/8/5/2f8586dc5b26dc0abd4f563102bd5235c1e6dacd_689730_E3.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/4/f/a/4/4fa4e2a95140ac211e94e0d47471044fc452c539_689730_E4.jpg",
  ],
  Silver: [
    "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/6/9/b/3/69b32c5e345a7d7e824ca811d3b99d873a3c0b49_689726.jpg",
    "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/2/4/5/f/245fdf57bb3eb649f00cc3815e0beeb2ec826345_689726_1.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/5/8/0/a/580a3a9502bb8d530c341d190652832da6e309b1_689726_E1.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/e/a/f/6/eaf632597446315ca2256129890412caf7ce8028_689726_E2.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/5/8/c/6/58c64cee0c6ad0f23fb9526cdcd424d57ce8ea74_689726_E3.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/4/9/6/7/4967a9ca3bf26a88247102befb1d73f2e2abe19b_689726_E4.jpg",
  ],
  Black: [
    "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/e/f/1/4/ef14aff5519595ae45f14457a926bfc697e22db7_689724.jpg",
    "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/c/3/2/e/c32ea4eb8561c453d906f0c65a0f350121b6e0e0_689724_1.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/f/e/a/3/fea3fbeb75afdb7cd362d1ed10dde6d0362a1d25_689724_E1.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/8/e/4/6/8e46a7b467456981f6215afada33f2f63ba64594_689724_E2.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/2/5/e/9/25e938e56b3ceeb1972441732804676c539a813e_689724_E3.jpg",
     "https://www.jarir.com/cdn-cgi/image/fit=contain,width=380,height=380,quality=85,metadata=none,format=auto/https://ak-asset.jarir.com/akeneo-prod/asset/1/8/8/4/18849eef52b1d620bec9aa4d33c5daa2904361f0_689724_E4.jpg",
  ],
};

// ===== نهاية الإعدادات =====

const DRY_RUN = process.argv.includes("--dry-run");

const titleFor = (storage: string, color: string) =>
  `${BASE_TITLE} ${storage} - ${color}`;

// نبدل أي اسم لون من ألواننا في الوصف باللون الجديد
const COLOR_WORDS = new RegExp(
  `\\b(${COLORS.map((c) => c.color).join("|")})\\b`,
  "gi",
);
const fixColor = (text: string, color: string) =>
  text.replace(COLOR_WORDS, color);

// التصنيف الفاضي (أو المسافات بس) نعتبره فاضي
const categoryOf = (doc: { get: (key: string) => unknown }) => {
  const value = doc.get("category");
  return typeof value === "string" ? value.trim() : "";
};

type Plan =
  | { kind: "update"; id: string; label: string; set: Record<string, unknown>; changes: string[] }
  | { kind: "create"; label: string; doc: Record<string, unknown> };

const main = async () => {
  dotenv.config();
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set in backend/.env");
  }
  await mongoose.connect(process.env.DATABASE_URL);

  const plans: Plan[] = [];
  const notes: string[] = [];
  const seen = new Set<string>(); // المنتجات اللي شيكنا عليها (عشان الفحص الأخير)

  // يضيف التصنيف للتغييرات إذا فاضي، وإذا مكتوب غيره يكتب ملاحظة وما يلمسه
  const fillCategory = (
    doc: { title: string; get: (key: string) => unknown },
    set: Record<string, unknown>,
    changes: string[],
  ) => {
    const now = categoryOf(doc);
    if (!now) {
      set.category = CATEGORY;
      changes.push(`category: "${doc.get("category") ?? ""}" → "${CATEGORY}"`);
    } else if (now !== CATEGORY) {
      notes.push(`NOTE "${doc.title}" keeps its category "${now}" (not changed to "${CATEGORY}").`);
    }
  };

  // الألوان اللي ما لها صور: نتخطاها ونقول ليش
  const images = (color: Exclude<ColorName, "Burgundy">) =>
    IMAGES[color].map((link) => link.trim()).filter(Boolean);
  for (const name of Object.keys(IMAGES) as (keyof typeof IMAGES)[]) {
    if (images(name).length === 0) {
      notes.push(
        `SKIP ${name}: no images in IMAGES.${name} at the top of the script, so no ${name} products will be created.`,
      );
    }
  }

  for (const { storage, price } of STORAGES) {
    const burgundyTitle = titleFor(storage, "Burgundy");

    // ===== 1) المنتج الحالي (Burgundy) =====
    // نلقاه باسمه القديم، أو باسمه الجديد، أو بحقوله (لو الأسكربت اشتغل قبل)
    const matches = await productModel.find({
      $or: [
        { title: `${BASE_TITLE} ${storage}` },
        { title: burgundyTitle },
        { variantGroup: GROUP, storage, color: "Burgundy" },
      ],
    });

    if (matches.length > 1) {
      notes.push(
        `SKIP ${storage}: found ${matches.length} products that could be the Burgundy ${storage} (${matches
          .map((m) => `"${m.title}" ${m._id}`)
          .join(", ")}). Fix the duplicates by hand, then run again.`,
      );
      continue;
    }
    const base = matches[0];
    if (!base) {
      notes.push(
        `SKIP ${storage}: no product titled "${BASE_TITLE} ${storage}" was found, so its other colors cannot copy its description.`,
      );
      continue;
    }

    const burgundy = COLORS[0];
    const wanted = {
      title: burgundyTitle,
      variantGroup: GROUP,
      storage,
      color: burgundy.color,
      colorHex: burgundy.colorHex,
    };
    // نغير بس الحقول اللي فعلاً مختلفة (الصور والسعر والمخزون ما نلمسها)
    const set: Record<string, unknown> = {};
    const changes: string[] = [];
    for (const [key, value] of Object.entries(wanted)) {
      const now = (base.get(key) as string | undefined) ?? "";
      if (now !== value) {
        set[key] = value;
        changes.push(`${key}: "${now}" → "${value}"`);
      }
    }
    fillCategory(base, set, changes);
    seen.add(String(base._id));
    if (changes.length) {
      plans.push({ kind: "update", id: String(base._id), label: `"${base.title}" (${base._id})`, set, changes });
    } else {
      notes.push(`OK   "${base.title}" is already set up.`);
    }
    if (base.price !== price) {
      notes.push(
        `NOTE "${base.title}" costs ${base.price} SAR (the list says ${price}). Left as it is.`,
      );
    }

    // ===== 2) الألوان الثانية =====
    for (const { color, colorHex } of COLORS.slice(1)) {
      const name = color as Exclude<ColorName, "Burgundy">;
      const title = titleFor(storage, color);

      const existing = await productModel.findOne({
        $or: [{ title }, { variantGroup: GROUP, storage, color }],
      });
      if (existing) {
        // موجود من قبل: ما نسوي نسخة ثانية. بس نتأكد إنه مربوط بالمجموعة
        const link = { variantGroup: GROUP, storage, color, colorHex };
        const linkSet: Record<string, unknown> = {};
        const linkChanges: string[] = [];
        for (const [key, value] of Object.entries(link)) {
          const now = (existing.get(key) as string | undefined) ?? "";
          if (now !== value) {
            linkSet[key] = value;
            linkChanges.push(`${key}: "${now}" → "${value}"`);
          }
        }
        fillCategory(existing, linkSet, linkChanges);
        seen.add(String(existing._id));
        if (linkChanges.length) {
          plans.push({ kind: "update", id: String(existing._id), label: `"${existing.title}" (${existing._id})`, set: linkSet, changes: linkChanges });
        } else {
          notes.push(`OK   "${existing.title}" already exists.`);
        }
        continue;
      }

      const links = images(name);
      if (links.length === 0) continue; // انكتبت رسالته فوق

      plans.push({
        kind: "create",
        label: `"${title}"`,
        doc: {
          title,
          image: links[0],
          images: links.slice(1),
          price,
          stock: NEW_STOCK,
          category: CATEGORY,
          description: fixColor(base.description ?? "", color),
          variantGroup: GROUP,
          storage,
          color,
          colorHex,
        },
      });
    }
  }

  // ===== 3) أي منتج ثاني في المجموعة ما مرينا عليه فوق: نعبي تصنيفه لو فاضي =====
  for (const other of await productModel.find({ variantGroup: GROUP })) {
    if (seen.has(String(other._id))) continue;
    const set: Record<string, unknown> = {};
    const changes: string[] = [];
    fillCategory(other, set, changes);
    if (changes.length) {
      plans.push({ kind: "update", id: String(other._id), label: `"${other.title}" (${other._id})`, set, changes });
    }
  }

  // ===== نعرض كل شي قبل الكتابة =====
  console.log(`\niPhone 18 Pro Max variants${DRY_RUN ? " (DRY RUN: nothing will be written)" : ""}\n`);
  for (const note of notes) console.log(note);

  const updates = plans.filter((p) => p.kind === "update");
  const creates = plans.filter((p) => p.kind === "create");

  console.log(`\nWill update ${updates.length} product(s):`);
  for (const p of updates) {
    console.log(`  ${p.label}`);
    for (const change of p.changes) console.log(`      ${change}`);
  }
  console.log(`\nWill create ${creates.length} product(s):`);
  for (const p of creates) {
    const d = p.doc;
    console.log(
      `  ${p.label}  ${d.price} SAR, stock ${d.stock}, ${1 + (d.images as string[]).length} image(s), category "${d.category}"`,
    );
    console.log(`      description: ${JSON.stringify(d.description)}`);
  }

  if (DRY_RUN) {
    console.log("\nDry run finished. Run without --dry-run to apply.");
    return;
  }
  if (plans.length === 0) {
    console.log("\nNothing to do.");
    return;
  }

  // ===== الكتابة =====
  for (const p of plans) {
    if (p.kind === "update") {
      await productModel.updateOne({ _id: p.id }, { $set: p.set });
    } else {
      await productModel.create(p.doc);
    }
    console.log(`done: ${p.kind} ${p.label}`);
  }
  console.log(`\nFinished: ${updates.length} updated, ${creates.length} created.`);
};

main()
  .catch((err) => {
    console.error("\nFailed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
