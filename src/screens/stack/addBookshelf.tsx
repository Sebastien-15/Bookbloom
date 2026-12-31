import {
  Image,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { test } from "../../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";
import { useEffect, useState } from "react";
import { Bookshelf } from "../../database/utils/types";
import { useBookshelfUiContext } from "../../database/controllers/BookshelfController/bookshelfProvider";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useGlobalModal } from "../../components/confirmationModal";
import { saveBookshelfCover } from "../../../utils/saveBookshelfCover";
import { ColorPalette } from "../../database/controllers/ThemeController/colors";
import { useThemeProvider } from "../../database/controllers/ThemeController/themeProvider";
import { Platform } from "expo";
import PatternScreen from "../../components/patternScreen";

export default function AddBookshelf({ navigation }: any) {
  const { colors } = useThemeProvider();
  const styles = createStyles(colors);
  const route = useRoute();
  const navigationOption = useNavigation();
  const { edit }: any = route.params ?? { edit: false };
  const { showConfirm } = useGlobalModal();
  const { createBookshelf, currentBookshelf, editBookshelf, deleteBookshelf } =
    useBookshelfUiContext();
  const [loading, setLoading] = useState<boolean>(false);
  const [bookshelf, setBookshelf] = useState<Bookshelf>(
    new Bookshelf(undefined, undefined, undefined, undefined),
  );
  const updateField = (field: keyof Bookshelf, value: any) => {
    setBookshelf((prevBookshelf) => prevBookshelf.copyWith({ [field]: value }));
  };

  const handleSubmit = () => {
    setLoading(true);
    if (!edit) {
      createBookshelf(bookshelf).then((res) => {
        navigation.navigate("MainTabs", {
          screen: "Bookshelves",
        });
        setLoading(false);
      });
    } else {
      editBookshelf(bookshelf).then((res) => {
        navigation.navigate("MainTabs", {
          screen: "Bookshelves",
        });
        setLoading(false);
      });
    }
  };

  const handleDelete = () => {
    setLoading(true);
    if (bookshelf._id) {
      deleteBookshelf(bookshelf._id).then((res) => {
        navigation.navigate("MainTabs", {
          screen: "Bookshelves",
        });
        setLoading(false);
      });
    }
  };

  useEffect(() => {
    navigationOption.setOptions({
      title: edit ? "Edit Bookshelf" : "Create Bookshelf",
    });

    if (edit && currentBookshelf) {
      setBookshelf(currentBookshelf);
    }
  }, [edit, navigationOption]);
  return (
    <PatternScreen style={{ width: "100%", height: "100%" }}>
      <KeyboardAvoidingView
        style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <View style={styles.contentContainer__layout}>
          {!bookshelf?.image_path ? (
            <Pressable
              onPress={() =>
                saveBookshelfCover(updateField, bookshelf.image_path)
              }
              style={({ pressed }) => [
                [styles.image],
                {
                  opacity: pressed ? 0.8 : loading ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
            >
              <Ionicons
                name="camera-outline"
                color={colors.primary}
                size={32}
              />
              <Text style={styles.imageText}>Add Cover</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() =>
                saveBookshelfCover(updateField, bookshelf.image_path)
              }
              style={({ pressed }) => [
                [styles.image],
                {
                  opacity: pressed ? 0.8 : loading ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
            >
              <Image
                source={{ uri: bookshelf.image_path }}
                style={[styles.image, { width: "100%", height: "100%" }]}
              />
            </Pressable>
          )}
          <View style={styles.container__layout}>
            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>
                Bookshelf Name
                <Text
                  style={{ position: "relative", bottom: 10, color: "red" }}
                >
                  *
                </Text>
              </Text>
              <TextInput
                placeholderTextColor={colors.text}
                style={styles.input}
                placeholder="e.g. Fantasy, To be read"
                value={bookshelf.value || ""}
                onChangeText={(text) => updateField("value", text)}
              />
            </View>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Description</Text>
              <TextInput
                placeholderTextColor={colors.text}
                style={[styles.input, { height: 200 }]}
                placeholder="e.g. Fantasy, To be read"
                multiline={true}
                textAlignVertical="top"
                value={bookshelf.description || ""}
                onChangeText={(text) => updateField("description", text)}
              />
            </View>
          </View>
        </View>
        <View style={{ width: "100%", flexDirection: "row", columnGap: "10%" }}>
          <Button
            text={edit ? "Edit Bookshelf" : "Create"}
            iconShown={false}
            loading={loading}
            onPress={handleSubmit}
            style={edit && { width: "45%" }}
            disable={!bookshelf.value}
          />
          {edit && (
            <Button
              text={"Delete Bookshelf"}
              iconShown={false}
              textColor={colors.primary}
              style={{
                width: "45%",
                borderWidth: 0.5,
                borderColor: colors.border,
                backgroundColor: colors.card_2,
              }}
              onPress={() =>
                showConfirm({
                  title: "Delete Bookshelf?",
                  message:
                    "Are you sure you want to delete this bookshelf? This action cannot be undone.",
                  onConfirm: handleDelete,
                })
              }
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </PatternScreen>
  );
}

const createStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    contentContainer__layout: {
      width: "100%",
      alignItems: "center",
      rowGap: 40,
      height: "85%",
    },

    image: {
      backgroundColor: colors.card_2,
      flexDirection: "column",
      rowGap: 10,
      justifyContent: "center",
      alignItems: "center",
      width: 250,
      height: 250,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
    },

    imageText: {
      color: "grey",
      fontSize: 12,
    },

    container__layout: {
      width: "100%",
      rowGap: 20,
    },

    inputContainer__layout: {
      width: "100%",
      flexDirection: "column",
      rowGap: 5,
    },

    input__label: {
      color: colors.text,
      fontWeight: 700,
      fontSize: 14,
    },

    input__labelSubText: {
      color: "grey",
      fontSize: 12,
    },

    input: {
      backgroundColor: colors.input,
      padding: 10,
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: colors.border,
      fontSize: 12,
      color: colors.text,
    },
  });
