import React, { useState } from "react";
import { StyleSheet, Text, View, Alert, ActivityIndicator } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { test } from "../../themes";
import Button from "../../components/button";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { useGlobalModal } from "../../components/confirmationModal";
import { useISBNProvider } from "../../database/controllers/IsbnScannerController/IsbnScannerProvider";

export default function AddBookScanner({ navigation }: any) {
  const { colors } = useThemeProvider();
  const { fetchBookDetails, loaderText } = useISBNProvider();
  const { showConfirm } = useGlobalModal();
  const styles = createStyles(colors);
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const handleBarcodeScanned = async (isbn: string) => {
    if (scanned) return;

    setScanned(true);

    const { book, error } = await fetchBookDetails(isbn);

    if (book) {
      navigation.replace("AddBookManual", { scanned: true });
      return;
    }

    if (!error) {
      // No book was found in any API.
      // Display your "Book not found" message.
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

    switch (error) {
      case "NETWORK":
        // Display network error message.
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
        break;

      case "API":
        showConfirm({
          title: "Database unavailable!",
          message:
            "The book database is currently experiencing an issue. Please try again later.",
          confirmText: "Scan Again",
          cancelText: "Manual Entry",
          onConfirm: () => {
            setScanned(false);
          },
          onCancel: () => {
            navigation.replace("AddBookManual");
          },
        });
        break;

      case "QUERY":
        showConfirm({
          title: "Could not process book information!",
          message:
            "We encountered an issue while retrieving this book's information. Please try scanning again or enter the details manually.",
          confirmText: "Scan Again",
          cancelText: "Manual Entry",
          onConfirm: () => {
            setScanned(false);
          },
          onCancel: () => {
            navigation.replace("AddBookManual");
          },
        });
        break;

      case "UNKNOWN":
        showConfirm({
          title: "Something went wrong!",
          message:
            "An unexpected error occurred while looking up this book. Please try again or enter the details manually.",
          confirmText: "Scan Again",
          cancelText: "Manual Entry",
          onConfirm: () => {
            setScanned(false);
          },
          onCancel: () => {
            navigation.replace("AddBookManual");
          },
        });
        break;
    }
  };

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
            handleBarcodeScanned(data);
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
