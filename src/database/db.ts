import { Asset } from "expo-asset";
import { File } from "expo-file-system";
import { type SQLiteDatabase } from "expo-sqlite";
import { migrateDatabase } from "./migration";

export async function initializeDatabase(db: SQLiteDatabase) {
  try {
    await db.execAsync("PRAGMA foreign_keys = ON;");

    // Load and execute the main schema.
    const schemaAsset = Asset.fromModule(require("./schema.sqlite"));
    await schemaAsset.downloadAsync();

    if (!schemaAsset.localUri) {
      throw new Error("Missing schema.sqlite asset path.");
    }

    const schemaFile = new File(schemaAsset.localUri);
    const schemaCommands = await schemaFile.text();

    await db.execAsync(schemaCommands);
    console.log("Main tables created successfully!");

    // Load and execute genre seed data.
    const genresAsset = Asset.fromModule(require("./genres.sqlite"));
    await genresAsset.downloadAsync();

    if (!genresAsset.localUri) {
      throw new Error("Missing genres.sqlite asset path.");
    }

    const genresFile = new File(genresAsset.localUri);
    const genresCommands = await genresFile.text();

    await db.execAsync(genresCommands);
    console.log("Genres seeded successfully!");

    // Apply pending database migrations.
    await migrateDatabase(db);

    console.log("Database initialization completely finished!");
  } catch (error) {
    console.error("Database boot error:", error);
    throw error;
  }
}
