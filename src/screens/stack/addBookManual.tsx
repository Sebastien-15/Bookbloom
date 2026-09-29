import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, test } from "../../themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import Button from "../../components/button";

export default function AddBookManual() {
  return (
    <View
      style={[test.styles.centerContainer, { justifyContent: "flex-start" }]}
    >
      <ScrollView
        style={{ width: "100%", maxHeight: "85%" }}
        contentContainerStyle={{ rowGap: 25, paddingBottom: 20 }}
      >
        {/* Information card */}
        <View style={styles.Container__layout}>
          <View style={styles.Container__itemLayout}>
            <View style={styles.Container__image}>
              <Ionicons
                name="camera-outline"
                color={colors.primary}
                size={32}
              />
              <Text style={styles.Container__imageText}>Add Cover</Text>
            </View>
            <View style={styles.Container__inputsContainerLayout}>
              <View style={styles.inputContainer__layout}>
                <Text style={styles.input__label}>Title</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter book title"
                />
              </View>

              <View style={styles.inputContainer__layout}>
                <Text style={styles.input__label}>Author(s)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Pierce Brown"
                />
              </View>

              <View style={styles.inputContainer__layout}>
                <Text style={styles.input__label}>Genre</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Pierce Brown"
                />
              </View>
            </View>
          </View>
        </View>
        {/* ---> */}

        {/* Additional details card */}
        <View style={styles.Container__layout}>
          <View
            style={[styles.Container__inputsContainerLayout, { width: "100%" }]}
          >
            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Publication Year</Text>
              <TextInput style={styles.input} placeholder="e.g 2026" />
            </View>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Total Page Count</Text>
              <TextInput style={styles.input} placeholder="e.g 205" />
            </View>
          </View>
        </View>
        {/* ---> */}

        {/* Ratings and bookshelf card */}
        <View style={styles.Container__layout}>
          <Text style={styles.container__headerText}>Ratings & Bookshelf</Text>
          <View
            style={[styles.Container__inputsContainerLayout, { width: "100%" }]}
          >
            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Public Rating</Text>
              <Text style={styles.input__labelSubText}>
                Average rating from other readers
              </Text>
              <TextInput style={styles.input} placeholder="e.g 2026" />
            </View>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Your Rating</Text>
              <Text style={styles.input__labelSubText}>
                Your personal rating
              </Text>
              <TextInput style={styles.input} placeholder="e.g 205" />
            </View>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Bookshelf</Text>
              <TextInput style={styles.input} placeholder="e.g 205" />
            </View>

            <View style={styles.inputContainer__layout}>
              <Text style={styles.input__label}>Synopsis</Text>
              <Text style={styles.input__labelSubText}>
                Add a short description or summary of the book
              </Text>
              <TextInput
                style={[styles.input, { height: 100 }]}
                placeholder="e.g 205"
                multiline={true}
                textAlignVertical="top"
              />
            </View>
          </View>
        </View>
        {/* ---> */}
      </ScrollView>
      <Button text="Save Book" iconShown={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  container__headerText: {
    color: colors.text,
    fontWeight: 700,
    fontSize: 24,
  },

  Container__layout: {
    flexDirection: "column",
    width: "100%",
    rowGap: 10,
  },

  Container__itemLayout: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  Container__image: {
    backgroundColor: colors.card_2,
    flexDirection: "column",
    rowGap: 10,
    justifyContent: "center",
    alignItems: "center",
    width: 100,
    height: 160,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: colors.border,
  },

  Container__imageText: {
    color: "grey",
    fontSize: 12,
  },

  Container__inputsContainerLayout: {
    width: "65%",
    flexDirection: "column",
    rowGap: 10,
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
