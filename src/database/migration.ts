import { type SQLiteDatabase } from "expo-sqlite";

interface Migration {
  version: number;
  migrate: (db: SQLiteDatabase) => Promise<void>;
}

const migrations: Migration[] = [
  {
    version: 2,
    migrate: async (db) => {
      const columns = await db.getAllAsync<{ name: string }>(
        "PRAGMA table_info(setting)",
      );

      const exists = columns.some((column) => column.name === "icon_pack");

      if (!exists) {
        await db.execAsync(`
          ALTER TABLE setting
          ADD COLUMN icon_pack TEXT NOT NULL DEFAULT 'books';
        `);
      }
    },
  },
  {
    version: 5,
    migrate: async (db) => {
      const columns = await db.getAllAsync<{ name: string }>(
        "PRAGMA table_info(setting)",
      );

      const exists = columns.some(
        (column) => column.name === "animate_background",
      );

      if (!exists) {
        await db.execAsync(`
          ALTER TABLE setting
          ADD COLUMN animate_background INTEGER NOT NULL DEFAULT 0;
        `);
      }
    },
  },
];

export async function migrateDatabase(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );

  const currentVersion = result?.user_version ?? 0;
  console.log("current pragma version", currentVersion);

  // Version 1 is the original schema you shared.
  if (currentVersion === 0) {
    await db.execAsync("PRAGMA user_version = 1;");
  }

  for (const migration of migrations) {
    if (migration.version <= currentVersion) continue;

    console.log(`Running migration ${migration.version}...`);

    await db.withExclusiveTransactionAsync(async (transaction) => {
      await migration.migrate(transaction);

      await transaction.execAsync(
        `PRAGMA user_version = ${migration.version};`,
      );
    });
  }

  console.log("Database migrations completed!");
}
