import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, test } from "../../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";
import { useState } from "react";
import { Bookshelf } from "../../database/utils/types";
import { useBookshelfUiContext } from "../../database/controllers/BookshelfController/bookshelfProvider";

export default function AddBookshelf({ navigation }: any) {
  const { createBookshelf } = useBookshelfUiContext();
  const [loading, setLoading] = useState<boolean>(false);
  const [bookshelf, setBookshelf] = useState<Bookshelf>(
    new Bookshelf(undefined, undefined, undefined),
  );
  const updateField = (field: keyof Bookshelf, value: any) => {
    setBookshelf((prevBookshelf) => prevBookshelf.copyWith({ [field]: value }));
  };

  const handleSubmit = () => {
    setLoading(true);
    createBookshelf(bookshelf).then((res) => {
      navigation.navigate("MainTabs", {
        screen: "Bookshelves",
      });
      setLoading(false);
    });
  };
  return (
    <View
      style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
    >
      <View style={styles.contentContainer__layout}>
        <View style={styles.image}>
          <Ionicons name="camera-outline" color={colors.primary} size={32} />
          <Text style={styles.imageText}>Add Cover</Text>
        </View>
        <View style={styles.container__layout}>
          <View style={styles.inputContainer__layout}>
            <Text style={styles.input__label}>Bookshelf Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Fantasy, To be read"
              value={bookshelf.value || ""}
              onChangeText={(text) => updateField("value", text)}
            />
          </View>

          <View style={styles.inputContainer__layout}>
            <Text style={styles.input__label}>Description</Text>
            <TextInput
              style={[styles.input, { height: 100 }]}
              placeholder="e.g. Fantasy, To be read"
              multiline={true}
              textAlignVertical="top"
              value={bookshelf.description || ""}
              onChangeText={(text) => updateField("description", text)}
            />
          </View>
        </View>
      </View>
      <Button
        text="Create"
        iconShown={false}
        loading={loading}
        onPress={handleSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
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
  },
});
