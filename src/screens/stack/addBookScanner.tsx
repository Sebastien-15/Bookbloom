import React, { useState } from "react";
import { StyleSheet, Text, View, Alert, ActivityIndicator } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { test } from "../../themes";
import Button from "../../components/button";
import { downloadCover } from "../../../utils/dowloadBookImage";
import { Book } from "../../database/utils/types";
import { useBookUiController } from "../../database/controllers/BookController/bookProvider";
import { useGenreUiContext } from "../../database/controllers/GenreController/genreProvider";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { useGlobalModal } from "../../components/confirmationModal";

export default function AddBookScanner({ navigation }: any) {
  const { colors } = useThemeProvider();
  const { showConfirm } = useGlobalModal();
  const styles = createStyles(colors);
  const { setCurrentBook } = useBookUiController();
  const { getOrCreateGenres } = useGenreUiContext();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loaderText, setLoaderText] = useState<string>(
    "Fetching book Information...",
  );

  // 1. Handle Permissions
  if (!permission) return <View />; // Loading state
  if (!permission.granted) {
    return (
      <View style={test.styles.centerContainer}>
        <Text style={{ textAlign: "center" }}>
          We need your permission to show the camera
        </Text>
        <Button
          onPress={requestPermission}
          text="Grant Permission"
          iconShown={false}
        />
      </View>
    );
  }
  const HARDCOVER_QUERY = `
  query ($isbn: String!) {
    editions(where: { isbn_13: { _eq: $isbn } }, limit: 1) {
      title
      pages
      release_date
      image { url }
      book {
        title
        description
        pages
        release_date
        rating
        ratings_count
        cached_tags
        cached_image
        contributions { author { name } }
      }
    }
  }
`;

  const fetchBookDetails = async (isbn: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const raw = process.env.EXPO_PUBLIC_HARDCOVER_API_TOKEN ?? "";
      const token = raw.startsWith("Bearer ") ? raw : `Bearer ${raw}`;

      const res = await fetch("https://api.hardcover.app/v1/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: token,
        },
        body: JSON.stringify({ query: HARDCOVER_QUERY, variables: { isbn } }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const body = await res.text();
        console.error("Hardcover HTTP error:", res.status, body);
        showConfirm({
          title: "Could not reach the database!",
          message:
            "Please get into an area with a stable internet connection and try again.",
          confirmText: "Scan Again",
          cancelText: "Manual Entry",
          onConfirm: () => {
            setScanned(false);
          },
          onCancel: () => {
            navigation.replace("AddBookManual");
          },
        });
        return;
      }

      const json = await res.json();

      // GraphQL reports query errors with HTTP 200 and an `errors` array
      if (json.errors) {
        console.error("Hardcover GraphQL errors:", JSON.stringify(json.errors));
        Alert.alert("Error", "The book lookup query failed.");
        setScanned(false);
        return;
      }

      const edition = json.data?.editions?.[0];
      if (!edition) {
        showConfirm({
          title: "Could not find book!",
          message: "This book could not be found in our database!",
          confirmText: "Scan Again",
          cancelText: "Manual Entry",
          onConfirm: () => {
            setScanned(false);
          },
          onCancel: () => {
            navigation.replace("AddBookManual");
          },
        });
        return;
      }

      setLoaderText("Formatting book information");
      console.log(loaderText);
      const book = edition.book ?? {};

      const authors: string[] = (book.contributions ?? [])
        .map((c: any) => c.author?.name)
        .filter(Boolean);

      // cached_tags is JSON like { Genre: [{ tag: "Fantasy", count: 120 }, ...], Mood: [...] }
      // It can arrive as an object or a JSON string, so handle both.
      let tags = book.cached_tags;
      if (typeof tags === "string") {
        try {
          tags = JSON.parse(tags);
        } catch {
          tags = null;
        }
      }
      const genres: string[] = Array.from(
        new Set(
          ((tags?.Genre ?? []) as any[])
            .map((g) => (typeof g === "string" ? g : g?.tag))
            .filter(Boolean),
        ),
      ).slice(0, 5); // already ordered most-tagged first

      const coverUrl = edition.image?.url || book.cached_image?.url || null;
      const cover_file = await downloadCover(isbn, coverUrl);

      var rating = edition.rating || book.rating || undefined;
      rating = rating ? Math.ceil(Number(rating) * 10) / 10 : rating;

      const newBook = new Book(
        undefined,
        book.title || edition.title,
        authors.join(", "),
        edition.release_date || book.release_date || null,
        book.description,
        edition.pages || book.pages || null,
        undefined,
        cover_file || undefined,
        rating,
        undefined,
        await getOrCreateGenres(genres),
        undefined,
        undefined,
      );

      setCurrentBook(newBook);

      navigation.replace("AddBookManual", { scanned: true });
    } catch (error) {
      console.error("Error fetching book:", error);
      Alert.alert("Error", "Could not connect to the book database.");
      setScanned(false);
    } finally {
      clearTimeout(timer);
    }
  };

  return (
    <View style={styles.container}>
      {!scanned && (
        <CameraView
          style={StyleSheet.absoluteFill}
          barcodeScannerSettings={{
            barcodeTypes: ["ean13", "ean8"], // ISBNs are officially EAN-13 barcodes
          }}
          onBarcodeScanned={({ data }) => {
            if (scanned) return;
            setScanned(true); // Lock the scanner so it doesn't fire 100 times a second
            fetchBookDetails(data);
          }}
        />
      )}

      {scanned && (
        <View
          style={[
            test.styles.centerContainer,
            {
              flexDirection: "column",
              rowGap: 20,
            },
          ]}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ fontSize: 18, color: colors.text }}>{loaderText}</Text>
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      backgroundColor: colors.background,
    },
  });
